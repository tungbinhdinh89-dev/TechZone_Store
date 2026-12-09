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

const output=process.env.AUDIT_EVIDENCE_DIR ? join(process.env.AUDIT_EVIDENCE_DIR,'requote') : join(root,'frontend/tests/evidence/requote-89');await mkdir(output,{recursive:true})
const report={date:'2026-12-01',sourceCommit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),checks:[],checkoutResponses:[],pageErrors:[]}
const admin=new Client(),member=new Client(),guest=new Client()
const details={name:'Quote member',phone:'0901234567',address:'123 Test Street',note:'Keep this note',coupon:''}
const quoteInput={mode:'buy-now',productId:data.product.id,quantity:1,coupon:''}
const key=()=>randomBytes(24).toString('hex')
const save=(price='100000.00',stock=5,status='active')=>admin.post('admin-product-save',{...data.product,price,stock,status})
const price=()=>member.post('checkout-quote',quoteInput).then(row=>row.result)
const quotePayload=q=>({...details,productId:data.product.id,quantity:1,idempotencyKey:key(),expectedTotal:q.total,expectedQuote:q.fingerprint,expectedPricing:{subtotal:q.subtotal,shipping:q.shipping,discount:q.discount}})
const orders=async()=> (await member.request('/api/store/list/orders')).pagination.total
const stock=async()=>Number((await guest.request('/api/store/item/products/'+data.product.id)).stock)
const shipping=(fee='30000.00')=>admin.post('admin-shipping',{fee,freeFrom:'2000000.00'})
let browser,canRestore=false
try{
 for(let i=0;i<50;i++){try{const r=await fetch(base+'/api/health');await r.text();break}catch{await new Promise(r=>setTimeout(r,100))}}
 for(const client of [admin,member,guest])await client.state()
 await admin.post('login',{email:data.email,password:data.password});canRestore=true
 await member.post('register',{name:details.name,email:prefix+'member@example.invalid',password:data.password,passwordConfirmation:data.password});await member.post('login',{email:prefix+'member@example.invalid',password:data.password})
 const user=(await member.state()).session
 await shipping();await member.post('cart-add',{productId:data.product.id,quantity:3})
 await guest.post('checkout-quote',quoteInput,401);await member.post('checkout-quote',quoteInput,403,false)
 const digest=fixture('validation-digest'),initial=await price();assert.equal(initial.total,'130000.00');assert.equal(fixture('validation-digest'),digest)
 report.checks.push({case:'Quote auth/CSRF and no business writes',total:initial.total,result:'PASS'})
 for(const changed of ['110000.25','90000.75']){
   await save();const old=await price(),before=await orders();await save(changed)
   await member.post('checkout-buy-now',quotePayload(old),409);assert.equal(member.lastCode,'CHECKOUT_PRICE_CHANGED');assert.equal(await orders(),before);assert.equal(await stock(),5)
   const fresh=await price(),payload=quotePayload(fresh),id=(await member.post('checkout-buy-now',payload)).result
   const order=await member.request('/api/store/item/orders/'+id);assert.equal(order.items[0].price,changed);assert.equal(order.total,fresh.total);assert.equal(await stock(),4)
   await save('105000.00',4)
   assert.equal((await member.post('checkout-buy-now',payload)).result,id);assert.equal(await orders(),before+1);assert.equal(await stock(),4)
   report.checks.push({case:'Decimal price increase/decrease; old quote rejected, new quote/replay exact',oldPrice:old.items[0].price,newPrice:changed,oldTotal:old.total,newTotal:fresh.total,ordersAdded:1,stockAfter:4,result:'PASS'})
 }
 await save();const oldFee=await price();await shipping('35000.25');await member.post('checkout-buy-now',quotePayload(oldFee),409);assert.equal(member.lastCode,'CHECKOUT_SHIPPING_CHANGED');const newFee=await price();assert.equal(newFee.shipping,'35000.25')
 await shipping();const coupon=fixture('quote-coupon-on'),couponInput={...quoteInput,coupon};const oldCoupon=(await member.post('checkout-quote',couponInput)).result
 fixture('quote-coupon-change');await member.post('checkout-buy-now',{...quotePayload(oldCoupon),coupon},409);assert.equal(member.lastCode,'CHECKOUT_PROMOTION_CHANGED');const newCoupon=(await member.post('checkout-quote',couponInput)).result;assert.equal(newCoupon.discount,'20000.00')
 fixture('quote-coupon-off');await member.post('checkout-buy-now',{...quotePayload(newCoupon),coupon},422);assert.equal(member.lastCode,'CHECKOUT_COUPON_INVALID');await member.post('checkout-quote',couponInput,422);assert.equal(member.lastCode,'CHECKOUT_COUPON_INVALID')
 report.checks.push({case:'Shipping decimal, promotion rate and expired coupon',oldShipping:oldFee.shipping,newShipping:newFee.shipping,oldDiscount:oldCoupon.discount,newDiscount:newCoupon.discount,expiredCode:member.lastCode,result:'PASS'})
 const available=await price(),beforeUnavailable=await orders();await save('100000.00',0);await member.post('checkout-buy-now',quotePayload(available),409);assert.equal(member.lastCode,'CHECKOUT_STOCK_CHANGED');await member.post('checkout-quote',quoteInput,409);assert.equal(member.lastCode,'CHECKOUT_STOCK_CHANGED')
 await save('100000.00',5,'hidden');await member.post('checkout-buy-now',quotePayload(available),409);assert.equal(member.lastCode,'CHECKOUT_PRODUCT_UNAVAILABLE');await member.post('checkout-quote',quoteInput,409);assert.equal(member.lastCode,'CHECKOUT_PRODUCT_UNAVAILABLE');assert.equal(await orders(),beforeUnavailable)
 report.checks.push({case:'Insufficient stock and hidden product structured errors; no order',result:'PASS'})

 browser=await chromium.launch({channel:'chrome',headless:true});report.browser=browser.version()
 const context=await browser.newContext({viewport:{width:1280,height:1000}}),split=member.cookie.indexOf('=')
 await context.addCookies([{name:member.cookie.slice(0,split),value:member.cookie.slice(split+1),url:base}])
 const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',error=>report.pageErrors.push(error.message))
 const writes=[]
 page.on('response',async response=>{
   if(/\/api\/store\/checkout(?:-buy-now)?$/.test(response.url())){
     const body=response.request().postDataJSON(),payload=await response.json();writes.push({key:body.idempotencyKey,status:response.status(),expectedTotal:body.expectedTotal,code:payload.code})
     report.checkoutResponses.push({status:response.status(),expectedTotal:body.expectedTotal,code:payload.code,key:'[masked]'})
   }
 })
 const checkout=async(mode='buy-now',withCoupon='')=>{
   await page.goto(base+'/#/checkout'+(mode==='buy-now'?'?buyNow='+data.product.id+'&quantity=1'+(withCoupon?'&coupon='+withCoupon:''):''))
   await page.locator('.checkout-items small').getByText('SL: 1',{exact:true}).waitFor()
   await page.locator('input[name=name]').fill(details.name);await page.locator('input[name=phone]').fill(details.phone);await page.locator('textarea[name=address]').fill(details.address);await page.locator('textarea[name=note]').fill(details.note);await page.getByRole('checkbox').check()
 }
 const submit=()=>page.getByRole('button',{name:'Xác nhận đặt hàng COD',exact:true})
 const retained=async()=>{assert.equal(await page.locator('input[name=name]').inputValue(),details.name);assert.equal(await page.locator('input[name=phone]').inputValue(),details.phone);assert.equal(await page.locator('textarea[name=address]').inputValue(),details.address);assert.equal(await page.locator('textarea[name=note]').inputValue(),details.note)}
 const finish=async()=>{await page.getByRole('button',{name:'Tôi xác nhận báo giá mới',exact:true}).click();assert.equal(await submit().isDisabled(),true);await page.getByRole('checkbox').check();await submit().click();await page.locator('.checkout-success').waitFor();await page.getByRole('button',{name:'Tiếp tục mua sắm — bắt đầu đơn mới',exact:true}).click()}
 for(const mode of ['buy-now','cart']){
   await save();if(mode==='cart')await member.post('cart-quantity',{productId:data.product.id,quantity:1})
   await checkout(mode);await page.evaluate(()=>window.__quotePage='preserved');const before=await orders(),start=writes.length
   if(mode==='buy-now')await page.screenshot({path:join(output,'price-before.png'),fullPage:true})
   await save(mode==='buy-now'?'110000.00':'90000.00');await submit().click();await page.locator('.quote-review').waitFor()
   assert.equal(await submit().isDisabled(),true);await retained();assert.equal(await orders(),before);assert.equal(writes.length,start+1);assert.equal(writes[start].status,409)
   await page.locator('form.checkout-layout').evaluate(form=>form.requestSubmit());assert.equal(writes.length,start+1,'Unconfirmed quote must not POST')
   assert.equal(await page.evaluate(()=>window.__quotePage),'preserved')
   if(mode==='buy-now')await page.screenshot({path:join(output,'price-after-review.png'),fullPage:true})
   await finish();assert.equal(await orders(),before+1);assert.equal(await stock(),4);assert.notEqual(writes[start].key,writes[start+1].key);assert.equal(writes[start+1].expectedTotal,mode==='buy-now'?'140000.00':'120000.00')
   if(mode==='buy-now')assert.equal((await member.state()).carts[user][0].quantity,3);else assert.deepEqual((await member.state()).carts[user],[])
   report.checks.push({case:'Chrome '+mode+': refresh in place, old/new review, confirmation gate, form retained, new intent, one order',firstExpectedTotal:writes[start].expectedTotal,confirmedExpectedTotal:writes[start+1].expectedTotal,ordersAdded:1,stockAfter:4,result:'PASS'})
 }
 await member.post('cart-add',{productId:data.product.id,quantity:3});await save();await checkout();const failureBefore=await orders()
 await save('110000.00');let failQuote=true
 await page.route('**/api/store/checkout-quote',async route=>{if(failQuote)await route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({success:false,message:'Không tải được báo giá (mô phỏng 503).',data:null})});else await route.continue()})
 await submit().click();await page.getByText('Không tải được báo giá (mô phỏng 503).',{exact:true}).waitFor();assert.equal(await submit().isDisabled(),true);await retained();assert.equal(await orders(),failureBefore)
 await page.screenshot({path:join(output,'quote-refresh-failed.png'),fullPage:true});failQuote=false;await page.getByRole('button',{name:'Thử tải lại báo giá',exact:true}).click();await page.locator('.quote-review').waitFor();assert.equal(await submit().isDisabled(),true);await retained();await finish();await page.unroute('**/api/store/checkout-quote')
 report.checks.push({case:'Chrome quote refresh503 blocks submit; retry gets quote; explicit confirmation preserves form',result:'PASS'})
 await save();fixture('quote-coupon-on');await checkout('buy-now',coupon);fixture('quote-coupon-off');await submit().click();await page.getByRole('button',{name:'Bỏ mã ưu đãi và xem lại giá',exact:true}).waitFor();assert.equal(await submit().isDisabled(),true);await retained();await page.getByRole('button',{name:'Bỏ mã ưu đãi và xem lại giá',exact:true}).click();await page.locator('.quote-review').waitFor();assert.equal(await submit().isDisabled(),true);await retained();await finish()
 report.checks.push({case:'Chrome expired coupon has removal path; re-quote and confirmation without losing recipient',result:'PASS'})
 await save();await checkout();await save('100000.00',0);await submit().click();await page.getByRole('link',{name:'Điều chỉnh sản phẩm hoặc số lượng',exact:true}).waitFor();assert.equal(await submit().isDisabled(),true);await retained();assert.deepEqual(report.pageErrors,[])
 report.checks.push({case:'Chrome insufficient stock shows adjustment link and blocks submit, retaining recipient',result:'PASS'})
 console.log('[PASS] Checkout requote: '+report.checks.length+' groups; HTTP/decimal/Chrome/conflicts/confirmation')
}finally{
 await writeFile(join(output,'report.json'),JSON.stringify(report,null,2)+'\n')
 if(browser)await browser.close()
 if(canRestore)await admin.post('admin-shipping',data.shipping)
 if(server.exitCode===null&&server.signalCode===null){server.kill();await once(server,'exit').catch(()=>{})}
 fixture('cleanup')
}
