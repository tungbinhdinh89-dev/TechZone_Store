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
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message))
 for(const width of [360,768,1280]) {
  await page.setViewportSize({width,height:900})
  await page.goto(base+'/products');await page.locator('.product-card').first().waitFor()
  await page.locator('.pagination-controls').waitFor()
  assert.ok(await page.locator('.pagination-controls li').count()<=9)
  assert.ok(await page.locator('.pagination-controls').getByText('…',{exact:true}).count()>0)
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await page.locator('.product-card').last().scrollIntoViewIfNeeded();await page.waitForTimeout(300)
  const cards=await page.locator('.product-card').evaluateAll(cards=>cards.map(card=>{
   const frame=card.querySelector('.product-visual').getBoundingClientRect(),img=card.querySelector('.product-visual img'),bounds=img?.getBoundingClientRect()
   return {height:frame.height,contained:!bounds||(bounds.bottom<=frame.bottom+1&&bounds.top>=frame.top-1),fit:img?getComputedStyle(img).objectFit:'contain',icon:card.querySelector('.add-cart svg').getBoundingClientRect().width}
  }))
  assert.equal(new Set(cards.map(c=>c.height)).size,1);assert.ok(cards.every(c=>c.contained&&c.fit==='contain'&&c.icon>=24))
  await page.getByRole('link',{name:'Trang 2',exact:true}).click()
  await page.waitForURL(/page=2/);await page.getByRole('status').filter({hasText:/Trang 2\//}).waitFor()
  await page.reload();await page.getByRole('status').filter({hasText:/Trang 2\//}).waitFor()
  const lastPage=Number((await page.locator('.pagination-summary').textContent()).split('/').pop())
  await page.goto(base+'/products?page='+Math.ceil(lastPage/2));await page.locator('.pagination-controls').waitFor()
  const positions=await page.locator('.pagination-controls li').evaluateAll(items=>items.map(item=>Math.round(item.getBoundingClientRect().top)))
  assert.equal(new Set(positions).size,1,'Pagination must fit on one row')
  await page.screenshot({path:join(root,'backend/.cache/products-'+width+'.png'),fullPage:true})
  console.log('[PASS] '+width+'px: fixed contained product images, 24px action icons, compact pagination, page 2 and reload')
 }
 const state=(await(await context.request.get(base+'/api/store')).json()).data
 await context.request.post(base+'/api/store/login',{headers:{'X-CSRF-Token':state.csrfToken},data:{email:data.email,password:data.password}})
 await page.goto(base+'/api/admin/products');await page.locator('.pagination-controls').waitFor()
 await page.getByRole('link',{name:'Trang 2',exact:true}).click();await page.waitForURL(/page=2/)
 await page.reload();await page.getByRole('status').filter({hasText:/Trang 2\//}).waitFor()
 assert.ok(!page.url().includes('#'))
 console.log('[PASS] Admin pagination preserves clean URL and refresh')
 assert.deepEqual(errors,[])
} finally {if(browser)await browser.close();server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')}
