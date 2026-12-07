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
// Check optional browser tooling before creating DB fixtures or starting PHP.
process.env.PLAYWRIGHT_BROWSERS_PATH ||= join(root,'.tools/browser-binaries')
const {chromium}=createRequire(join(root,'.tools/portal-browser/package.json'))('playwright')
const local=join(root,'.tools/php',process.platform==='win32'?'php.exe':'bin/php')
const php=process.env.PHP_BINARY || (existsSync(local)?local:'php')
const configured=Object.fromEntries((await readFile(join(root,'backend/.env'),'utf8')).split(/\r?\n/).filter(line=>/^[A-Z_]+=/.test(line)).map(line=>{const i=line.indexOf('=');return[line.slice(0,i),line.slice(i+1).replace(/^(['"])(.*)\1$/,'$2')]}))
const database=process.env.DB_TEST_DATABASE || configured.DB_TEST_DATABASE || `${configured.DB_DATABASE}_test`
assert.ok(database.endsWith('_test') && database!==(process.env.DB_DATABASE || configured.DB_DATABASE),'Separate _test DB required')
const token=randomBytes(8).toString('hex')
const env={...process.env,DB_DATABASE:database,APP_ENV:'local',APP_SESSION_NAME:`MEMBER${token}`}
const fixture=action=>execFileSync(php,[join(root,'backend/tests/http-fixtures.php'),action,token],{env,encoding:'utf8'})
const data=JSON.parse(fixture('setup'))
const listener=createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');const port=listener.address().port;await new Promise(r=>listener.close(r))
const base=`http://127.0.0.1:${port}`
const server=spawn(php,['-S',`127.0.0.1:${port}`,'-t',join(root,'backend/public'),join(root,'backend/router.php')],{env,stdio:['ignore','ignore','ignore']})
import {createRequire} from 'node:module'


let browser
try {
 for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
 browser=await chromium.launch({channel:'chrome',headless:true})
 const context=await browser.newContext(),page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000)
 let state=(await(await context.request.get(base+'/api/store')).json()).data,csrf=state.csrfToken
 const post=async(action,body={})=>{const r=await context.request.post(base+'/api/store/'+action,{headers:{'X-CSRF-Token':csrf},data:body});const p=await r.json();assert.equal(r.status(),200,p.message);if(p.data?.csrfToken)csrf=p.data.csrfToken;return p.data}
 const email='it-'+token+'-repeat@example.invalid',password='RepeatCheckout!2026'
 await post('register',{name:'Repeat checkout member',email,password,passwordConfirmation:password})
 await post('login',{email,password})
 const current=async()=>(await(await context.request.get(base+'/api/store')).json()).data
 const user=(await current()).session
 const adminContext=await browser.newContext()
 let adminState=(await(await adminContext.request.get(base+'/api/store')).json()).data
 assert.equal((await adminContext.request.post(base+'/api/store/login',{headers:{'X-CSRF-Token':adminState.csrfToken},data:{email:data.email,password:data.password}})).status(),200)
 const checkoutRequests=[]
 page.on('request',r=>{if(r.method()==='POST'&&/\/checkout(?:-buy-now)?$/.test(r.url()))checkoutRequests.push(r.postDataJSON())})
 async function checkout(){
  await page.locator('input[name=name]').fill('Repeat checkout member')
  await page.locator('input[name=phone]').fill('0901234567')
  await page.locator('textarea[name=address]').fill('123 Test Street, Test District')
  await page.getByRole('checkbox').check()
  await page.getByRole('button',{name:'Xác nhận đặt hàng COD',exact:true}).click()
  await page.locator('.checkout-success').waitFor()
  return (await page.locator('.checkout-success strong').first().innerText()).trim()
 }
 await post('cart-add',{productId:data.product.id,quantity:1})
 await page.goto(base+'/checkout');await page.locator('.checkout-layout').waitFor()
 const first=await checkout()
 assert.deepEqual((await current()).carts[user],[])
 await page.reload();await page.locator('.checkout-success').waitFor()
 assert.equal(checkoutRequests.length,1,'Reload after success must not submit again')
 // Leave through a normal header link, not the special start-new-order button.
 await page.locator('.nav-links').getByRole('link',{name:'Sản phẩm',exact:true}).click()
 await page.locator('.product-card').first().waitFor()
 await post('cart-add',{productId:data.product.id,quantity:2})
 await page.goto(base+'/cart');await page.getByRole('link',{name:'Tiến hành thanh toán',exact:false}).click()
 await page.locator('.checkout-layout').waitFor()
 const second=await checkout()
 assert.notEqual(first,second)
 assert.equal(checkoutRequests.length,2)
 assert.notEqual(checkoutRequests[0].idempotencyKey,checkoutRequests[1].idempotencyKey)
 assert.deepEqual((await current()).carts[user],[])
 await post('cart-add',{productId:data.product.id,quantity:1})
 const ids=[first,second]
 for(let i=0;i<2;i++){
  await page.goto(base+'/products');await page.locator('.product-card').first().waitFor()
  await page.goto(base+'/checkout?buyNow='+data.product.id+'&quantity=1');await page.locator('.checkout-layout').waitFor()
  ids.push(await checkout())
  assert.equal((await current()).carts[user][0].quantity,1,'Buy Now must preserve the unrelated cart')
 }
 assert.equal(new Set(ids).size,4)
 assert.equal(checkoutRequests.length,4)
 assert.equal(new Set(checkoutRequests.map(r=>r.idempotencyKey)).size,4)
 const allAdmin=(await(await adminContext.request.get(base+'/api/store/list/orders?admin=1&perPage=100')).json()).data
 for(const id of ids)assert.ok(allAdmin.items.some(o=>String(o.id)===id))
 assert.deepEqual(errors,[])
 console.log('[PASS] Sequential cart and Buy Now purchases create 4 distinct orders/keys visible to admin; cart checkouts clear carts, Buy Now preserves cart, success reload never submits twice')
}finally{if(browser)await browser.close();server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')}
