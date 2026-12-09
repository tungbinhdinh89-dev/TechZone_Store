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
 const context=await browser.newContext({isMobile:true,hasTouch:true}),page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(10000)
 await page.setViewportSize({width:320,height:844})
 await page.goto(base+'/products');await page.locator('.product-card').first().waitFor()
 await page.getByRole('button',{name:'Mở menu',exact:true}).click();await page.locator('#store-navigation').waitFor()
 assert.ok((await page.locator('#store-navigation').boundingBox()).width<=320)
 await page.getByRole('link',{name:'Tài khoản của tôi',exact:true}).waitFor()
 await page.keyboard.press('Escape');assert.equal(await page.getByRole('button',{name:'Mở menu',exact:true}).getAttribute('aria-expanded'),'false')
 const state=(await(await context.request.get(base+'/api/store')).json()).data
 const login=await context.request.post(base+'/api/store/login',{headers:{'X-CSRF-Token':state.csrfToken},data:{email:data.email,password:data.password}});assert.equal(login.status(),200)
 const signedIn=(await(await context.request.get(base+'/api/store')).json()).data
 await context.request.post(base+'/api/store/cart-add',{headers:{'X-CSRF-Token':signedIn.csrfToken},data:{productId:data.product.id,quantity:1}})
 for(const width of [320,390,768]) {
  await page.setViewportSize({width,height:844})
  for(const route of ['/','/products','/about','/services','/pricing','/contact','/faq','/policies','/news','/cart','/checkout','/account','/account?tab=profile','/favorites']) {
   await page.goto(base+route);await page.locator('.site-header').waitFor();await page.locator('#root main').waitFor();await page.waitForTimeout(150)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Overflow ${width} ${route}`)
   if(width<=640){const sizes=await page.locator('main input:not([type=checkbox]):not([type=file]),main textarea,main select').evaluateAll(items=>items.filter(item=>item.getBoundingClientRect().width>0).map(item=>parseFloat(getComputedStyle(item).fontSize)));assert.ok(sizes.every(size=>size>=16),`Small form inputs ${width} ${route}`)}
  }
  await page.goto(base+'/products');await page.locator('.product-card').first().waitFor()
  if(width<=640){
   const header=await page.locator('.site-header').boundingBox();assert.ok(header.height<=200,'Header too tall')
   await page.getByRole('button',{name:'Bộ lọc',exact:true}).click();await page.getByRole('dialog',{name:'Bộ lọc sản phẩm',exact:true}).waitFor()
   assert.equal(await page.evaluate(()=>document.body.style.overflow),'hidden')
   await page.getByRole('button',{name:'Đặt lại',exact:true}).click()
   await page.locator('.filter-apply').click();assert.equal(await page.getByRole('dialog',{name:'Bộ lọc sản phẩm',exact:true}).count(),0)
   assert.notEqual(await page.evaluate(()=>document.body.style.overflow),'hidden')
   await page.screenshot({path:join(root,'backend/.cache/mobile-products-'+width+'.png'),fullPage:true})
  }
  await page.goto(base+'/product/'+data.product.id);await page.locator('.product-detail').waitFor()
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Detail overflow '+width)
  if(width<=640){const add=await page.getByRole('button',{name:'Thêm vào giỏ hàng',exact:true}).boundingBox(),buy=await page.getByRole('link',{name:'Mua ngay',exact:false}).boundingBox();assert.ok(add.height>=44&&buy.height>=44)}
  await page.screenshot({path:join(root,'backend/.cache/mobile-detail-'+width+'.png'),fullPage:true})
  for(const section of ['dashboard','products','categories','orders','carts','users','articles','comments','contacts','faqs','presentation','company','services','pricing','media','settings']) {
   await page.goto(base+'/api/admin/'+section);await page.locator('.ta-portal').waitFor();await page.waitForTimeout(100)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Portal overflow ${width} ${section}`)
  }
  console.log('[PASS] '+width+'px: 14 storefront + product detail + 16 admin pages; no overflow; mobile menu, filter drawer, touch purchase buttons and 16px form controls')
 }
 await page.setViewportSize({width:1280,height:900})
 for(const route of ['/products','/product/'+data.product.id,'/account?tab=profile','/api/admin/presentation']){await page.goto(base+route);await page.locator(route.startsWith('/api/admin')?'.ta-portal':'.site-header').waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))}
 assert.deepEqual(errors,[])
 console.log('[PASS] Desktop regression smoke; no browser runtime errors')
} finally {if(browser)await browser.close();server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')}
