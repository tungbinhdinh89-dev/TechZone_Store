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
const {chromium}=createRequire(join(process.env.CMS_BROWSER_ROOT||join(root,'.tools/portal-browser'),'package.json'))('playwright')
const local=join(root,'.tools/php',process.platform==='win32'?'php.exe':'bin/php')
const php=process.env.PHP_BINARY || (existsSync(local)?local:'php')
const configured=Object.fromEntries((await readFile(process.env.CMS_TEST_ENV||join(root,'backend/.env'),'utf8')).split(/\r?\n/).filter(line=>/^[A-Z_]+=/.test(line)).map(line=>{const i=line.indexOf('=');return[line.slice(0,i),line.slice(i+1).trim().replace(/^(['"])(.*)\1$/,'$2')]}))
const database=process.env.DB_TEST_DATABASE || configured.DB_TEST_DATABASE || `${configured.DB_DATABASE}_test`
assert.ok(database.endsWith('_test') && database!==(process.env.DB_DATABASE || configured.DB_DATABASE),'Separate _test DB required')
const token=randomBytes(8).toString('hex'), prefix=`it-${token}-`
const env={...configured,...process.env,DB_DATABASE:database,APP_ENV:'local',APP_SESSION_NAME:`MEMBER${token}`}
const fixture=(action,input)=>execFileSync(php,[join(root,'backend/tests/http-fixtures.php'),action,token],{env,encoding:'utf8',input})
const data=JSON.parse(fixture('setup'))
await cp(join(root,'frontend/public'),join(root,'backend/public/assets'),{recursive:true})
const listener=createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');const port=listener.address().port;await new Promise(r=>listener.close(r))
const base=`http://127.0.0.1:${port}`
const server=spawn(php,['-S',`127.0.0.1:${port}`,'-t',join(root,'backend/public'),join(root,'backend/router.php')],{env,stdio:['ignore','ignore','ignore']})
class Client{
  cookie='';csrf='';lastCode=''
  async request(path,body,expected=200,csrf=true){
    const headers={Cookie:this.cookie};if(csrf)headers['X-CSRF-Token']=this.csrf
    if(body!==undefined)headers['Content-Type']='application/json'
    const response=await fetch(base+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body)})
    for(const cookie of response.headers.getSetCookie())if(cookie.startsWith(env.APP_SESSION_NAME+'='))this.cookie=cookie.split(';')[0]
    const payload=await response.json();this.lastCode=payload.code;assert.equal(response.status,expected,payload.message)
    if(payload.data?.csrfToken)this.csrf=payload.data.csrfToken
    return payload.data
  }
  state(){return this.request('/api/store')}
  post(action,body={},expected=200,csrf=true){if(action==='checkout'||action==='checkout-buy-now')body={idempotencyKey:randomBytes(24).toString('hex'),...body};return this.request('/api/store/'+action,body,expected,csrf)}
}

const output=process.env.EDITORIAL_TEST_OUTPUT || join(root,'frontend/tests/evidence/editorial-97');await mkdir(output,{recursive:true})
const report={date:'2026-12-01',sourceCommit:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),checks:[],pageErrors:[]}
const backup=fixture('presentation-backup'),original=JSON.parse(backup)
const admin=new Client(),member=new Client(),guest=new Client()
const save=(values,expected=200,client=admin,csrf=true)=>client.post('admin-presentation-save',values,expected,csrf)
const values={
 'build-banner-enabled':'1','build-banner-eyebrow':'Dành cho bạn','build-banner-title':'Cấu hình & hiệu năng theo nhu cầu','build-banner-description':'Tư vấn máy tính phù hợp ngân sách.','build-banner-cta-label':'Nhận tư vấn','build-banner-cta-url':'/services',
 ...Object.fromEntries([1,2,3].flatMap(slot=>[[`about-value-${slot}-enabled`,'1'],[`about-value-${slot}-title`,`Giá trị ${slot} & cam kết`],[`about-value-${slot}-description`,`Nội dung doanh nghiệp ${slot}, có thể chỉnh từ CMS.`]])),
}
let browser
try{
 for(let i=0;i<50;i++){try{const r=await fetch(base+'/api/health');await r.text();break}catch{await new Promise(r=>setTimeout(r,100))}}
 for(const client of [admin,member,guest])await client.state();await admin.post('login',{email:data.email,password:data.password})
 await member.post('register',{name:'CMS member',email:prefix+'member@example.invalid',password:data.password,passwordConfirmation:data.password});await member.post('login',{email:prefix+'member@example.invalid',password:data.password})
 const defaults=(await guest.state()).presentation;assert.equal(defaults['build-banner-title'],'Một chiếc PC. Vô vàn khả năng.');assert.equal(defaults['about-value-1-title'],'Chính hãng & minh bạch')
 await save(values,401,guest);await save(values,403,member);await save(values,403,admin,false)
 const pristine=fixture('presentation-backup')
 for(const invalid of [{'build-banner-enabled':true},{'about-value-2-enabled':'2'},{'build-banner-title':'x'.repeat(201)},{'about-value-1-description':'x'.repeat(1001)},{'build-banner-description':'<script>alert(1)</script>'},{'build-banner-cta-url':'https://evil.invalid'},{'build-banner-cta-url':'//evil.invalid'},{'about-value-4-title':'Not allowed'}])await save({...values,...invalid},422)
 assert.equal(fixture('presentation-backup'),pristine)
 await admin.post('admin-content-save',{group:'settings',record:{id:'build-banner-title',title:'Bypass',body:'<script>bad</script>',extra:'',image:'',status:'published'}},422)
 await admin.post('admin-content-delete',{group:'settings',id:'about-value-1-title'},409)
 report.checks.push('PASS: Guest/Member/CSRF denied; type/limits/HTML/external CTA rejected atomically; legacy settings cannot bypass protected keys')
 fixture('presentation-fail-on');try{await save({...values,'hero-title':'force-failure-'+token},503)}finally{fixture('presentation-fail-off')}
 assert.equal(fixture('presentation-backup'),pristine)
 await save(values);for(const[key,value]of Object.entries(values))assert.equal((await guest.state()).presentation[key],value)
 const persisted=fixture('presentation-backup');fixture('editorial-migration-replay');assert.equal(fixture('presentation-backup'),persisted)
 report.checks.push('PASS: 15 fields persist in DB/public snapshot; forced DB error rolls back; replaying migration SQL preserves edited values')
 for(const [path,name]of [['/','home'],['/about','about']]){
   const response=await fetch(base+path),html=await response.text();assert.equal(response.status,200)
   assert.ok(html.includes(path==='/'?'Cấu hình &amp; hiệu năng theo nhu cầu':'Giá trị 1 &amp; cam kết'))
   await writeFile(join(output,name+'.html'),html.replaceAll(token,'0000000000000000'))
 }
 browser=await chromium.launch({channel:'chrome',headless:true});report.browser=browser.version()
 const context=await browser.newContext({viewport:{width:1440,height:1000}}),split=admin.cookie.indexOf('=')
 await context.addCookies([{name:admin.cookie.slice(0,split),value:admin.cookie.slice(split+1),url:base}])
 const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',error=>report.pageErrors.push(error.message))
 const field=key=>key.endsWith('-enabled')?page.getByRole('combobox',{name:key.startsWith('build-banner-')?'Hiển thị banner tư vấn':`Hiển thị giá trị ${key.split('-')[2]}`,exact:true}):page.locator(`[name="${key}"]`)
 await save(Object.fromEntries(original.map(row=>[row.setting_key,row.setting_value])))
 await page.goto(base+'/');await page.locator('.build-banner').getByText('Một chiếc PC. Vô vàn khả năng.',{exact:true}).waitFor();await page.locator('.build-banner').screenshot({path:join(output,'banner-before.png')})
 await page.goto(base+'/api/admin/presentation');await page.getByRole('tab',{name:'Trang chủ & banner',exact:true}).click();await page.locator('[name=build-banner-title]').waitFor()
 for(const[key,value]of Object.entries(values)){await page.getByRole('tab',{name:key.startsWith('about-')?'Giới thiệu & giá trị':'Trang chủ & banner',exact:true}).click();if(key.endsWith('-enabled'))await field(key).selectOption(value);else await field(key).fill(value)}
 const response=page.waitForResponse(r=>r.url().endsWith('/admin-presentation-save')&&r.request().method()==='POST')
 await page.getByRole('button',{name:'Lưu thay đổi',exact:true}).click();assert.equal((await response).status(),200)
 await page.locator('.notification-success').waitFor()
 await page.reload();await page.getByRole('tablist').waitFor();for(const[key,value]of Object.entries(values)){await page.getByRole('tab',{name:key.startsWith('about-')?'Giới thiệu & giá trị':'Trang chủ & banner',exact:true}).click();assert.equal(await field(key).inputValue(),value)}
 await page.getByRole('tab',{name:'Trang chủ & banner',exact:true}).click()
 await page.locator('[name=build-banner-title]').scrollIntoViewIfNeeded();await page.screenshot({path:join(output,'cms-form.png')})
 // Cancel must preserve DB state and restore displayed values.
 await page.locator('[name=build-banner-title]').fill('Unsaved draft');await page.getByRole('button',{name:'Hủy thay đổi',exact:true}).click();assert.equal(await page.locator('[name=build-banner-title]').inputValue(),values['build-banner-title'])
 await page.goto(base+'/');await page.locator('.build-banner').getByText(values['build-banner-title'],{exact:true}).waitFor();assert.equal(await page.locator('.build-banner a').getAttribute('href'),'/services');await page.locator('.build-banner').screenshot({path:join(output,'banner-after.png')})
 await page.locator('.build-banner a').click();await page.getByRole('heading',{name:'Chăm máy tận tâm. An tâm sử dụng',exact:false}).waitFor()
 await page.goto(base+'/about');await page.locator('.values-grid .value-card').first().waitFor();assert.equal(await page.locator('.values-grid .value-card').count(),3);await page.locator('.values-grid').screenshot({path:join(output,'about-after.png')})
 await page.setViewportSize({width:360,height:900})
 for(const path of ['/','/about']){await page.goto(base+path);await page.locator(path==='/'?'.build-banner':'.values-grid').waitFor();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Mobile overflow '+path)}
 await page.screenshot({path:join(output,'about-mobile.png'),fullPage:true})
 report.checks.push('PASS: Admin edits/saves/reloads all fields, cancel restores; SPA href works; Home/About show edited values at desktop/mobile without overflow or page errors')
 await save({'build-banner-cta-label':''});await page.goto(base+'/');await page.locator('.build-banner').waitFor();assert.equal(await page.locator('.build-banner a').count(),0)
 await save({'about-value-2-enabled':'0'});await page.goto(base+'/about');await page.locator('.values-grid').waitFor();assert.equal(await page.locator('.value-card').count(),2);assert.ok(!(await(await fetch(base+'/about')).text()).includes('Giá trị 2 &amp; cam kết'))
 await save({'build-banner-enabled':'0','about-value-1-enabled':'0','about-value-3-enabled':'0'});await page.goto(base+'/');await page.locator('.home').waitFor();assert.equal(await page.locator('.build-banner').count(),0);await page.goto(base+'/about');await page.locator('.about-layout').waitFor();assert.equal(await page.locator('.values-grid').count(),0)
 // Simulate an environment without the new configuration: no hardcoded fallback.
 fixture('presentation-restore',JSON.stringify(original.filter(row=>!Object.hasOwn(values,row.setting_key))))
 const missing=(await guest.state()).presentation;assert.equal(missing['build-banner-enabled'],'0');assert.equal(missing['about-value-1-title'],'')
 await page.goto(base+'/');await page.locator('.home').waitFor();assert.equal(await page.locator('.build-banner').count(),0)
 report.checks.push('PASS: Empty CTA hidden; independent/all cards hide in PHP and React; missing configuration does not restore hardcoded content')
 const nojs=await browser.newContext({javaScriptEnabled:false}),raw=await nojs.newPage();await save(values)
 await raw.goto(base+'/');assert.ok((await raw.locator('.build-banner').innerText()).includes(values['build-banner-title']));await raw.goto(base+'/about');assert.equal(await raw.locator('.value-card').count(),3);await nojs.close()
 assert.deepEqual(report.pageErrors,[]);report.checks.push('PASS: Raw PHP HTML and Chrome with JavaScript disabled use the same CMS content')
 console.log('[PASS] Editorial CMS: '+report.checks.length+' groups; auth/validation/atomic save/migration/UI/no-JS/mobile')
}finally{
 await writeFile(join(output,'report.json'),JSON.stringify(report,null,2)+'\n')
 if(browser)await browser.close()
 fixture('presentation-fail-off');fixture('presentation-restore',backup)
 if(server.exitCode===null&&server.signalCode===null){server.kill();await once(server,'exit').catch(()=>{})}
 fixture('cleanup')
}
