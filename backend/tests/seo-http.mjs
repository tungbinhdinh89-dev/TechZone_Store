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
// Optional tooling must be available before creating any test DB fixtures/processes.
const require=createRequire(join(root,'frontend/package.json'))
const {chromium}=createRequire(join(process.env.SEO_BROWSER_ROOT||join(root,'.tools/portal-browser'),'package.json'))('playwright')
const output=process.env.AUDIT_EVIDENCE_DIR ? join(process.env.AUDIT_EVIDENCE_DIR,'seo') : join(root,'frontend/tests/evidence/seo-87')
await mkdir(output,{recursive:true});await mkdir(join(root,'backend/public/assets'),{recursive:true});await cp(join(root,'frontend/public'),join(root,'backend/public/assets'),{recursive:true})
const local=join(root,'.tools/php',process.platform==='win32'?'php.exe':'bin/php')
const php=process.env.PHP_BINARY || (existsSync(local)?local:'php')
const configured=Object.fromEntries((await readFile(join(root,'backend/.env'),'utf8')).split(/\r?\n/).filter(line=>/^[A-Z_]+=/.test(line)).map(line=>{const i=line.indexOf('=');return[line.slice(0,i),line.slice(i+1).replace(/^(['"])(.*)\1$/,'$2')]}))
const database=process.env.DB_TEST_DATABASE || configured.DB_TEST_DATABASE || `${configured.DB_DATABASE}_test`
assert.ok(database.endsWith('_test') && database!==(process.env.DB_DATABASE || configured.DB_DATABASE),'Separate _test DB required')
const token=randomBytes(8).toString('hex'), prefix=`it-${token}-`
const env={...process.env,DB_DATABASE:database,APP_ENV:'local',APP_URL:'https://shop.example.test',APP_SESSION_NAME:`MEMBER${token}`}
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
  post(action,body={},expected=200,csrf=true){return this.request('/api/store/'+action,body,expected,csrf)}
}

const admin=new Client(),member=new Client(),report={date:'2026-12-01',sourceCommit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),origin:env.APP_URL,matrix:[],checks:[],browser:'',pageErrors:[]}
const clean=value=>value.replaceAll(token,'0000000000000000').replaceAll(base,'http://example.test').replaceAll(data.password,'REDACTED')
const decode=value=>value.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#039;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>')
const metadata=html=>({title:decode(html.match(/<title>([^]*?)<\/title>/)?.[1]||''),description:decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1]||''),canonical:decode(html.match(/<link rel="canonical" href="([^"]*)"/)?.[1]||''),robots:html.match(/<meta name="robots" content="([^"]*)"/)?.[1]||''})
async function page(path,name,expected=200,headers={}){
 const response=await fetch(base+path,{headers,redirect:'manual'}),html=await response.text();assert.equal(response.status,expected,path+': '+html.slice(0,100))
 assert.ok(!html.includes(root)&&!html.includes('resources/views/'),'Public HTML must not expose template paths')
 await writeFile(join(output,name+'.html'),clean(html))
 const meta=metadata(html);report.matrix.push({name,path:clean(path),status:response.status,...meta,artifact:name+'.html'})
 return{html,meta,response}
}
function xml(text){
 const code='$d=new DOMDocument();libxml_use_internal_errors(true);if(!$d->loadXML(stream_get_contents(STDIN)))exit(1);$out=[];foreach($d->getElementsByTagName("loc") as $n)$out[]=$n->textContent;echo json_encode(["root"=>$d->documentElement->localName,"namespace"=>$d->documentElement->namespaceURI,"locations"=>$out]);'
 return JSON.parse(execFileSync(php,['-r',code],{env,input:text,encoding:'utf8'}))
}
let browser,vite
try{
 for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
 await admin.state();await member.state();await admin.post('login',{email:data.email,password:data.password})
 await member.post('register',{name:'PRIVATE_PERSON_'+token,email:prefix+'member@example.invalid',password:data.password,passwordConfirmation:data.password});await member.post('login',{email:prefix+'member@example.invalid',password:data.password})
 const category={name:prefix+'SEO category',slug:prefix+'seo',short_name:'SEO',detail:'Nhóm kiểm tra SEO',sort_order:0,status:'active'}
 await admin.post('admin-category-save',category)
 const cat=(await admin.request('/api/store/list/categories?admin=1&q='+prefix)).items.find(row=>row.slug===category.slug)
 await admin.post('admin-product-save',{...data.product,category:category.slug})
 const articleBase={id:'',body:'Nội dung SEO được render bằng PHP khi tắt JavaScript.',extra:'SEO',image:'',summary:'Mô tả bài viết SEO.',keywords:'GPU, SEO',seoTitle:'GPU & SEO "an toàn"',metaDescription:'Metadata riêng cho bài viết.'}
 for(const [suffix,status]of [['published','published'],['draft','pending'],['future','published']])await admin.post('admin-content-save',{group:'articles',record:{...articleBase,title:prefix+suffix,status}})
 fixture('seo-future')
 const articles=(await admin.request('/api/store/list/articles?admin=1&q='+prefix)).items
 const published=articles.find(a=>a.title===prefix+'published'),draft=articles.find(a=>a.title===prefix+'draft'),future=articles.find(a=>a.title===prefix+'future')
 await admin.post('admin-content-save',{group:'services',record:{id:'',title:prefix+'Sửa & nâng cấp',body:'Dịch vụ kiểm tra và nâng cấp máy.',extra:'Tư vấn giá',image:'',status:'published'}})
 const rawPages=[['/','home'],['/products','products'],['/products?category='+category.slug,'category'],['/about','about'],['/services','services'],['/pricing','pricing'],['/news','news'],['/faq','faq'],['/contact','contact'],['/policies','policies'],['/products/'+data.product.slug,'product'],['/news/'+published.id,'article']]
 const titles=new Set()
 for(const [path,name]of rawPages){const result=await page(path,name);assert.ok(result.meta.title&&result.meta.description);assert.ok(result.meta.canonical.startsWith(env.APP_URL));assert.ok(!result.meta.canonical.includes('#'));assert.equal(result.meta.robots,'index,follow');assert.ok(result.html.includes('<h1'));titles.add(result.meta.title)}
 assert.equal(titles.size,rawPages.length,'Public pages must not share one generic title')
 const article=report.matrix.find(r=>r.name==='article');assert.equal(article.title,articleBase.seoTitle);assert.equal(article.description,articleBase.metaDescription)
 const alias=await fetch(base+'/product/'+data.product.id,{redirect:'manual'});assert.equal(alias.status,301);assert.equal(alias.headers.get('location'),'/products/'+data.product.slug)
 const searched=await page('/services?q='+encodeURIComponent('Sửa & nâng cấp'),'search');assert.equal(searched.meta.robots,'noindex,follow');assert.ok(searched.html.includes('Dịch vụ kiểm tra và nâng cấp máy.'));assert.ok(searched.meta.canonical.includes('q='))
 const paged=await page('/products?page=2','pagination');assert.ok(paged.meta.canonical.endsWith('?page=2'));assert.match(paged.meta.title,/Trang 2/)
 assert.ok(paged.html.includes('href="/products"'),'No-JS previous page must be a public URL')
 assert.ok(searched.html.includes('action="/services"'),'No-JS search must submit to the public route')
 const spoof=await page('/products','host-header',200,{Host:'evil.invalid'});assert.ok(!spoof.meta.canonical.includes('evil.invalid'))
 for(const path of ['/cart','/checkout','/account','/favorites','/login','/register','/order/123']){const result=await page(path,'private-'+path.replaceAll('/','-'));assert.equal(result.meta.robots,'noindex,follow');assert.ok(!result.html.includes('PRIVATE_PERSON_'))}
 const privateHTML=await page('/account?tab=profile','private-authenticated',200,{Cookie:member.cookie});assert.ok(!privateHTML.html.includes('PRIVATE_PERSON_'));assert.equal(privateHTML.meta.robots,'noindex,follow')
 const buyNowHTML=await page('/checkout?buyNow='+data.product.id+'&quantity=2','buy-now-url');assert.ok(buyNowHTML.html.includes('data-store-route="/checkout?buyNow='+data.product.id+'&amp;quantity=2"'));assert.equal(buyNowHTML.meta.canonical,env.APP_URL+'/checkout')
 const escaped=await page('/products?q='+encodeURIComponent('"><script>alert(1)</script>'),'escaped-query');assert.ok(!escaped.html.includes('<script>alert(1)</script>'))
 for(const [path,name]of [['/missing-page','missing'],['/products/no-such-slug','missing-product'],['/news/'+draft.id,'draft'],['/news/'+future.id,'future'],['/products?page=999999','missing-page-number']]){const result=await page(path,name,404);assert.equal(result.meta.robots,'noindex,follow');assert.equal(result.meta.canonical,'')}
 await page('/products?q[]=invalid','invalid-query',422)
 report.checks.push('Unique public HTML metadata/content, preserved article metadata, normalized pagination/filter policy, private noindex, real 404/422, canonical immune to Host spoofing')
 const sitemap=async()=>{
   const indexResponse=await fetch(base+'/sitemap.xml'),indexText=await indexResponse.text(),index=xml(indexText)
   assert.equal(index.root,'sitemapindex');assert.equal(index.namespace,'http://www.sitemaps.org/schemas/sitemap/0.9')
   await writeFile(join(output,'sitemap.xml'),clean(indexText))
   const urls=[]
   for(const location of index.locations){assert.ok(location.startsWith(env.APP_URL+'/sitemap/'));const path=new URL(location).pathname;const response=await fetch(base+path);assert.equal(response.status,200);const text=await response.text(),part=xml(text);assert.equal(part.root,'urlset');assert.equal(part.namespace,index.namespace);assert.ok(part.locations.length<=50000);urls.push(...part.locations);await writeFile(join(output,path.slice(1).replaceAll('/','-')),clean(text))}
   return urls
 }
 let urls=await sitemap()
 assert.ok(urls.includes(env.APP_URL+'/products/'+data.product.slug));assert.ok(urls.includes(env.APP_URL+'/news/'+published.id));assert.ok(!urls.includes(env.APP_URL+'/news/'+draft.id));assert.ok(!urls.includes(env.APP_URL+'/news/'+future.id))
 assert.ok(urls.every(url=>!url.includes('#')&&!/\/(admin|account|cart|checkout|login|register|favorites|order|api)(?:\/|\?|$)/.test(new URL(url).pathname)))
 await admin.post('admin-category-save',{...category,id:cat.id,status:'hidden'})
 await page('/products/'+data.product.slug,'hidden-category-product',404);await page('/products?category='+category.slug,'hidden-category',404)
 urls=await sitemap();assert.ok(!urls.includes(env.APP_URL+'/products/'+data.product.slug));assert.ok(!urls.includes(env.APP_URL+'/products?category='+category.slug))
 await admin.post('admin-category-save',{...category,id:cat.id})
 await admin.post('admin-product-save',{...data.product,category:category.slug,status:'hidden'});await page('/products/'+data.product.slug,'hidden-product',404)
 urls=await sitemap();assert.ok(!urls.includes(env.APP_URL+'/products/'+data.product.slug))
 await admin.post('admin-product-save',{...data.product,category:category.slug,status:'active'})
 urls=await sitemap()
 const robots=await(await fetch(base+'/robots.txt')).text();assert.ok(robots.includes('Sitemap: '+env.APP_URL+'/sitemap.xml'));assert.ok(!robots.includes('Disallow: /account'));await writeFile(join(output,'robots.txt'),robots)
 const rules=robots.split('\n').map(line=>line.match(/^(Allow|Disallow): (.+)$/)).filter(Boolean)
 function allowed(path){const matched=rules.filter(([,type,pattern])=>new RegExp('^'+pattern.replace(/[.+?^{}()|[\]\\]/g,'\\$&').replaceAll('*','.*')).test(path)).sort((a,b)=>b[2].length-a[2].length||a[1].localeCompare(b[1]));return !matched.length||matched[0][1]==='Allow'}
 for(const path of ['/admin-assets/index.js','/assets/catalog.css','/uploads/site/picture.png','/api/store','/api/seo?route=%2F','/api/store/list/products?page=2','/api/store/item/articles/1','/account'])assert.ok(allowed(path),'Required rendering/noindex resource blocked: '+path)
 for(const path of ['/admin','/admin/products','/admin?q=test','/api/store/list/orders','/api/store/list/users','/uploads/avatars/private.png'])assert.ok(!allowed(path),'Private crawl surface allowed: '+path)
 const snapshot=await fetch(base+'/api/store');assert.equal(snapshot.headers.get('x-robots-tag'),'noindex');await snapshot.text()
 report.checks.push('XML sitemap index/chunks parse correctly; hidden product/category and draft/future article excluded; robots lets crawlers observe private noindex')
 browser=await chromium.launch({channel:'chrome',headless:true});report.browser=browser.version()
 const nojs=await browser.newContext({javaScriptEnabled:false})
 await nojs.route('https://fonts.googleapis.com/**',r=>r.abort());await nojs.route('https://fonts.gstatic.com/**',r=>r.abort())
 const nojsPage=await nojs.newPage()
 for(const [path,name]of rawPages){const response=await nojsPage.goto(base+path);assert.equal(response.status(),200);assert.ok((await nojsPage.locator('main').innerText()).trim().length>20);assert.equal(await nojsPage.locator('link[rel=canonical]').count(),1)}
 await nojsPage.goto(base+'/products/'+data.product.slug);assert.ok((await nojsPage.locator('main').innerText()).includes(data.product.name));await nojsPage.screenshot({path:join(output,'product-no-js.png'),fullPage:true});await nojs.close()
 const context=await browser.newContext({viewport:{width:1280,height:900}})
 await context.route('https://fonts.googleapis.com/**',r=>r.abort());await context.route('https://fonts.gstatic.com/**',r=>r.abort())
 const browserPage=await context.newPage();browserPage.setDefaultTimeout(15000);browserPage.on('pageerror',error=>report.pageErrors.push(error.message))
 await browserPage.goto(base+'/');await browserPage.locator('.home').waitFor();await browserPage.evaluate(()=>window.__seoStamp='keep')
 const link=browserPage.locator('.product-name').first(),href=await link.getAttribute('href');assert.ok(href.startsWith('/products/'));await link.click();await browserPage.waitForURL(base+href);await browserPage.locator('.product-detail').waitFor()
 await browserPage.waitForFunction(expected=>document.querySelector('link[rel=canonical]')?.href===expected,env.APP_URL+href)
 assert.equal(await browserPage.evaluate(()=>window.__seoStamp),'keep','Navigation must keep the document')
 await browserPage.reload();await browserPage.locator('.product-detail').waitFor();await browserPage.goBack();await browserPage.locator('.home').waitFor()
 await browserPage.goto(base+'/#/product/'+data.product.id);await browserPage.locator('.product-detail').waitFor();await browserPage.waitForFunction(expected=>document.querySelector('link[rel=canonical]')?.href===expected,env.APP_URL+'/products/'+data.product.slug)
 await browserPage.goto(base+'/services');await browserPage.getByRole('textbox',{name:'Tìm dịch vụ theo tên hoặc mô tả'}).fill('Sửa & nâng cấp');await browserPage.locator('form.service-search').getByRole('button',{name:'Tìm kiếm',exact:true}).click();await browserPage.waitForURL(url=>url.pathname==='/services'&&url.searchParams.get('q')==='Sửa & nâng cấp');await browserPage.waitForFunction(()=>document.querySelector('meta[name=robots]')?.getAttribute('content')==='noindex,follow');await browserPage.reload();await browserPage.getByText(prefix+'Sửa & nâng cấp',{exact:true}).waitFor()
 await browserPage.screenshot({path:join(output,'service-spa.png'),fullPage:true})
 report.checks.push('All public templates usable without JavaScript; native href/SPA metadata, history Back, refresh and legacy hash product paths work')
 await member.post('cart-add',{productId:data.product.id,quantity:3})
 const signed=await browser.newContext(),cookieSplit=member.cookie.indexOf('=')
 await signed.addCookies([{name:member.cookie.slice(0,cookieSplit),value:member.cookie.slice(cookieSplit+1),url:base}])
 await signed.route('https://fonts.googleapis.com/**',r=>r.abort());await signed.route('https://fonts.gstatic.com/**',r=>r.abort())
 const signedPage=await signed.newPage();signedPage.setDefaultTimeout(15000)
 await signedPage.goto(base+'/products/'+data.product.slug);await signedPage.getByRole('button',{name:'Tăng số lượng',exact:true}).click();await signedPage.getByRole('link',{name:'Mua ngay',exact:true}).click()
 await signedPage.locator('.checkout-items small').getByText('SL: 2',{exact:true}).waitFor();const checkoutURL=signedPage.url();assert.ok(!checkoutURL.includes('#'))
 await signedPage.reload();await signedPage.locator('.checkout-items small').getByText('SL: 2',{exact:true}).waitFor()
 const fresh=await signed.newPage();await fresh.goto(checkoutURL);await fresh.locator('.checkout-items small').getByText('SL: 2',{exact:true}).waitFor()
 await fresh.goto(base+'/account?tab=profile');await fresh.locator('form input[name="name"]').waitFor()
 assert.equal((await member.state()).carts[(await member.state()).session][0].quantity,3)
 await signed.close();report.checks.push('Clean Buy Now URL preserves selection after refresh/new tab and never merges old cart; direct account profile tab preserved; SSR authenticated HTML contains no private records')
 const devListener=createServer();devListener.listen(0,'127.0.0.1');await once(devListener,'listening');const devPort=devListener.address().port;await new Promise(r=>devListener.close(r))
 vite=spawn(process.execPath,[join(dirname(require.resolve('vite/package.json')),'bin/vite.js'),'--host','127.0.0.1','--port',String(devPort),'--strictPort'],{cwd:join(root,'frontend'),env:{...env,BACKEND_URL:base,PORT:String(devPort)},stdio:['ignore','ignore','ignore']})
 const devBase='http://127.0.0.1:'+devPort
 let devReady=false
 for(let i=0;i<80;i++){try{const r=await fetch(devBase+'/__techzone_dev');if(r.ok){devReady=true;break}}catch{}await new Promise(r=>setTimeout(r,100))}
 assert.ok(devReady,'Vite did not start')
 const dev=await(await fetch(devBase+'/about')).text();assert.ok(dev.includes('data-store-route='));assert.ok(dev.includes('/src/main.tsx'));assert.ok(dev.includes('/@vite/client'));assert.equal(metadata(dev).title,report.matrix.find(row=>row.name==='about').title)
 await browserPage.goto(devBase+'/about');await browserPage.locator('.content-intro').waitFor();assert.ok((await browserPage.title()).includes('Giới thiệu')||(await browserPage.title()).length>3)
 assert.equal((await fetch(devBase+'/missing-page')).status,404)
 assert.deepEqual(report.pageErrors,[])
 report.checks.push('Vite frontend origin returns PHP HTML/meta/status, boots real React/HMR and preserves real 404')
 console.log('[PASS] SEO HTTP, XML, privacy, no-JS, production SPA and Vite integration ('+report.matrix.length+' HTML cases)')
}finally{
 await writeFile(join(output,'report.json'),clean(JSON.stringify(report,null,2))+'\n')
 if(vite&&vite.exitCode===null&&vite.signalCode===null){vite.kill();await once(vite,'exit').catch(()=>{})}
 if(browser)await browser.close()
 if(server.exitCode===null&&server.signalCode===null){server.kill();await once(server,'exit').catch(()=>{})}fixture('cleanup')
}
