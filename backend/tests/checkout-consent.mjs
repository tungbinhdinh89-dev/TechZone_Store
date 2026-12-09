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
  cookie='';csrf='';lastCode=''
  async request(path,body,expected=200,csrf=true){
    const headers={Cookie:this.cookie};if(csrf)headers['X-CSRF-Token']=this.csrf
    if(body!==undefined)headers['Content-Type']='application/json'
    const response=await fetch(base+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)})
    for(const cookie of response.headers.getSetCookie())if(cookie.startsWith(env.APP_SESSION_NAME+'='))this.cookie=cookie.split(';')[0]
    const payload=await response.json();this.lastCode=payload.code;assert.equal(response.status,expected,payload.message)
    if(payload.data?.csrfToken)this.csrf=payload.data.csrfToken
    return payload.data
  }
  state(){return this.request('/api/store')}
  post(action,body={},expected=200,csrf=true){if(action==='checkout'||action==='checkout-buy-now')body={idempotencyKey:randomBytes(24).toString('hex'),...body};return this.request('/api/store/'+action,body,expected,csrf)}
}

const output=process.env.AUDIT_EVIDENCE_DIR ? join(process.env.AUDIT_EVIDENCE_DIR,'consent') : join(root,'frontend/tests/evidence/consent-90');await mkdir(output,{recursive:true})
const report={date:'2026-12-01',sourceCommit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),checks:[],states:[],pageErrors:[]}
const admin=new Client(),member=new Client(),other=new Client()
const recipient={name:'Consent recipient',phone:'0901234567',address:'123 Consent Test Street',note:'Preserve recipient after refresh'}
const save=(price='100000.00')=>admin.post('admin-product-save',{...data.product,price,stock:5})
const orders=async()=> (await member.request('/api/store/list/orders')).pagination.total
let browser
try{
 for(let i=0;i<50;i++){try{const response=await fetch(base+'/api/health');await response.text();break}catch{await new Promise(r=>setTimeout(r,100))}}
 for(const client of [admin,member,other])await client.state()
 await admin.post('login',{email:data.email,password:data.password})
 for(const [client,suffix,name]of [[member,'member','Consent member'],[other,'member-other','Other consent member']]){
   await client.post('register',{name,email:prefix+suffix+'@example.invalid',password:data.password,passwordConfirmation:data.password})
   await client.post('login',{email:prefix+suffix+'@example.invalid',password:data.password})
 }
 const user=(await member.state()).session
 await member.post('cart-add',{productId:data.product.id,quantity:3})
 await other.post('cart-add',{productId:data.product.id,quantity:1})
 browser=await chromium.launch({channel:'chrome',headless:true});report.browser=browser.version()
 const context=await browser.newContext({viewport:{width:1280,height:1000}}),split=member.cookie.indexOf('=')
 await context.addCookies([{name:member.cookie.slice(0,split),value:member.cookie.slice(split+1),url:base}])
 const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',error=>report.pageErrors.push(error.message))
 const writes=[];page.on('request',request=>{if(/\/api\/store\/checkout(?:-buy-now)?$/.test(request.url())&&request.method()==='POST')writes.push(request.url())})
 const checkbox=()=>page.getByRole('checkbox',{name:'Tôi đồng ý với điều khoản mua hàng và chính sách giao hàng.',exact:true})
 const submit=()=>page.locator('form.checkout-layout button[type=submit]')
 const state=async(phase,checked,enabled)=>{
   const actual={phase,checked:await checkbox().isChecked(),submitEnabled:await submit().isEnabled(),checkoutRequests:writes.length}
   report.states.push(actual);assert.equal(actual.checked,checked,phase);assert.equal(actual.submitEnabled,enabled,phase)
 }
 const retained=async()=>{for(const field of ['name','phone','address','note'])assert.equal(await page.locator(`[name="${field}"]`).inputValue(),recipient[field],field)}
 const fill=async()=>{for(const field of ['name','phone','address','note'])await page.locator(`[name="${field}"]`).fill(recipient[field])}
 const noSubmit=async()=>{const before=writes.length;await page.locator('[name=name]').press('Enter');await page.locator('form.checkout-layout').evaluate(form=>form.requestSubmit());assert.equal(writes.length,before)}
 const focus=async()=>{const response=page.waitForResponse(response=>response.url()===base+'/api/store'&&response.request().method()==='GET');await page.evaluate(()=>window.dispatchEvent(new Event('focus')));return response}

 for(const mode of ['buy-now','cart']){
   await save();if(mode==='cart')await member.post('cart-quantity',{productId:data.product.id,quantity:1})
   await page.goto(base+'/#/checkout'+(mode==='buy-now'?'?buyNow='+data.product.id+'&quantity=1':''))
   await page.locator('.checkout-items small').getByText('SL: 1',{exact:true}).waitFor();await fill()
   await state(mode+' initial',false,false);await noSubmit()
   await page.getByText('Tôi đồng ý với điều khoản mua hàng và chính sách giao hàng.',{exact:true}).click()
   await state(mode+' label checked',true,true)
   await checkbox().focus();await page.keyboard.press('Tab');assert.equal(await page.getByRole('link',{name:'Xem điều khoản mua hàng',exact:true}).evaluate(link=>document.activeElement===link),true)
   await checkbox().focus();await page.keyboard.press('Space');await state(mode+' unchecked Space',false,false);await noSubmit()
   await checkbox().focus();await page.keyboard.press('Space');await state(mode+' checked Space',true,true)
   if(mode==='buy-now')await page.screenshot({path:join(output,'before-focus.png'),fullPage:true})
   const refreshedName='Focused '+mode+' member';await member.post('profile',{name:refreshedName,phone:recipient.phone,address:recipient.address})
   const otherTab=await context.newPage();await otherTab.goto('about:blank');await otherTab.bringToFront();await page.bringToFront();await otherTab.close()
   assert.equal((await focus()).status(),200);await page.locator('.header-user-menu summary').getByText(refreshedName.split(' ').slice(-2).join(' '),{exact:true}).waitFor();await retained();await state(mode+' after focus refresh',true,true)
   if(mode==='buy-now')await page.screenshot({path:join(output,'after-focus.png'),fullPage:true})
   await page.route('**/api/store',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({success:false,message:'Không tải được dữ liệu (mô phỏng focus 503).',data:null})}))
   assert.equal((await focus()).status(),503);await page.getByRole('alert').filter({hasText:'Không tải được dữ liệu (mô phỏng focus 503).'}).first().waitFor();await state(mode+' snapshot error, current quote retained',true,true);await retained()
   await page.unroute('**/api/store');assert.equal((await focus()).status(),200)
   report.checks.push({case:mode+': label/Space/Tab, unchecked Enter/requestSubmit, real tab switch + explicit focus refresh200/503; recipient retained',result:'PASS'})

   let release;const gate=new Promise(resolve=>{release=resolve})
   await page.route('**/api/store/'+(mode==='buy-now'?'checkout-buy-now':'checkout'),async route=>{await gate;await route.continue()})
   const count=writes.length,before=await orders()
   const sent=page.waitForRequest(request=>/\/api\/store\/checkout(?:-buy-now)?$/.test(request.url()))
   await page.locator('form.checkout-layout').evaluate(form=>{form.requestSubmit();form.requestSubmit()});await sent
   await page.waitForFunction(()=>document.querySelector('form.checkout-layout button[type=submit]')?.disabled===true)
   await state(mode+' busy',true,false);assert.equal(await checkbox().isDisabled(),true)
   await page.locator('form.checkout-layout').evaluate(form=>form.requestSubmit());assert.equal(writes.length,count+1)
   release();await page.locator('.checkout-success').waitFor();assert.equal(await orders(),before+1)
   await page.unroute('**/api/store/'+(mode==='buy-now'?'checkout-buy-now':'checkout'))
   if(mode==='buy-now')assert.equal((await member.state()).carts[user][0].quantity,3);else assert.deepEqual((await member.state()).carts[user],[])
   await page.getByRole('button',{name:'Tiếp tục mua sắm — bắt đầu đơn mới',exact:true}).click()
   report.checks.push({case:mode+': double submit/busy handler guard emits one POST and one order; cart semantics unchanged',ordersAdded:1,result:'PASS'})
 }

 await save();await member.post('cart-add',{productId:data.product.id,quantity:2})
 await page.goto(base+'/#/checkout?buyNow='+data.product.id+'&quantity=1');await page.locator('.checkout-items small').getByText('SL: 1',{exact:true}).waitFor();await fill();await checkbox().check()
 let releaseQuote,fail=true;const quoteGate=new Promise(resolve=>{releaseQuote=resolve})
 await page.route('**/api/store/checkout-quote',async route=>{if(fail){await quoteGate;await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({success:false,message:'Không tải được báo giá (mô phỏng 503).',data:null})})}else await route.continue()})
 const quoteBefore=await orders();await save('110000.00');await submit().click();await page.getByText('Đang tải báo giá mới nhất…',{exact:true}).waitFor();await state('new quote loading',false,false);await noSubmit();await retained()
 releaseQuote();await page.getByText('Không tải được báo giá (mô phỏng 503).',{exact:true}).waitFor();await state('new quote error',false,false)
 fail=false;await page.getByRole('button',{name:'Thử tải lại báo giá',exact:true}).click();await page.locator('.quote-review').waitFor();await state('new quote waiting confirmation',false,false)
 await page.getByRole('button',{name:'Tôi xác nhận báo giá mới',exact:true}).click();await state('new quote confirmed, terms still required',false,false);await noSubmit()
 await checkbox().check();await state('new quote and terms confirmed',true,true);assert.equal(await orders(),quoteBefore);await retained();await page.unroute('**/api/store/checkout-quote')
 await page.screenshot({path:join(output,'new-quote-consent.png'),fullPage:true})
 report.checks.push({case:'Quote conflict resets visible consent; loading503/retry/price confirmation do not restore old consent; recipient retained',ordersAdded:0,result:'PASS'})

 await admin.post('admin-product-save',{...data.product,id:'',name:prefix+'second',sku:prefix+'second',slug:prefix+'second'})
 const second=(await admin.request('/api/store/list/products?admin=1&q='+prefix+'second')).items[0]
 const coupon=fixture('quote-coupon-on')
 for(const [label,route]of [['quantity','/checkout?buyNow='+data.product.id+'&quantity=2'],['product','/checkout?buyNow='+second.id+'&quantity=1'],['coupon','/checkout?buyNow='+second.id+'&quantity=1&coupon='+coupon],['cart mode','/checkout']]){
   await page.evaluate(route=>{window.location.hash=route},route);await page.locator('.quote-review').getByRole('button',{name:'Tôi xác nhận báo giá mới',exact:true}).waitFor();await state('changed '+label,false,false);await retained();await page.getByRole('button',{name:'Tôi xác nhận báo giá mới',exact:true}).click();await state('changed '+label+' confirmed',false,false);await checkbox().check()
 }
 await page.reload();await page.locator('.checkout-items small').getByText('SL: 2',{exact:true}).waitFor();await state('full remount',false,false)
 report.checks.push({case:'Quantity/product/cart-mode changes preserve recipient but reset consent; full remount does not inherit consent',result:'PASS'})

 await checkbox().check()
 let csrf=(await(await context.request.get(base+'/api/store')).json()).data.csrfToken
 await context.request.post(base+'/api/store/logout',{headers:{'X-CSRF-Token':csrf},data:{}})
 csrf=(await(await context.request.get(base+'/api/store')).json()).data.csrfToken
 await context.request.post(base+'/api/store/login',{headers:{'X-CSRF-Token':csrf},data:{email:prefix+'member-other@example.invalid',password:data.password}})
 await focus();await page.waitForFunction(()=>document.querySelector('[name=name]')?.value==='Other consent member')
 await page.locator('.checkout-items small').getByText('SL: 1',{exact:true}).waitFor();assert.equal(await checkbox().isEnabled(),true)
 await state('different signed-in user',false,false);assert.notEqual(await page.locator('[name=name]').inputValue(),recipient.name);assert.deepEqual(report.pageErrors,[])
 report.checks.push({case:'User change remounts checkout, resets consent and prevents recipient carry-over',result:'PASS'})
 console.log('[PASS] Checkout consent: '+report.checks.length+' groups / '+report.states.length+' checked-submit-request states; no page errors')
}finally{
 await writeFile(join(output,'report.json'),JSON.stringify(report,null,2)+'\n')
 if(browser)await browser.close()
 if(server.exitCode===null&&server.signalCode===null){server.kill();await once(server,'exit').catch(()=>{})}
 fixture('cleanup')
}
