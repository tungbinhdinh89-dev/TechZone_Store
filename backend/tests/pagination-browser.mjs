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
 const errors=[]
 async function client(context){
  let csrf=(await(await context.request.get(base+'/api/store')).json()).data.csrfToken
  return {async post(action,body={}){const r=await context.request.post(base+'/api/store/'+action,{headers:{'X-CSRF-Token':csrf},data:body});const p=await r.json();assert.equal(r.status(),200,p.message);if(p.data?.csrfToken)csrf=p.data.csrfToken;return p.data},async list(resource,query=''){return(await(await context.request.get(base+'/api/store/list/'+resource+'?'+query)).json()).data}}
 }
 const adminContext=await browser.newContext(),admin=await client(adminContext),adminPage=await adminContext.newPage()
 adminPage.on('pageerror',e=>errors.push(e.message))
 await admin.post('login',{email:data.email,password:data.password})
 await adminPage.goto(base+'/api/admin/products?q='+encodeURIComponent(data.product.name)+'&page=999');await adminPage.getByRole('button',{name:'Sửa '+data.product.name,exact:true}).waitFor()
 assert.equal(new URL(adminPage.url()).searchParams.has('page'),false)
 await adminPage.evaluate(()=>window.savedSidebar=document.querySelector('.ta-sidebar'))
 await adminPage.getByRole('link',{name:'Danh mục',exact:true}).click();await adminPage.waitForURL(/api\/admin\/categories/)
 assert.ok(await adminPage.evaluate(()=>window.savedSidebar===document.querySelector('.ta-sidebar')))
 await adminPage.goBack();await adminPage.getByRole('textbox',{name:'Tìm sản phẩm',exact:true}).waitFor();assert.equal(await adminPage.getByRole('textbox',{name:'Tìm sản phẩm',exact:true}).inputValue(),data.product.name)
 await adminPage.goto(base+'/api/admin/users?status=locked');await adminPage.getByRole('combobox',{name:'Lọc trạng thái tài khoản',exact:true}).waitFor();assert.equal(await adminPage.getByRole('combobox',{name:'Lọc trạng thái tài khoản',exact:true}).inputValue(),'locked')
 await adminPage.goto(base+'/api/admin/carts?q=123&status=processing');await adminPage.getByRole('textbox',{name:'Tìm mã giỏ hoặc mã thành viên',exact:true}).waitFor();assert.equal(await adminPage.getByRole('textbox',{name:'Tìm mã giỏ hoặc mã thành viên',exact:true}).inputValue(),'123');assert.equal(await adminPage.getByRole('combobox',{name:'Lọc trạng thái giỏ',exact:true}).inputValue(),'processing')
 console.log('[PASS] Clean admin URLs recover out-of-range pages; sidebar persists; Back restores filters; member/cart filters survive direct entry')
 const memberContext=await browser.newContext(),member=await client(memberContext),page=await memberContext.newPage()
 page.on('pageerror',e=>errors.push(e.message))
 const email='it-'+token+'-pagination@example.invalid',password='PaginationMember!2026'
 await member.post('register',{name:'Pagination member',email,password,passwordConfirmation:password});await member.post('login',{email,password})
 const products=await member.list('products','perPage=100')
 for(const product of products.items.filter(item=>!item.name.startsWith('it-')).slice(0,9))await member.post('favorite',{productId:product.id})
 await page.goto(base+'/account?tab=favorites&page=2');await page.locator('.pagination-summary').getByText(/Trang 2\//).waitFor();assert.equal(await page.locator('.account-favorites-grid .product-card').count(),1)
 await page.reload();await page.locator('.pagination-summary').getByText(/Trang 2\//).waitFor()
 await admin.post('admin-product-save',{...data.product,stock:30})
 for(let i=0;i<13;i++){await member.post('cart-add',{productId:data.product.id,quantity:1});await member.post('checkout',{idempotencyKey:randomBytes(24).toString('hex'),name:'Pagination member',phone:'0901234567',address:'123 Test Street',coupon:'',note:''})}
 await page.goto(base+'/account?page=2');await page.locator('.pagination-summary').getByText(/Trang 2\//).waitFor();assert.equal(await page.locator('.order-card').count(),1)
 await page.reload();await page.locator('.pagination-summary').getByText(/Trang 2\//).waitFor()
 await page.getByRole('combobox').click();await page.getByRole('option',{name:'Chờ xác nhận',exact:true}).click();await page.waitForURL(/status=pending/);assert.equal(new URL(page.url()).searchParams.has('page'),false)
 await page.reload();await page.getByRole('combobox').waitFor();assert.match(await page.getByRole('combobox').innerText(),/Chờ xác nhận/)
 console.log('[PASS] Member favorites and order page 2 survive direct entry/reload; status filter resets page without losing query')
 const title='it-'+token+'-pagination-article'
 await admin.post('admin-content-save',{group:'articles',record:{id:'',title,body:'Pagination regression article',extra:'Audit',image:'',status:'published'}})
 const article=(await admin.list('articles','admin=1&q='+encodeURIComponent(title))).items[0]
 for(let i=0;i<13;i++)await member.post('comment',{articleId:article.id,body:'Comment '+i+' '+token})
 await page.goto(base+'/news/'+article.id+'?commentPage=2');await page.locator('.comments-section .pagination-summary').getByText(/Trang 2\//).waitFor();assert.equal(await page.locator('.comment').count(),1)
 await page.reload();await page.locator('.comments-section .pagination-summary').getByText(/Trang 2\//).waitFor();assert.equal(await page.locator('.comment').count(),1)
 for(const [route,resource,empty] of [['/products','products','Chưa tìm thấy sản phẩm'],['/news','articles','Chưa có bài viết phù hợp'],['/faq','faqs','Chưa tìm thấy câu trả lời']]) {
  const pattern='**/api/store/list/'+resource+'*'
  await page.route(pattern,r=>r.fulfill({status:503,contentType:'application/json',body:JSON.stringify({success:false,message:'Audit temporary failure',data:null})}))
  await page.goto(base+route);await page.getByText('Audit temporary failure',{exact:true}).waitFor()
  assert.equal(await page.getByText(empty,{exact:true}).count(),0)
  await page.unroute(pattern);await page.getByRole('button',{name:'Thử lại',exact:true}).click();await page.getByText('Audit temporary failure',{exact:true}).waitFor({state:'hidden'})
 }
 for(const path of ['/login','/register']) {
  const guest=await browser.newContext(),authPage=await guest.newPage()
  await authPage.goto(base+path);await authPage.getByRole('dialog').waitFor();assert.equal(await authPage.getByText('Trang không tồn tại',{exact:true}).count(),0)
  await guest.close()
 }
 assert.deepEqual(errors,[])
 console.log('[PASS] API list errors show retry rather than empty-state claims; direct login/register do not show 404 UI')
 console.log('[PASS] Comment pagination uses its own URL parameter and survives reload; no browser runtime errors')
}finally{if(browser)await browser.close();server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')}
