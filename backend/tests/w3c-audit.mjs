import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { readFile,rm } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
const root=dirname(dirname(dirname(fileURLToPath(import.meta.url))))
const {createRequire}=await import('node:module')
const {chromium}=createRequire(join(process.env.W3C_TOOLING_ROOT||join(root,'.tools/portal-browser'),'package.json'))('playwright')
const jar=process.env.VNU_JAR
assert.ok(jar&&existsSync(jar),'Set VNU_JAR to the official Nu checker jar')
const phase=process.env.W3C_PHASE||'after'
assert.ok(['before','after'].includes(phase))
const output=resolve(root,'frontend/tests/evidence/w3c-85',phase)
assert.ok(output.startsWith(resolve(root,'frontend/tests/evidence/w3c-85')+sep),'Evidence output must stay in this repository')
const local=join(root,'.tools/php',process.platform==='win32'?'php.exe':'bin/php')
const php=process.env.PHP_BINARY || (existsSync(local)?local:'php')
const configured=Object.fromEntries((await readFile(join(root,'backend/.env'),'utf8')).split(/\r?\n/).filter(line=>/^[A-Z_]+=/.test(line)).map(line=>{const i=line.indexOf('=');return[line.slice(0,i),line.slice(i+1).replace(/^(['"])(.*)\1$/,'$2')]}))
const database=process.env.DB_TEST_DATABASE || configured.DB_TEST_DATABASE || `${configured.DB_DATABASE}_test`
assert.ok(database.endsWith('_test') && database!==(process.env.DB_DATABASE || configured.DB_DATABASE),'Separate _test DB required')
const token=randomBytes(8).toString('hex'), prefix=`it-${token}-`
const env={...process.env,DB_DATABASE:database,APP_ENV:'local',APP_SESSION_NAME:`MEMBER${token}`}
// Match the asset copy performed by scripts/backend.mjs serve.
const {cp:copyAssets,mkdir:ensureDirectory}=await import('node:fs/promises')
await ensureDirectory(join(root,'backend/public/assets'),{recursive:true})
await copyAssets(join(root,'frontend/public'),join(root,'backend/public/assets'),{recursive:true})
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

// Optional tooling is installed outside the application dependencies.
const {mkdir,writeFile,copyFile,readdir}=await import('node:fs/promises')
const {spawnSync}=await import('node:child_process')
const previous=process.env.W3C_EXTRA_ONLY?JSON.parse(await readFile(join(output,'report.json'),'utf8')):null
if(!previous)await rm(output,{recursive:true,force:true})
await mkdir(join(output,'html'),{recursive:true});await mkdir(join(output,'css'),{recursive:true})
const matrix=[...new Map((previous?.matrix||[]).map(row=>[row.name,row])).values()],errors=[],styles=new Set(previous?.styles||[]),externalCss=[]
const clean=html=>html.replaceAll(token,'0000000000000000').replaceAll(base,'http://example.test').replaceAll(data.password,'REDACTED')
async function capture(page,name,route,role,state='loaded',kind='react-dom'){
 await page.waitForLoadState('networkidle')
 const html=clean(await page.content())
 await writeFile(join(output,'html',name+'.html'),html)
 for(const css of await page.locator('link[rel="stylesheet"]').evaluateAll(nodes=>nodes.map(n=>n.href)))styles.add(css)
 matrix.push({name,route:clean(route),role,state,kind,html:'html/'+name+'.html'})
 console.log('[CAPTURE] '+name)
}
async function raw(client,path,name,status=200){
 const response=await fetch(base+path,{headers:{Cookie:client.cookie}})
 assert.equal(response.status,status,path)
 const html=clean(await response.text()),isHtml=(response.headers.get('content-type')||'').includes('text/html')
 const artifact=isHtml?'html/'+name+'.html':name+'.json'
 await writeFile(join(output,artifact),html)
 const old=matrix.findIndex(row=>row.name===name);if(old>=0)matrix.splice(old,1)
 matrix.push({name,route:clean(path),role:client===admin?'admin':'guest',state:'HTTP '+status,kind:isHtml?'php-response':'json-response (not HTML)',html:artifact})
}
const admin=new Client(),member=new Client(),guest=new Client()
let browser
try{
 for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
 for(const client of [admin,member,guest])await client.state()
 await admin.post('login',{email:data.email,password:data.password})
 await member.post('register',{name:'Validation member',email:prefix+'member@example.invalid',password:data.password,passwordConfirmation:data.password})
 await member.post('login',{email:prefix+'member@example.invalid',password:data.password})
 await admin.post('admin-content-save',{group:'articles',record:{id:'',title:prefix+'article',body:'Nội dung bài viết dùng kiểm chuẩn HTML.',extra:'Biên tập viên',image:'',status:'published'}})
 await guest.post('contact',{name:'Validation contact',email:prefix+'contact@example.invalid',body:'Liên hệ kiểm chuẩn HTML.'})
 const article=(await guest.request('/api/store/list/articles?q='+prefix)).items[0]
 await raw(guest,'/products','php-products')
 await raw(guest,'/products?q=NO_MATCH_'+token,'php-products-empty')
 await raw(guest,'/products/'+data.product.slug,'php-product')
 await raw(guest,'/products/not-found-'+token,'php-product-404',404)
 await raw(guest,'/news/'+article.id,'php-article')
 await raw(guest,'/news/999999999999','php-article-404',404)
 await raw(admin,'/admin','php-admin-shell')
 await raw(guest,'/admin','php-admin-denied',401)
 browser=await chromium.launch({channel:'chrome',headless:true})
 const html=(await readFile(join(root,'frontend/dist/index.html'),'utf8')).replaceAll('/assets/','/admin-assets/')
 if(process.env.W3C_EXTRA_ONLY){
   await member.post('cart-add',{productId:data.product.id,quantity:1})
   await member.post('comment',{articleId:article.id,body:'Bình luận kiểm chuẩn HTML.'})
   await member.post('checkout-buy-now',{productId:data.product.id,quantity:1,name:'Validation member',phone:'0901234567',address:'123 Test Street',note:'',coupon:''})
   const context=await browser.newContext(),split=admin.cookie.indexOf('=')
   await context.addCookies([{name:admin.cookie.slice(0,split),value:admin.cookie.slice(split+1),url:base}])
   const page=await context.newPage();page.setDefaultTimeout(12000)
   for(const [section,button,state]of [['comments',/^Chỉnh sửa /,'edit'],['contacts',/^Chỉnh sửa /,'edit'],['users',/^Đặt lại mật khẩu$/,'password-reset'],['orders',/^Chi tiết giao hàng/,'delivery-detail']]){
     await page.goto(base+'/admin/'+section)
     await page.waitForLoadState('networkidle')
     await page.getByRole('button',{name:button}).first().click()
     const name='admin-'+section+'-'+state
     const old=matrix.findIndex(row=>row.name===name);if(old>=0)matrix.splice(old,1)
     await capture(page,name,'/admin/'+section,'admin',state)
   }
   await admin.post('admin-product-save',{...data.product,image:'',images:[]})
   await page.route('**/__w3c*',route=>route.fulfill({contentType:'text/html',body:html}))
   await page.goto(base+'/__w3c?case=no-image#/product/'+data.product.id)
   await capture(page,'admin-product-no-image','/product/'+data.product.id,'admin','optional image empty')
   await page.setViewportSize({width:360,height:900})
   await page.goto(base+'/__w3c?case=mobile-checkout#/checkout?buyNow='+data.product.id+'&quantity=1')
   const checkbox=page.getByRole('checkbox')
   await checkbox.waitFor();await checkbox.focus();await page.keyboard.press('Space');assert.equal(await checkbox.isChecked(),true)
   await page.keyboard.press('Space');assert.equal(await checkbox.isChecked(),false)
   assert.equal(await page.getByRole('button',{name:'Xác nhận đặt hàng COD',exact:true}).isDisabled(),true)
   await capture(page,'admin-mobile-checkout','/checkout?buyNow='+data.product.id+'&quantity=1','admin','mobile 360, checkbox keyboard')
   await page.screenshot({path:join(output,'checkout-mobile.png'),fullPage:true})
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   await context.close()
   const badListener=createServer();badListener.listen(0,'127.0.0.1');await once(badListener,'listening');const badPort=badListener.address().port;await new Promise(r=>badListener.close(r))
   const bad=spawn(php,['-S','127.0.0.1:'+badPort,'-t',join(root,'backend/public'),join(root,'backend/router.php')],{env:{...env,DB_PORT:'1'},stdio:['ignore','ignore','ignore']})
   try{
     for(let i=0;i<50;i++){try{await fetch('http://127.0.0.1:'+badPort+'/not-a-route');break}catch{await new Promise(r=>setTimeout(r,100))}}
     const response=await fetch('http://127.0.0.1:'+badPort+'/admin'),body=await response.text();assert.equal(response.status,503)
     await writeFile(join(output,'html','php-database-503.html'),body)
     const old=matrix.findIndex(row=>row.name==='php-database-503');if(old>=0)matrix.splice(old,1)
     matrix.push({name:'php-database-503',route:'/admin',role:'guest',state:'actual DB connection failure 503',kind:'php-response',html:'html/php-database-503.html'})
   }finally{bad.kill();await once(bad,'exit').catch(()=>{})}
 }else{
 for(const [role,client]of [['guest',guest],['member',member],['admin',admin]]){
   const context=await browser.newContext({viewport:{width:1280,height:900}})
   const split=client.cookie.indexOf('=')
   await context.addCookies([{name:client.cookie.slice(0,split),value:client.cookie.slice(split+1),url:base}])
   const page=await context.newPage();page.setDefaultTimeout(12000)
   page.on('response',response=>{
     if((response.headers()['content-type']||'').includes('text/css')&&!response.url().startsWith(base))externalCss.push((async()=>{
       const css=await response.body(),name='external-'+(await import('node:crypto')).createHash('sha256').update(css).digest('hex').slice(0,12)+'.css'
       await writeFile(join(output,'css',name),css);styles.add(response.url())
     })().catch(error=>errors.push({role,message:'External CSS capture: '+error.message})))
   })
   page.on('pageerror',error=>errors.push({role,message:error.message}))
   // Only the Vite HTML shell is intercepted. PHP APIs and built assets remain real.
   await page.route('**/__w3c*',route=>route.fulfill({contentType:'text/html',body:html}))
   const visit=async(route,name,state='loaded')=>{
     await page.goto(base+'/__w3c?case='+name+'#'+route)
     await capture(page,role+'-'+name,route,role,state)
   }
   if(role==='guest'){
     for(const [route,name]of [['/','home'],['/products','products'],['/products?page=2','products-page2'],['/products?q=NO_MATCH_'+token,'products-empty'],['/product/'+data.product.id,'product'],['/product/999999999999','product-missing'],['/cart','cart-empty'],['/checkout','checkout-login'],['/checkout?buyNow=invalid','checkout-invalid'],['/account','account-login'],['/favorites','favorites-empty'],['/about','about'],['/services','services'],['/services?q=NO_MATCH_'+token,'services-empty'],['/pricing','pricing'],['/news','news'],['/news/'+article.id,'article'],['/faq','faq'],['/contact','contact'],['/policies','policies'],['/missing-page','not-found']])await visit(route,name)
     await visit('/login','login-modal')
     await visit('/register','register-modal')
     await visit('/admin','admin-denied')
     await page.route('**/api/store',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({success:false,message:'Fixture: dịch vụ tạm thời gián đoạn.'})}))
     await visit('/','initial-api-error','API 503')
   }else if(role==='member'){
     await visit('/account?tab=profile','profile')
     await visit('/account','orders-empty')
     await visit('/favorites','favorites-empty')
     await member.post('favorite',{productId:data.product.id})
     await visit('/favorites','favorites-filled')
     await member.post('cart-add',{productId:data.product.id,quantity:1})
     await visit('/cart','cart-filled')
     await visit('/checkout','checkout-cart')
     await visit('/checkout?buyNow='+data.product.id+'&quantity=1','checkout-buy-now')
     const order=await member.post('checkout-buy-now',{productId:data.product.id,quantity:1,name:'Validation member',phone:'0901234567',address:'123 Test Street',note:'',coupon:''})
     await visit('/account','orders-filled')
     await visit('/order/'+order.result,'order-detail')
     await visit('/news/'+article.id,'article-comment-form')
     await member.post('comment',{articleId:article.id,body:'Bình luận kiểm chuẩn HTML.'})
     await visit('/admin','admin-denied')
   }else{
     for(const section of ['dashboard','products','categories','orders','carts','users','articles','comments','contacts','faqs','presentation','company','services','pricing','media','settings']){
       const route='/admin/'+section
       await page.goto(base+route);await page.locator('.ta-portal').waitFor()
       await capture(page,'admin-'+section,route,role)
       const add=page.getByRole('button',{name:/^Thêm /})
       if(await add.count()===1){
         await add.click();await capture(page,'admin-'+section+'-form',route,role,'create form')
       }
       if(['users','comments','contacts'].includes(section)){
         const edit=page.getByRole('button',{name:'Sửa',exact:true}).first()
         if(await edit.count()) { await edit.click();await capture(page,'admin-'+section+'-edit',route,role,'edit form') }
       }
       if(['orders','carts'].includes(section)){
         const detail=page.getByRole('button',{name:/^(Chi tiết|Xem chi tiết)$/}).first()
         if(await detail.count()) { await detail.click();await capture(page,'admin-'+section+'-detail',route,role,'detail') }
       }
     }
     await visit('/account?tab=profile','own-profile')
     await page.goto(base+'/admin/products?q=NO_MATCH_'+token);await capture(page,'admin-products-empty','/admin/products?q=NO_MATCH',role,'empty list')
     await page.goto(base+'/admin/products?page=2');await capture(page,'admin-products-page2','/admin/products?page=2',role,'pagination')
     await page.goto(base+'/admin/products');await page.getByRole('button',{name:'Thêm sản phẩm',exact:true}).click()
     await page.getByRole('dialog').locator('form').evaluate(form=>form.noValidate=true)
     await page.getByRole('button',{name:'Lưu sản phẩm',exact:true}).click()
     await capture(page,'admin-product-validation','/admin/products',role,'invalid form')
     await page.goto(base+'/admin/dashboard');await page.setViewportSize({width:360,height:900})
     await page.getByRole('button',{name:'Đóng/mở menu quản trị',exact:true}).click()
     await capture(page,'admin-mobile-drawer','/admin/dashboard',role,'mobile drawer')
     await page.screenshot({path:join(output,'admin-mobile.png'),fullPage:true})
     assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   }
   await context.close()
 }
 }
 await Promise.all(externalCss)
 // All linked local build stylesheets plus the PHP catalog inline CSS in captured HTML.
 for(const file of await readdir(join(root,'frontend/dist/assets')))if(file.endsWith('.css'))await copyFile(join(root,'frontend/dist/assets',file),join(output,'css',file))
 await copyFile(join(root,'frontend/public/catalog.css'),join(output,'css','catalog.css'))
 const version=spawnSync('java',['-jar',jar,'--version'],{encoding:'utf8'})
 const summary={phase,sourceCommit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),checkerVersion:(version.stdout+version.stderr).trim(),checkerSha256:(await import('node:crypto')).createHash('sha256').update(await readFile(jar)).digest('hex'),browser:browser.version(),database:'isolated _test',matrix,styles:[...styles].map(clean),pageErrors:errors,validation:{}}
 for(const [kind,args]of [['html',['--skip-non-html',join(output,'html')]],['css',['--css',join(output,'css')]]]){
   const command=['-jar',jar,'--format','json','--stdout',...args]
   const result=spawnSync('java',command,{encoding:'utf8',maxBuffer:64*1024*1024})
   await writeFile(join(output,kind+'-results.json'),clean(result.stdout).replaceAll(root.replaceAll('\\','/'),'<workspace>'))
   await writeFile(join(output,kind+'-stderr.txt'),result.stderr||'')
   const payload=JSON.parse(result.stdout)
   summary.validation[kind]={command:['java',...command.map(a=>a===jar?'<VNU_JAR>':a.replace(root,'<workspace>'))],exitCode:result.status,errors:payload.messages.filter(m=>m.type==='error').length,warnings:payload.messages.filter(m=>m.type==='info'&&m.subType==='warning').length}
   if(kind==='html')for(const row of matrix){
     if(row.kind.startsWith('json')){row.validation='N/A: application/json';continue}
     const messages=payload.messages.filter(m=>m.url?.endsWith('/'+row.name+'.html'))
     row.errors=messages.filter(m=>m.type==='error').length;row.warnings=messages.filter(m=>m.type==='info'&&m.subType==='warning').length
   }
 }
 await writeFile(join(output,'report.json'),JSON.stringify(summary,null,2)+'\n')
 console.log(JSON.stringify({captures:matrix.length,validation:summary.validation,pageErrors:errors},null,2))
 if(errors.length||summary.validation.html.errors||summary.validation.css.errors)process.exitCode=1
}finally{
 if(browser)await browser.close()
 server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')
}
