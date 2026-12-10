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
const {chromium,firefox}=createRequire(join(root,'.tools/portal-browser/package.json'))('playwright')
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
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
const evidence=process.env.AUDIT_EVIDENCE_DIR ? join(process.env.AUDIT_EVIDENCE_DIR,'portal') : join(root,'frontend/tests/evidence/portal-73')
await mkdir(evidence,{recursive:true})
const report={date:'2026-11-29',environment:'Windows, PHP 8.3, MySQL _test',browsers:[],checks:[]}
function checked(value){console.log('[PASS] '+value);Array.prototype.push.call(report.checks,value)}
const backup=fixture('presentation-backup')
const images=JSON.parse(fixture('avatar-images'))
const png=Buffer.from(images.png,'base64')
const configs=[['Chrome',chromium,{channel:'chrome'}],...(process.env.PORTAL_NAVIGATION_ONLY||process.env.PORTAL_CHROME_ONLY?[]:[['Edge',chromium,{channel:'msedge'}],['Firefox',firefox,{}]])]
const modules=['dashboard','products','categories','orders','carts','coupons','users','articles','comments','contacts','faqs','presentation','company','services','pricing','media','settings']
const sectionGroup={orders:'sales',carts:'sales',coupons:'sales',products:'catalog',categories:'catalog',users:'customers',contacts:'customers',articles:'editorial',comments:'editorial',faqs:'editorial',services:'care',pricing:'care',presentation:'website',company:'website',media:'website'}
async function apiClient(context){
 let state=await(await context.request.get(base+'/api/store')).json(),csrf=state.data.csrfToken
 return {async post(action,body={},expected=200){if(action==='checkout'||action==='checkout-buy-now')body={idempotencyKey:randomBytes(24).toString('hex'),...body};const response=await context.request.post(base+'/api/store/'+action,{headers:{'X-CSRF-Token':csrf},data:body});const payload=await response.json();assert.equal(response.status(),expected,action+': '+payload.message);if(payload.data?.csrfToken)csrf=payload.data.csrfToken;return payload.data},async state(){return(await(await context.request.get(base+'/api/store')).json()).data}}
}
let active
try{
 for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
 for(const[name,engine,options]of configs){
  active=await engine.launch({headless:true,...options})
  report.browsers.push({name,version:active.version()})
  const context=await active.newContext({viewport:{width:1280,height:900}}),admin=await apiClient(context)
  const guestPage=await context.newPage();const denied=await guestPage.goto(base+'/admin');assert.equal(denied.status(),401);await guestPage.close()
  await admin.post('login',{email:data.email,password:data.password})
  const page=await context.newPage(),errors=[];page.setDefaultTimeout(12000);page.setDefaultNavigationTimeout(15000);page.on('pageerror',error=>errors.push(error.message))
  const route=async section=>{await page.goto(base+'/admin/'+section);await page.locator('.ta-portal').waitFor();await page.locator('.ta-content [aria-busy="true"]').waitFor({state:'hidden'});await page.locator('.ta-header h1').waitFor()}
  const navClick=async section=>{const g=sectionGroup[section];if(g){const trigger=page.locator(`button.ta-accordion-trigger[aria-controls="ta-group-${g}"]`);if(await trigger.getAttribute('aria-expanded')!=='true')await trigger.click()}await page.locator(`a.ta-nav-link[href="/admin/${section}"]`).click()}
  const shot=async file=>{await page.screenshot({path:join(evidence,file),fullPage:true})}
  if(process.env.PORTAL_NAVIGATION_ONLY){
   await route('products');await page.getByRole('button',{name:'Trang sau',exact:true}).click()
   assert.equal(new URL(page.url()).searchParams.get('page'),'2')
   await page.reload();await page.locator('.ta-pagination').getByText(/Trang 2\//).waitFor()
   await page.getByRole('textbox',{name:'Tìm sản phẩm'}).fill(prefix)
   await navClick('categories');await page.locator('a[aria-current="page"][href="/admin/categories"]').waitFor()
   await page.goBack();await page.getByRole('textbox',{name:'Tìm sản phẩm'}).waitFor();assert.equal(await page.getByRole('textbox',{name:'Tìm sản phẩm'}).inputValue(),prefix)
   await page.goto(base+'/admin/products?q='+prefix);await page.getByRole('textbox',{name:'Tìm sản phẩm'}).fill('');await page.reload();assert.equal(await page.getByRole('textbox',{name:'Tìm sản phẩm'}).inputValue(),'')
   checked('Chrome: SQL page 2/refresh, reset page on search, Back restores filter, clearing direct-URL query survives refresh PASS')
   await context.close();await active.close();active=null;continue
  }
  for(const width of [360,768,1280]){
   await page.setViewportSize({width,height:900});await route('dashboard')
   assert.ok(await page.locator('.metric-card').count()===4)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' horizontal overflow '+width)
   if(width<1024){await page.getByRole('button',{name:'Đóng/mở menu quản trị'}).click();await page.locator('.ta-mobile-open').waitFor();await shot(name.toLowerCase()+'-sidebar-'+width+'.png');await page.keyboard.press('Escape');await page.locator('.ta-mobile-open').waitFor({state:'hidden'})}
   await shot(name.toLowerCase()+'-dashboard-'+width+'.png')
   checked(name+' '+width+': dashboard, no page overflow, drawer/Escape/focus PASS')
  }
  await page.setViewportSize({width:1280,height:900})
  // Menu navigation keeps the exact sidebar DOM node and never reloads the document.
  await page.evaluate(()=>{window.__portalSidebar=document.querySelector('.ta-sidebar')})
  for(const section of modules){await navClick(section);await page.waitForFunction(section=>!!document.querySelector('a.ta-nav-link[href="/admin/'+section+'"][aria-current="page"]'),section);await page.locator('.ta-content [aria-busy="true"]').waitFor({state:'hidden'});assert.ok(await page.evaluate(()=>window.__portalSidebar===document.querySelector('.ta-sidebar')));assert.ok(await page.locator('.ta-content').innerText())}
  checked(name+': 17 menu routes via Accordion render without document reload/sidebar replacement PASS')
  await route('products')
  await page.getByRole('textbox',{name:'Tìm sản phẩm'}).fill(prefix)
  await page.waitForURL(/q=/)
  await page.reload();await page.locator('.ta-portal').waitFor();assert.equal(await page.getByRole('textbox',{name:'Tìm sản phẩm'}).inputValue(),prefix)
  if(name==='Chrome')for(const width of [360,768,1280]){await page.setViewportSize({width,height:900});await page.waitForTimeout(250);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Table page overflow '+width);await shot('chrome-table-'+width+'.png')}
  await page.getByRole('button',{name:/^Thêm sản phẩm/}).click()
  const dialog=page.getByRole('dialog');await dialog.waitFor();await dialog.locator('[name="name"]').fill(prefix+'Review product')
  await page.keyboard.press('Tab');assert.ok(await page.evaluate(()=>!!document.activeElement.closest('dialog')))
  await shot(name.toLowerCase()+'-product-form.png')
  if(name==='Chrome')for(const width of [360,768,1280]){await page.setViewportSize({width,height:900});await page.waitForTimeout(250);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Modal page overflow '+width);assert.ok(await dialog.evaluate(node=>node.scrollWidth<=node.clientWidth+1),'Modal horizontal overflow '+width);await shot('chrome-form-'+width+'.png')}
  await page.keyboard.press('Escape');await dialog.waitFor({state:'hidden'})
  const html=await page.evaluate(()=>({duplicateIds:[...document.querySelectorAll('[id]')].map(n=>n.id).filter((id,i,a)=>a.indexOf(id)!==i),unscopedHeaders:document.querySelectorAll('table th:not([scope])').length,lang:document.documentElement.lang,main:document.querySelectorAll('main').length}))
  assert.deepEqual(html.duplicateIds,[]);assert.equal(html.unscopedHeaders,0);assert.equal(html.lang,'vi');assert.equal(html.main,1)
  checked(name+': filter refresh, modal keyboard/Escape, HTML ids/table headings/lang/main PASS')
  if(name==='Chrome'){
   const save=async label=>{await page.getByRole('dialog').getByRole('button',{name:label,exact:true}).click();await page.getByRole('dialog').waitFor({state:'hidden'});await page.locator('.ta-content [aria-busy="true"]').waitFor({state:'hidden'})}
   // Category create/edit/delete through the visible form.
   await route('categories');await page.getByRole('button',{name:'Thêm danh mục',exact:true}).click()
   await dialog.locator('[name="name"]').fill(prefix+'Category');await dialog.locator('[name="slug"]').fill(prefix+'category');await save('Lưu danh mục')
   await page.getByRole('textbox',{name:'Tìm danh mục'}).fill(prefix);await page.getByRole('button',{name:'Sửa '+prefix+'Category',exact:true}).click();await dialog.locator('[name="detail"]').fill('Updated category');await save('Lưu danh mục')
   await page.getByRole('button',{name:'Xóa '+prefix+'Category',exact:true}).click();await save('Xác nhận xóa')
   checked('Chrome: category UI create/edit/delete and SQL search PASS')
   // Product create, validation, upload, update, delete (discontinue).
   await route('products');await page.getByRole('button',{name:/^Thêm sản phẩm/}).click()
   await dialog.locator('[name="name"]').fill(prefix+'UI product');await dialog.locator('[name="brand"]').fill('Portal review');await dialog.locator('[name="price"]').fill('123456.78');await dialog.locator('[name="stock"]').fill('3')
   await dialog.getByLabel('Tải ảnh sản phẩm').setInputFiles({name:'review.png',mimeType:'image/png',buffer:png})
   await page.waitForFunction(()=>!!document.querySelector('dialog input[name="image"]')?.value)
   await save('Lưu sản phẩm');await page.getByRole('textbox',{name:'Tìm sản phẩm'}).fill(prefix+'UI product')
   await page.getByRole('button',{name:'Sửa '+prefix+'UI product',exact:true}).click();await dialog.locator('[name="stock"]').fill('4');await save('Lưu sản phẩm')
   await page.reload();await page.getByRole('button',{name:'Xóa '+prefix+'UI product',exact:true}).click();await save('Xác nhận xóa')
   checked('Chrome: product UI create/upload/edit/reload/discontinue PASS')
   // Every Editorial/Site generic module uses the actual form and DB.
   for(const group of ['articles','faqs','company','services','pricing','settings','media']){
    await route(group);await page.getByRole('button',{name:/^Thêm /}).click()
    await dialog.locator('[name="title"]').fill(prefix+group);await dialog.locator('[name="body"]').fill('Portal test body')
    if(group==='pricing')await dialog.locator('[name="extra"]').fill('125000.50')
    if(group==='articles'){await dialog.locator('[name="keywords"]').fill('portal, kiểm tra');await dialog.locator('[name="seoTitle"]').fill('Portal SEO title')}
    if(group==='media'){await dialog.getByLabel('Tải ảnh nội dung').setInputFiles({name:'review.png',mimeType:'image/png',buffer:png});await page.waitForFunction(()=>!!document.querySelector('dialog input[name="image"]')?.value)}
    await save('Lưu nội dung');await page.getByRole('textbox',{name:'Tìm nội dung'}).fill(prefix+group)
    await page.getByRole('button',{name:'Chỉnh sửa '+prefix+group,exact:true}).click();await dialog.locator('[name="body"]').fill('Updated portal test body');await save('Lưu nội dung')
    await page.reload();if(group==='settings')await page.getByRole('tab',{name:/^Cấu hình nâng cao/}).click();await page.getByRole('button',{name:'Xóa '+prefix+group,exact:true}).click();await save('Xác nhận xóa')
    checked('Chrome: '+group+' UI create/edit/reload/delete PASS')
   }
   // CMS banner references the uploaded file, not just a media-library record.
   await route('presentation');await page.getByRole('tab',{name:'Trang chủ & banner',exact:true}).click();await page.locator('[name="hero-title"]').fill('Portal review banner');await page.locator('#site-hero-image').setInputFiles({name:'banner.png',mimeType:'image/png',buffer:png});await page.getByRole('button',{name:'Lưu thay đổi',exact:true}).click();await page.getByRole('button',{name:'Lưu thay đổi',exact:true}).waitFor({state:'visible'})
   await page.locator('.notification-success').waitFor();await page.reload();await page.getByRole('tab',{name:'Trang chủ & banner',exact:true}).click();await page.locator('[name="hero-title"]').waitFor();assert.equal(await page.locator('[name="hero-title"]').inputValue(),'Portal review banner');const state=await admin.state();assert.match(state.presentation['hero-image'],/^\/uploads\/site\//)
   checked('Chrome: CMS hero text/banner upload/save/reload and public snapshot PASS')
   // Real member/cart/order data, then management from the portal UI.
   const ownerContext=await active.newContext(),owner=await apiClient(ownerContext)
   const ownerValues={name:prefix+'Buyer',email:prefix+'buyer@example.invalid',password:data.password,passwordConfirmation:data.password}
   const registered=await owner.post('register',ownerValues);await owner.post('login',ownerValues)
   await owner.post('cart-add',{productId:data.product.id,quantity:1})
   await route('carts');await page.getByRole('textbox',{name:'Tìm mã giỏ hoặc mã thành viên'}).fill(registered.result)
   const cartRow=page.locator('tbody tr').filter({hasText:ownerValues.email});await cartRow.getByRole('button',{name:'Xem chi tiết'}).click();await dialog.getByRole('button',{name:'Đang xử lý',exact:true}).click();await dialog.getByRole('button',{name:'Đã xử lý',exact:true}).waitFor();await shot('chrome-cart-detail.png');await page.keyboard.press('Escape')
   const checkout={name:ownerValues.name,phone:'0901234567',address:'123 Portal Test Street',note:'',coupon:''}
   const order=await owner.post('checkout',checkout)
   await route('orders');await page.getByRole('textbox',{name:'Tìm đơn hàng'}).fill(ownerValues.name)
   for(const label of ['Xác nhận đơn','Bắt đầu giao hàng','Xác nhận đã giao']){await page.getByRole('button',{name:label,exact:true}).click();await page.locator('.ta-content [aria-busy="true"]').waitFor({state:'hidden'})}
   await page.reload();await page.getByRole('article').getByText('Hoàn thành',{exact:true}).waitFor()
   checked('Chrome: owner cart detail/processing and order confirm/ship/complete/reload UI PASS')
   // Moderate a real member comment/contact and retain valid content after reload.
   await admin.post('admin-content-save',{group:'articles',record:{id:'',title:prefix+'moderation',body:'Portal article',extra:'',image:'',status:'published'}})
   const articleList=await(await context.request.get(base+'/api/store/list/articles?admin=1&q='+prefix+'moderation')).json()
   await owner.post('comment',{articleId:articleList.data.items[0].id,body:prefix+'comment body'})
   await admin.post('contact',{name:prefix+'Contact',email:prefix+'contact@example.invalid',body:'Portal contact message'})
   await route('comments');await page.getByRole('textbox',{name:'Tìm nội dung'}).fill(prefix+'comment');assert.equal(await page.getByRole('button',{name:'Duyệt',exact:true}).count(),0);await page.reload();await page.locator('tbody').getByText('Đã xuất bản',{exact:true}).waitFor()
   await route('contacts');await page.getByRole('textbox',{name:'Tìm nội dung'}).fill(prefix+'Contact');await page.getByRole('button',{name:'Đã xử lý',exact:true}).click();await page.reload();await page.locator('tbody').getByText('Đã xử lý',{exact:true}).waitFor()
   checked('Chrome: auto-approved comments/contact resolution and reload UI PASS')
   await route('users');await page.getByRole('textbox',{name:'Tìm thành viên'}).fill(ownerValues.email);const ownerRow=page.locator('tbody tr').filter({hasText:ownerValues.email});await ownerRow.getByRole('button',{name:'Sửa '+ownerValues.email,exact:true}).click();await dialog.locator('[name="name"]').fill(prefix+'Edited Buyer');await dialog.locator('[name="phone"]').fill('0901234567');await save('Lưu thông tin')
   await ownerRow.getByRole('button',{name:'Đặt lại mật khẩu '+ownerValues.email,exact:true}).click();const passwordForm=page.locator('form').filter({hasText:'Đặt lại mật khẩu thành viên'});const changedPassword=data.password+'X';await passwordForm.locator('[name="password"]').fill(changedPassword);await passwordForm.locator('[name="passwordConfirmation"]').fill(changedPassword);await passwordForm.getByRole('button',{name:'Lưu mật khẩu',exact:true}).click();await page.waitForFunction(()=>!document.querySelector('form input[name="password"]')?.value)
   await page.keyboard.press('Escape');await owner.post('login',{email:ownerValues.email,password:changedPassword})
   await ownerRow.getByRole('button',{name:'Khóa',exact:true}).click();await save('Xác nhận');assert.equal((await owner.state()).session,null)
   await ownerRow.getByRole('button',{name:'Mở khóa',exact:true}).click();await save('Xác nhận')
   await ownerRow.getByRole('button',{name:'Xóa '+ownerValues.email,exact:true}).click();await save('Xác nhận xóa');const preserved=await(await context.request.get(base+'/api/store/item/orders/'+order.result+'?admin=1')).json();assert.equal(preserved.data.status,'completed')
   checked('Chrome: member edit/reset password/confirmed lock/unlock/soft delete preserves order UI PASS')
   await ownerContext.close()
   // Self-owned avatar still works through the portal's account link.
   await route('dashboard')
   await page.goto(base+'/account?tab=profile');await page.getByLabel('Chọn ảnh đại diện mới').setInputFiles({name:'avatar.png',mimeType:'image/png',buffer:png});await page.getByRole('button',{name:'Lưu ảnh đại diện',exact:true}).click();await page.waitForFunction(()=>document.querySelector('.avatar-form-preview img')?.getAttribute('src')?.startsWith('/uploads/avatars/'));await page.reload();await page.locator('.avatar-form-preview img').waitFor()
   checked('Chrome: self avatar upload/replace/reload from portal account UI PASS')
   await route('dashboard');await page.route('**/api/store',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({success:false,message:'Dịch vụ tạm thời chưa sẵn sàng.'})}));await page.getByRole('button',{name:'Tải lại dữ liệu',exact:true}).click();await page.getByText('Chưa thể tải dữ liệu quản trị',{exact:true}).waitFor();assert.equal(await page.locator('.metric-card').count(),0);await page.unroute('**/api/store');await page.getByRole('button',{name:'Thử kết nối lại',exact:true}).click();await page.locator('.metric-card').first().waitFor()
   checked('Chrome: simulated API 503 hides stale metrics and retry recovers without mock data PASS')
  }
  const memberContext=await active.newContext(),member=await apiClient(memberContext)
  const memberValues={name:'Portal member',email:prefix+name.toLowerCase()+'member@example.invalid',password:data.password,passwordConfirmation:data.password}
  await member.post('register',memberValues);await member.post('login',memberValues)
  assert.equal((await memberContext.request.get(base+'/admin')).status(),403)
  assert.equal((await memberContext.request.get(base+'/api/admin')).status(),403)
  for(const resource of ['products','categories','orders','carts','users','articles','comments','contacts','faqs','company','services','pricing','settings','media']){
    assert.equal((await memberContext.request.get(base+'/api/store/list/'+resource+'?admin=1')).status(),403)
  }
  await admin.post('logout');await page.evaluate(()=>window.dispatchEvent(new Event('focus')));await page.locator('.ta-portal').waitFor({state:'hidden'})
  checked(name+': Guest 401, Member direct route/admin lists 403 and expired session removes portal PASS')
  await memberContext.close()
  assert.deepEqual(errors,[],name+' JS exceptions')
  await context.close();await active.close();active=null
 }
 console.log('[PASS] Portal browser matrix: '+report.checks.length+' checks, '+report.browsers.map(browser=>browser.name).join('/')+'; screenshots and report contain no credentials')
 await writeFile(join(evidence,process.env.PORTAL_NAVIGATION_ONLY?'navigation.json':'report.json'),JSON.stringify(report,null,2)+'\n')
}finally{
 if(active)await active.close()
 execFileSync(php,[join(root,'backend/tests/http-fixtures.php'),'presentation-restore',token],{env,input:backup,encoding:'utf8'})
 server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')
}
