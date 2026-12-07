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


const backup=fixture('presentation-backup')
let browser
try {
 for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
 browser=await chromium.launch({channel:'chrome',headless:true})
 const context=await browser.newContext(),page=await context.newPage(),errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 let state=(await(await context.request.get(base+'/api/store')).json()).data
 const email='it-'+token+'-ui-member@example.invalid'
 await context.request.post(base+'/api/store/register',{headers:{'X-CSRF-Token':state.csrfToken},data:{name:'UI member',email,password:'MemberTest!2026',passwordConfirmation:'MemberTest!2026'}})
 await context.request.post(base+'/api/store/login',{headers:{'X-CSRF-Token':state.csrfToken},data:{email:data.email,password:data.password}})
 for(const width of [360,768,1280]) {
  await page.setViewportSize({width,height:900})
  await page.goto(base+'/api/admin/users?q='+encodeURIComponent(email));await page.locator('.member-actions').waitFor()
  const color=await page.locator('.ta-badge-secondary > span').evaluate(el=>getComputedStyle(el).color)
  assert.notEqual(color,'rgb(255, 255, 255)')
  await page.getByRole('button',{name:'Sửa '+email,exact:true}).click();await page.getByRole('dialog').waitFor();await page.getByRole('button',{name:'Đóng hộp thoại'}).click()
  await page.getByRole('button',{name:'Đặt lại mật khẩu '+email,exact:true}).click();await page.getByRole('dialog').waitFor();await page.getByRole('button',{name:'Đóng hộp thoại'}).click()
  await page.screenshot({path:join(root,'backend/.cache/admin-members-'+width+'.png'),fullPage:true})
  await page.goto(base+'/api/admin/users?q='+encodeURIComponent(data.email));await page.locator('.member-protected').waitFor();assert.equal(await page.locator('.member-actions').count(),0)
  await page.goto(base+'/api/admin/presentation');await page.getByRole('tablist').waitFor()
  assert.equal(await page.getByRole('tab').count(),4)
  assert.equal(await page.getByRole('tabpanel').count(),1)
  const name=page.getByRole('textbox',{name:'Tên thương hiệu',exact:true})
  const original=await name.inputValue();await name.fill('Temporary UI name')
  await page.getByRole('tab',{name:'Trang chủ & banner',exact:true}).click();assert.equal(await page.getByRole('tabpanel').count(),1)
  await page.getByRole('tab',{name:'Thương hiệu & liên hệ',exact:true}).click();assert.equal(await name.inputValue(),'Temporary UI name')
  await page.getByRole('button',{name:'Hủy thay đổi',exact:true}).click();assert.equal(await name.inputValue(),original)
  await page.getByRole('button',{name:'Chọn từ thư viện',exact:true}).first().click();await page.getByRole('dialog').waitFor();await page.getByRole('button',{name:'Đóng hộp thoại'}).click()
  for(const tab of ['Thương hiệu & liên hệ','Trang chủ & banner','Thẻ quảng bá','Giới thiệu & giá trị']) {
   await page.getByRole('tab',{name:tab,exact:true}).click()
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Overflow '+width+' '+tab)
  }
  await page.getByRole('tab',{name:'Thương hiệu & liên hệ',exact:true}).click()
  await page.screenshot({path:join(root,'backend/.cache/admin-presentation-'+width+'.png'),fullPage:true})
  console.log('[PASS] '+width+'px: colored member actions, icon dialogs, protected admins, compact presentation tabs, unsaved values/cancel/media and no overflow')
 }
 await page.getByRole('textbox',{name:'Tên thương hiệu',exact:true}).fill('Test presentation '+token)
 await page.getByRole('button',{name:'Lưu thay đổi',exact:true}).click();await page.locator('.notification-success').waitFor()
 await page.reload();await page.getByRole('textbox',{name:'Tên thương hiệu',exact:true}).waitFor();assert.equal(await page.getByRole('textbox',{name:'Tên thương hiệu',exact:true}).inputValue(),'Test presentation '+token)
 await page.goto(base+'/');await page.locator('.footer-bottom').waitFor();assert.ok((await page.locator('.footer-bottom').innerText()).includes('Copyright by Nguyễn Thanh Tùng'))
 assert.deepEqual(errors,[])
 console.log('[PASS] Presentation saves/reloads and public footer copyright; no browser runtime errors')
} finally {
 if(browser)await browser.close()
 execFileSync(php,[join(root,'backend/tests/http-fixtures.php'),'presentation-restore',token],{env,input:backup,encoding:'utf8'})
 server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')
}
