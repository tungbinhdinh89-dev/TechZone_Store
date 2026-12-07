import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { readFile,mkdir,writeFile,cp } from 'node:fs/promises'
import {createRequire} from 'node:module'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root=dirname(dirname(dirname(fileURLToPath(import.meta.url))))
const {chromium}=createRequire(join(process.env.CHECKOUT_BROWSER_ROOT||join(root,'.tools/portal-browser'),'package.json'))('playwright')
const local=join(root,'.tools/php',process.platform==='win32'?'php.exe':'bin/php')
const php=process.env.PHP_BINARY || (existsSync(local)?local:'php')
const configured=Object.fromEntries((await readFile(join(root,'backend/.env'),'utf8')).split(/\r?\n/).filter(line=>/^[A-Z_]+=/.test(line)).map(line=>{const i=line.indexOf('=');return[line.slice(0,i),line.slice(i+1).replace(/^(['"])(.*)\1$/,'$2')]}))
const database=process.env.DB_TEST_DATABASE || configured.DB_TEST_DATABASE || `${configured.DB_DATABASE}_test`
assert.ok(database.endsWith('_test') && database!==(process.env.DB_DATABASE || configured.DB_DATABASE),'Separate _test DB required')
const token=randomBytes(8).toString('hex'), prefix=`it-${token}-`
const env={...process.env,DB_DATABASE:database,APP_ENV:'local',APP_SESSION_NAME:`MEMBER${token}`}
const fixture=action=>execFileSync(php,[join(root,'backend/tests/http-fixtures.php'),action,token],{env,encoding:'utf8'})
const data=JSON.parse(fixture('setup'))
await cp(join(root,'frontend/public'),join(root,'backend/public/assets'),{recursive:true})
const listener=createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');const port=listener.address().port;await new Promise(r=>listener.close(r))
const base=`http://127.0.0.1:${port}`
const server=spawn(php,['-S',`127.0.0.1:${port}`,'-t',join(root,'backend/public'),join(root,'backend/router.php')],{env,stdio:['ignore','ignore','ignore']})
class Client{
  cookie='';csrf=''
  async request(path,body,expected=200,csrf=true){
    const headers={Cookie:this.cookie};if(csrf)headers['X-CSRF-Token']=this.csrf
    if(body!==undefined)headers['Content-Type']='application/json'
    const response=await fetch(base+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)})
    for(const cookie of response.headers.getSetCookie())if(cookie.startsWith(env.APP_SESSION_NAME+'='))this.cookie=cookie.split(';')[0]
    const payload=await response.json();assert.equal(response.status,expected,payload.message)
    if(payload.data?.csrfToken)this.csrf=payload.data.csrfToken
    return payload.data
  }
  state(){return this.request('/api/store')}
  post(action,body={},expected=200,csrf=true){if(action==='checkout'||action==='checkout-buy-now')body={idempotencyKey:randomBytes(24).toString('hex'),...body};return this.request('/api/store/'+action,body,expected,csrf)}
}

const output=process.env.CHECKOUT_TEST_OUTPUT || join(root,'frontend/tests/evidence/checkout-88')
await mkdir(output,{recursive:true})
const report={date:'2026-12-01',sourceCommit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),checks:[],pageErrors:[]}
const admin=new Client(),member=new Client(),other=new Client(),guest=new Client()
const details={name:'Checkout member',phone:'0901234567',address:'123 Test Street',note:'',coupon:''}
const key=()=>randomBytes(24).toString('hex')
const stock=async()=>Number((await guest.request('/api/store/item/products/'+data.product.id)).stock)
const orders=async()=> (await member.request('/api/store/list/orders')).pagination.total
const reset=()=>admin.post('admin-product-save',{...data.product,stock:5})
async function concurrent(user,mode,payload){
 const jobs=Array.from({length:4},()=>{
   const child=spawn(php,[join(root,'backend/tests/checkout-intent-worker.php'),String(user),mode,Buffer.from(JSON.stringify(payload)).toString('base64')],{env,stdio:['pipe','pipe','pipe']})
   let out='',error='';let ready
   const waiting=new Promise(resolve=>{ready=resolve})
   child.stdout.on('data',chunk=>{out+=chunk;if(out.includes('READY\n'))ready()});child.stderr.on('data',chunk=>error+=chunk)
   const complete=once(child,'exit').then(([code])=>{assert.equal(code,0,error);return JSON.parse(out.split('READY\n')[1])})
   return{child,waiting,complete}
 })
 await Promise.all(jobs.map(job=>job.waiting));for(const job of jobs)job.child.stdin.end('\n')
 return Promise.all(jobs.map(job=>job.complete))
}
let browser
try{
 for(let i=0;i<50;i++){try{const response=await fetch(base+'/api/health');await response.text();break}catch{await new Promise(r=>setTimeout(r,100))}}
 for(const client of [admin,member,other,guest])await client.state()
 await admin.post('login',{email:data.email,password:data.password})
 for(const [client,suffix]of [[member,'member'],[other,'member-other']]){
   await client.post('register',{name:details.name,email:prefix+suffix+'@example.invalid',password:data.password,passwordConfirmation:data.password})
   await client.post('login',{email:prefix+suffix+'@example.invalid',password:data.password})
 }
 const user=(await member.state()).session
 await member.post('cart-add',{productId:data.product.id,quantity:3})
 const payload={...details,productId:data.product.id,quantity:2,idempotencyKey:key()}
 const before=await orders(),first=(await member.post('checkout-buy-now',payload)).result
 assert.equal(await stock(),3)
 const replay=(await member.post('checkout-buy-now',{...payload,name:'  '+details.name+'  ',phone:'0901 234 567',quantity:'2'})).result
 assert.equal(replay,first);assert.equal(await orders(),before+1);assert.equal(await stock(),3)
 const firstOrder=await member.request('/api/store/item/orders/'+first);assert.equal(firstOrder.items.length,1);assert.equal(firstOrder.items[0].quantity,2)
 assert.equal((await member.state()).carts[user][0].quantity,3)
 await member.post('checkout-buy-now',{...payload,quantity:1},409)
 await member.post('checkout',{...payload},409)
 await other.request('/api/store/item/orders/'+first,undefined,404)
 const foreign=(await other.post('checkout-buy-now',payload)).result;assert.notEqual(foreign,first)
 await guest.post('checkout-buy-now',payload,401)
 await member.post('checkout-buy-now',payload,403,false)
 await member.request('/api/store/checkout-buy-now',{...details,productId:data.product.id,quantity:1},422)
 await member.post('checkout-buy-now',{...payload,idempotencyKey:'invalid'},422)
 report.checks.push({case:'A5 / Mua ngay A2; normalized replay; payload conflict; user isolation and CSRF',ordersAdded:1,orderLines:firstOrder.items.length,orderQuantity:firstOrder.items[0].quantity,stockBefore:5,stockAfterReplay:3,cartQuantity:3,result:'PASS'})
 await reset()
 const fresh=(await member.post('checkout-buy-now',{...payload,idempotencyKey:key()})).result;assert.notEqual(fresh,first);assert.equal(await stock(),3)
 report.checks.push({case:'New intent may buy the same product/quantity again',result:'PASS'})
 await reset()
 const race={...payload,idempotencyKey:key()},raceBefore=await orders(),results=await concurrent(user,'buy-now',race)
 assert.ok(results.every(r=>r.status===200&&r.id===results[0].id));assert.equal(await orders(),raceBefore+1);assert.equal(await stock(),3)
 assert.equal((await member.state()).carts[user][0].quantity,3)
 report.checks.push({case:'4 simultaneous PHP/DB Buy Now requests (separate sessions)',ordersAdded:1,stockBefore:5,stockAfter:3,result:'PASS'})
 await reset();await member.post('cart-quantity',{productId:data.product.id,quantity:2})
 const cartPayload={...details,idempotencyKey:key(),cartItems:[{productId:data.product.id,quantity:2}]},cartBefore=await orders(),cartResults=await concurrent(user,'cart',cartPayload)
 assert.ok(cartResults.every(r=>r.status===200&&r.id===cartResults[0].id));assert.equal(await orders(),cartBefore+1);assert.equal(await stock(),3);assert.deepEqual((await member.state()).carts[user],[])
 assert.equal((await member.post('checkout',cartPayload)).result,cartResults[0].id)
 await member.post('checkout',{...cartPayload,cartItems:[{productId:data.product.id,quantity:1}]},409)
 report.checks.push({case:'4 simultaneous cart checkouts and replay after cart cleared',ordersAdded:1,stockAfter:3,cartCleared:true,result:'PASS'})
 await reset();await member.post('cart-add',{productId:data.product.id,quantity:3})
 const digest=fixture('validation-digest'),intents=fixture('checkout-state'),rollback={...payload,idempotencyKey:key()}
 await member.post('checkout-buy-now',{...rollback,quantity:6},409)
 await member.post('checkout-buy-now',{...rollback,expectedTotal:'1.00'},409)
 await member.post('checkout',{...cartPayload,idempotencyKey:key(),cartItems:[{productId:data.product.id,quantity:1}]},409)
 fixture('checkout-fail-on')
 try{
   await member.post('checkout-buy-now',rollback,503)
   await member.post('checkout',{...details,idempotencyKey:key(),cartItems:[{productId:data.product.id,quantity:3}]},503)
 }finally{fixture('checkout-fail-off')}
 assert.equal(fixture('validation-digest'),digest);assert.equal(fixture('checkout-state'),intents)
 assert.ok((await member.post('checkout-buy-now',rollback)).result)
 report.checks.push({case:'Stock/price/cart rejection and injected late DB failure roll back order/items/inventory/profile/cart/intent; same key can retry',result:'PASS'})

 browser=await chromium.launch({channel:'chrome',headless:true});report.browser=browser.version()
 const context=await browser.newContext({viewport:{width:1280,height:900}})
 const split=member.cookie.indexOf('=');await context.addCookies([{name:member.cookie.slice(0,split),value:member.cookie.slice(split+1),url:base}])
 const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>report.pageErrors.push(e.message))
 const posts=[],keys=[];page.on('request',request=>{if(request.url().endsWith('/checkout-buy-now')&&request.method()==='POST'){posts.push(request.url());keys.push(request.postDataJSON().idempotencyKey)}})
 const checkout=async()=>{
   await page.goto(base+'/#/checkout?buyNow='+data.product.id+'&quantity=2')
   await page.locator('input[name=name]').fill(details.name);await page.locator('input[name=phone]').fill(details.phone);await page.locator('textarea[name=address]').fill(details.address)
   await page.getByRole('checkbox').check()
 }
 await reset();await checkout()
 let blocked=false
 await page.route('**/api/store',async route=>{if(blocked)await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({success:false,message:'Không tải được dữ liệu cửa hàng (mô phỏng 503).',data:null})});else await route.continue()})
 await page.route('**/api/store/checkout-buy-now',async route=>{const response=await route.fetch();blocked=true;await route.fulfill({response})})
 const browserBefore=await orders();await page.locator('form.checkout-layout').evaluate(form=>{form.requestSubmit();form.requestSubmit()});await page.locator('.checkout-success').waitFor()
 await page.getByText('Mã đơn đã được xác nhận; không cần đặt lại.',{exact:false}).waitFor()
 const count=posts.length;assert.equal(count,1,'Double submit must emit one POST');await page.getByRole('button',{name:'Thử tải lại dữ liệu',exact:true}).click();assert.equal(posts.length,count)
 assert.equal(await orders(),browserBefore+1);assert.equal(await stock(),3)
 await page.waitForFunction(()=>!Array.from(document.querySelectorAll('button')).find(button=>button.textContent==='Thử tải lại dữ liệu')?.disabled)
 await page.screenshot({path:join(output,'committed-refresh-503.png'),fullPage:true})
 blocked=false;await page.unroute('**/api/store/checkout-buy-now');await page.unroute('**/api/store')
 await page.getByRole('button',{name:'Thử tải lại dữ liệu',exact:true}).click();await page.getByRole('button',{name:'Thử tải lại dữ liệu',exact:true}).waitFor({state:'hidden'})
 report.checks.push({case:'Chrome: POST committed + snapshot 503 shows success/order ID and independent refresh retry; no second POST',ordersAdded:1,stockAfter:3,result:'PASS'})
 await page.getByRole('button',{name:'Tiếp tục mua sắm — bắt đầu đơn mới',exact:true}).click()
 await reset();await checkout()
 let drop=true
 await page.route('**/api/store/checkout-buy-now',async route=>{const response=await route.fetch();if(drop){drop=false;await route.abort('failed')}else await route.fulfill({response})})
 const lostBefore=await orders();await page.getByRole('button',{name:'Xác nhận đặt hàng COD',exact:true}).click()
 await page.getByRole('heading',{name:'Kiểm tra kết quả đặt hàng'}).waitFor();assert.equal(await orders(),lostBefore+1);assert.equal(await stock(),3)
 await page.reload();await page.getByRole('heading',{name:'Kiểm tra kết quả đặt hàng'}).waitFor()
 await page.screenshot({path:join(output,'lost-response-recovery.png'),fullPage:true})
 await page.getByRole('button',{name:'Thử lại cùng đơn hàng',exact:true}).click();await page.locator('.checkout-success').waitFor()
 assert.equal(keys.at(-1),keys.at(-2));assert.equal(await orders(),lostBefore+1);assert.equal(await stock(),3);assert.equal((await member.state()).carts[user][0].quantity,3)
 await page.reload();await page.locator('.checkout-success').waitFor();assert.equal(await orders(),lostBefore+1)
 assert.deepEqual(report.pageErrors,[])
 report.checks.push({case:'Chrome: drop POST response after commit; reload retries exact saved key/payload; one order; completed reload shows success',ordersAdded:1,stockAfter:3,cartQuantity:3,result:'PASS'})
 console.log('[PASS] Checkout idempotency: '+report.checks.length+' groups; HTTP, concurrent DB workers, rollback and Chrome recovery')
}finally{
 await writeFile(join(output,'report.json'),JSON.stringify(report,null,2)+'\n')
 if(browser)await browser.close()
 if(server.exitCode===null&&server.signalCode===null){server.kill();await once(server,'exit').catch(()=>{})}
 fixture('checkout-fail-off');fixture('cleanup')
}
