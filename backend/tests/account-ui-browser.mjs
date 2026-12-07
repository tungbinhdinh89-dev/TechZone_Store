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
 const context=await browser.newContext()
 const state=(await(await context.request.get(base+'/api/store')).json()).data
 const login=await context.request.post(base+'/api/store/login',{headers:{'X-CSRF-Token':state.csrfToken},data:{email:data.email,password:data.password}})
 assert.equal(login.status(),200)
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message))
 for(const width of [360,768,1280]) {
  await page.setViewportSize({width,height:900})
  for(const route of ['/','/products','/about','/services','/pricing','/contact','/faq','/policies','/news','/cart','/checkout','/account','/account?tab=profile','/favorites']) {
   await page.goto(base+route);await page.locator('.site-header').waitFor();await page.waitForTimeout(150)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Overflow ${width} ${route}`)
  }
  await page.goto(base+'/account');await page.getByText('Chưa có đơn hàng phù hợp',{exact:true}).waitFor();assert.equal(await page.locator('.pagination').count(),0)
  await page.goto(base+'/account?tab=profile');await page.locator('.avatar-trigger').waitFor()
  const avatar=await page.locator('.avatar-form').boundingBox(),details=await page.locator('.profile-details').boundingBox();assert.ok(avatar.y<details.y)
  await page.getByRole('button',{name:'Tùy chọn ảnh đại diện'}).click()
  await page.getByRole('button',{name:'Thay đổi ảnh đại diện'}).waitFor()
  assert.equal(await page.getByRole('button',{name:'Xóa ảnh đại diện'}).isDisabled(),true)
  await page.keyboard.press('Escape');assert.equal(await page.locator('.avatar-options').count(),0)
  await page.locator('.profile-details button[type=submit]').click();await page.locator('.notification').waitFor()
  const toast=await page.locator('.notification-region').boundingBox();assert.ok(toast.y<40 && toast.x>0)
  await page.getByRole('button',{name:'Đóng thông báo'}).click();await page.locator('.notification').waitFor({state:'hidden'})
  await page.screenshot({path:join(root,'backend/.cache/account-'+width+'.png'),fullPage:true})
  for(const section of ['dashboard','products','categories','orders','carts','users','articles','comments','contacts','faqs','presentation','company','services','pricing','media','settings']) {
   await page.goto(base+'/api/admin/'+section);await page.locator('.ta-portal').waitFor();await page.waitForTimeout(100)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`Admin overflow ${width} ${section}`)
  }
  console.log('[PASS] '+width+'px: 14 storefront and 16 admin routes without horizontal overflow; profile avatar menu, save notification and dismissal')
 }
 assert.deepEqual(errors,[])
} finally {if(browser)await browser.close();server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')}
