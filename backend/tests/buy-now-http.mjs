import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root=dirname(dirname(dirname(fileURLToPath(import.meta.url))))
const local=join(root,'.tools/php',process.platform==='win32'?'php.exe':'bin/php')
const php=process.env.PHP_BINARY || (existsSync(local)?local:'php')
const configured=Object.fromEntries((await readFile(join(root,'backend/.env'),'utf8')).split(/\r?\n/).filter(line=>/^[A-Z_]+=/.test(line)).map(line=>{const i=line.indexOf('=');return[line.slice(0,i),line.slice(i+1).replace(/^(['"])(.*)\1$/,'$2')]}))
const database=process.env.DB_TEST_DATABASE || configured.DB_TEST_DATABASE || `${configured.DB_DATABASE}_test`
assert.ok(database.endsWith('_test') && database!==(process.env.DB_DATABASE || configured.DB_DATABASE),'Separate _test DB required')
const token=randomBytes(8).toString('hex'), prefix=`it-${token}-`
const env={...process.env,DB_DATABASE:database,APP_ENV:'local',APP_SESSION_NAME:`MEMBER${token}`}
const fixture=action=>execFileSync(php,[join(root,'backend/tests/http-fixtures.php'),action,token],{env,encoding:'utf8'})
const data=JSON.parse(fixture('setup'))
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

const admin=new Client(),guest=new Client(),member=new Client()
const checkout={name:'Buy Now member',phone:'0901234567',address:'123 Test Street',note:'',coupon:''}
const selection={...checkout,productId:data.product.id,quantity:2}
const product=()=>guest.request('/api/store/item/products/'+data.product.id)
let browser
try{
 for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
 for(const client of [admin,guest,member])await client.state()
 await admin.post('login',{email:data.email,password:data.password})
 await member.post('register',{name:checkout.name,email:prefix+'member@example.invalid',password:data.password,passwordConfirmation:data.password})
 await member.post('login',{email:prefix+'member@example.invalid',password:data.password})
 const user=(await member.state()).users[0]
 await admin.post('admin-product-save',{...data.product,id:'',name:prefix+'second',sku:prefix+'second',slug:prefix+'second',stock:5})
 const second=(await admin.request('/api/store/list/products?admin=1&q='+prefix+'second')).items[0]
 await member.post('cart-add',{productId:data.product.id,quantity:3})
 await member.post('cart-add',{productId:second.id,quantity:1})
 const cart=(await admin.request('/api/store/list/carts?q='+user.id)).items.find(row=>row.userId===user.id)
 const detail=()=>admin.request('/api/store/item/carts/'+cart.id)
 await admin.post('admin-cart-status',{id:cart.id,status:'processing',version:cart.version})
 const before=await detail(),items=(await member.state()).carts[user.id]
 const unchanged=async()=>{
   assert.deepEqual((await member.state()).carts[user.id],items)
   const current=await detail()
   for(const field of ['version','status','updatedAt','processedBy','processedAt','quantity','lineCount'])assert.deepEqual(current[field],before[field],field)
 }
 const pristine=fixture('validation-digest')
 await guest.post('checkout-buy-now',selection,401)
 await member.post('checkout-buy-now',selection,403,false)
 for(const quantity of [0,-1,true,1.5,10001])await member.post('checkout-buy-now',{...selection,quantity},422)
 await member.post('checkout-buy-now',{...selection,productId:'invalid'},422)
 await member.post('checkout-buy-now',{...selection,quantity:6},409)
 await member.post('checkout-buy-now',{...selection,expectedTotal:'1.00'},409)
 await member.post('checkout-buy-now',{...selection,coupon:'DOES-NOT-EXIST'},422)
 assert.equal(fixture('validation-digest'),pristine,'Rejected checkout must roll back stock/orders/profile/cart')
 console.log('[PASS] Auth/CSRF/quantity/stock/price/coupon errors leave persistent data unchanged')

 const result=await member.post('checkout-buy-now',{...selection,price:'1.00',items:[{productId:second.id,quantity:5}]})
 const order=await member.request('/api/store/item/orders/'+result.result)
 assert.equal(order.items.length,1)
 assert.equal(String(order.items[0].productId),data.product.id)
 assert.equal(order.items[0].quantity,2)
 assert.equal(order.subtotal,'200000.00')
 const shipping=200000>=Number(data.shipping.freeFrom)?0:Number(data.shipping.fee)
 assert.equal(Number(order.total),200000+shipping)
 assert.equal((await product()).stock,3)
 await unchanged()
 await member.request('/api/store/item/orders/'+result.result) // persisted order can be reloaded
 console.log('[PASS] Cart A3+B1 -> Buy Now A2 creates only A2 at server price; cart items/revision/processing state preserved')

 const after=fixture('validation-digest')
 await member.post('checkout-buy-now',{...selection,quantity:4},409)
 assert.equal(fixture('validation-digest'),after)

 // Optional, focused real-browser check; tooling stays outside application dependencies.
 if(process.env.BUY_NOW_BROWSER){
   const {createRequire}=await import('node:module')
   const {chromium}=createRequire(join(process.env.BUY_NOW_BROWSER,'package.json'))('playwright')
   browser=await chromium.launch({channel:'chrome',headless:true})
   const context=await browser.newContext()
   const split=admin.cookie.indexOf('=')
   await context.addCookies([{name:admin.cookie.slice(0,split),value:admin.cookie.slice(split+1),url:base}])
   await admin.post('cart-add',{productId:second.id,quantity:3})
   const adminCart=(await admin.state()).carts[String(data.adminId)]
   const page=await context.newPage(),writes=[],errors=[]
   page.setDefaultTimeout(15000)
   page.on('pageerror',error=>errors.push(error.message))
   page.on('request',request=>{if(request.method()==='POST')writes.push(request.url())})
   await page.goto(base+'/admin#/product/'+second.id)
   await page.getByRole('button',{name:'Tăng số lượng',exact:true}).click()
   await page.getByRole('link',{name:'Mua ngay',exact:true}).click()
   await page.locator('.checkout-items small').getByText('SL: 2',{exact:true}).waitFor()
   assert.equal(await page.locator('.checkout-items > div').count(),1)
   assert.ok(page.url().includes('buyNow='+second.id+'&quantity=2'))
   assert.equal(writes.length,0,'Buy Now must not POST cart-add')
   await page.reload()
   await page.locator('.checkout-items small').getByText('SL: 2',{exact:true}).waitFor()
   await page.locator('input[name="name"]').fill(checkout.name)
   await page.locator('input[name="phone"]').fill(checkout.phone)
   await page.locator('textarea[name="address"]').fill(checkout.address)
   await page.getByRole('checkbox').check()
   await page.getByRole('button',{name:'Xác nhận đặt hàng COD',exact:true}).click()
   await page.locator('.checkout-success').waitFor()
   assert.equal(writes.filter(url=>url.endsWith('/checkout-buy-now')).length,1)
   assert.deepEqual((await admin.state()).carts[String(data.adminId)],adminCart)
   assert.equal((await guest.request('/api/store/item/products/'+second.id)).stock,3)
   assert.deepEqual(errors,[])
   await browser.close();browser=null
   console.log('[PASS] Chrome: Buy Now button -> isolated A2 summary -> reload -> COD success; no cart-add; old cart preserved')
 }

 await member.post('checkout',checkout)
 assert.deepEqual((await member.state()).carts[user.id],[])
 assert.equal((await product()).stock,0)
 await member.post('checkout-buy-now',{...checkout,productId:second.id,quantity:1})
 assert.deepEqual((await member.state()).carts[user.id],[])
 console.log('[PASS] Normal cart checkout still consumes/clears the cart; Buy Now also works with an empty cart')
}finally{
 if(browser)await browser.close()
 server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')
}
