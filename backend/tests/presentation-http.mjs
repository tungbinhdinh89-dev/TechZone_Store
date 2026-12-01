import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { readFile, unlink } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const root=dirname(dirname(dirname(fileURLToPath(import.meta.url))))
const local=join(root,'.tools/php',process.platform==='win32'?'php.exe':'bin/php')
const php=process.env.PHP_BINARY || (existsSync(local)?local:'php')
const configured=Object.fromEntries((await readFile(join(root,'backend/.env'),'utf8')).split(/\r?\n/).filter(line=>/^[A-Z_]+=/.test(line)).map(line=>{const i=line.indexOf('=');return[line.slice(0,i),line.slice(i+1).replace(/^(['"])(.*)\1$/,'$2')]}))
const database=process.env.DB_TEST_DATABASE || configured.DB_TEST_DATABASE || `${configured.DB_DATABASE}_test`
assert.ok(database.endsWith('_test') && database!==(process.env.DB_DATABASE || configured.DB_DATABASE),'Separate _test DB required')
const token=randomBytes(8).toString('hex'), prefix=`it-${token}-`
const env={...process.env,DB_DATABASE:database,APP_ENV:'local',APP_SESSION_NAME:`MEMBER${token}`}
const fixture=(action,input)=>execFileSync(php,[join(root,'backend/tests/http-fixtures.php'),action,token],{env,encoding:'utf8',input})
const data=JSON.parse(fixture('setup'))
const listener=createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');const port=listener.address().port;await new Promise(r=>listener.close(r))
const base=`http://127.0.0.1:${port}`
const server=spawn(php,['-S',`127.0.0.1:${port}`,'-t',join(root,'backend/public'),join(root,'backend/router.php')],{env,stdio:['ignore','ignore','ignore']})
class Client{
  cookie='';csrf=''
  async request(path,body,expected=200,csrf=true){
    const headers={Cookie:this.cookie};if(csrf)headers['X-CSRF-Token']=this.csrf
    if(body!==undefined && !(body instanceof FormData))headers['Content-Type']='application/json'
    const response=await fetch(base+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body)})
    for(const cookie of response.headers.getSetCookie())if(cookie.startsWith(env.APP_SESSION_NAME+'='))this.cookie=cookie.split(';')[0]
    const payload=await response.json();assert.equal(response.status,expected,payload.message)
    if(payload.data?.csrfToken)this.csrf=payload.data.csrfToken
    return payload.data
  }
  state(){return this.request('/api/store')}
  post(action,body={},expected=200,csrf=true){return this.request('/api/store/'+action,body,expected,csrf)}
}

const backup=fixture('presentation-backup')
let uploadedPath
const admin=new Client(),member=new Client(),guest=new Client()
const password=randomBytes(16).toString('hex'),email=prefix+'member@example.invalid'
const save=(values,expected=200,client=admin,csrf=true)=>client.post('admin-presentation-save',values,expected,csrf)
try{
 for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
 for(const client of [admin,member,guest])await client.state()
 await admin.post('login',{email:data.email,password:data.password})
 await member.post('register',{name:'CMS member',email,password,passwordConfirmation:password});await member.post('login',{email,password})
 const before=(await guest.state()).presentation
 await save({'brand-name':'No permission'},401,guest);await save({'brand-name':'No permission'},403,member);await save({'brand-name':'No CSRF'},403,admin,false)
 for(const invalid of [{'unknown-key':'bad'},{'brand-name':'<script>bad</script>'},{'hero-cta-url':'javascript:alert(1)'},{'hero-cta-url':'//evil.invalid'},{'hero-cta-url':'https://evil.invalid'},{'hero-cta-url':'/%2f%2fevil'},{'brand-logo':'https://evil.invalid/image.png'},{'hero-image':'/uploads/../secret.png'},{'hero-image':'/uploads/site/not-existing.png'},{'setting-email':'invalid'},{'setting-phone':'bad phone'},{'hero-title':'x'.repeat(201)},{'home-intro':null}])await save(invalid,422)
 assert.deepEqual((await guest.state()).presentation,before)
 console.log('[PASS] Admin/CSRF/allowlist, text, CTA, email/phone and image-path validation preserve configuration on failure')
 const png=JSON.parse(fixture('avatar-images')).png
 const invalidUpload=new FormData();invalidUpload.append('image',new Blob(['not an image'],{type:'text/plain'}),'invalid.png')
 await admin.request('/api/store/admin-upload',invalidUpload,422)
 const form=new FormData();form.append('image',new Blob([Buffer.from(png,'base64')],{type:'image/png'}),prefix+'cms.png')
 const uploaded=await admin.request('/api/store/admin-upload',form)
 uploadedPath=uploaded.path
 const values={'brand-name':'Test & Brand','brand-logo':uploaded.path,'hero-image':uploaded.path,'about-image':uploaded.path,'home-intro':'Giới thiệu Home mới','hero-eyebrow':'Ưu đãi mới','hero-title':'Banner mới','hero-description':'Mô tả banner mới','hero-cta-label':'Liên hệ ngay','hero-cta-url':'/contact','about-title':'Giới thiệu mới','about-intro':'Câu chuyện công ty','setting-phone':'1800 123456','setting-email':'contact@example.invalid','setting-address':'Địa chỉ thử nghiệm','setting-hours':'09:00–18:00'}
 await save(values)
 const snapshot=(await new Client().state())
 for(const [key,value]of Object.entries(values))assert.equal(snapshot.presentation[key],value)
 assert.deepEqual(snapshot.shipping,data.shipping)
 assert.equal((await fetch(base+uploaded.path)).status,200)
 const html=await(await fetch(base+'/products')).text()
 assert.ok(html.includes('Test &amp; Brand'));assert.ok(html.includes(uploaded.path));assert.ok(html.includes('contact@example.invalid'));assert.ok(html.includes('Địa chỉ thử nghiệm'))
 execFileSync(php,[join(root,'backend/console.php'),'migrate'],{env,encoding:'utf8'})
 assert.equal((await guest.state()).presentation['brand-name'],values['brand-name'])
 console.log('[PASS] Public snapshot persists all 16 fields, PHP header/footer consume configuration, image HTTP 200, shipping/migration preserve existing values')
 const media=(await admin.request('/api/store/list/media?admin=1&q='+encodeURIComponent(prefix))).items.find(row=>row.image===uploaded.path)
 await admin.post('admin-content-delete',{group:'media',id:media.id},409)
 await admin.post('admin-content-save',{group:'company',record:{id:'',title:prefix+'about',body:'Company content',extra:'Company address',image:uploaded.path,status:'published'}})
 const page=(await admin.request('/api/store/list/company?admin=1&q='+encodeURIComponent(prefix))).items[0]
 await save({'brand-logo':'','hero-image':'','about-image':''})
 await admin.post('admin-content-delete',{group:'media',id:media.id},409)
 await admin.post('admin-content-delete',{group:'company',id:page.id})
 await admin.post('admin-content-delete',{group:'media',id:media.id})
 assert.equal((await fetch(base+uploaded.path)).status,200)
 await admin.post('admin-content-save',{group:'settings',record:{id:'hero-cta-url',title:'CTA',body:'javascript:alert(1)',extra:'',image:'',status:'published'}},422)
 await admin.post('admin-content-delete',{group:'settings',id:'brand-logo'},409)
 console.log('[PASS] In-use media cannot be removed; controlled unlink works, files remain safe; legacy CMS cannot bypass CTA validation/delete protected settings')
 fixture('presentation-fail-on')
 await save({'brand-name':'Partial write must roll back','hero-title':'force-failure-'+token},503)
 assert.equal((await guest.state()).presentation['brand-name'],values['brand-name'])
 assert.equal((await guest.state()).presentation['hero-title'],values['hero-title'])
 console.log('[PASS] Forced DB failure rolls back all fields atomically')
 const unchanged=(await guest.state()).presentation
 const promos={}
 for(const kind of ['gpu','monitor'])Object.assign(promos,{[`promo-${kind}-enabled`]:'1',[`promo-${kind}-title`]:`Ưu đãi ${kind}\nNội dung CMS`,[`promo-${kind}-description`]:`Chữ phụ ${kind}`,[`promo-${kind}-image`]:uploadedPath,[`promo-${kind}-image-alt`]:`Ảnh ${kind}`,[`promo-${kind}-cta-label`]:'Tư vấn ngay',[`promo-${kind}-cta-url`]:'/contact'})
 for(const kind of ['gpu','monitor']){
   const key=`promo-${kind}-`
   for(const invalid of [{[key+'enabled']:true},{[key+'enabled']:'2'},{[key+'enabled']:''},{[key+'title']:'x'.repeat(201)},{[key+'description']:'<script>bad</script>'},{[key+'image-alt']:'<img>'},{[key+'cta-url']:'javascript:alert(1)'},{[key+'cta-url']:'https://evil.invalid'},{[key+'image']:'/uploads/site/missing.png'}])await save({[key+'title']:'Must not persist',...invalid},422)
 }
 assert.deepEqual((await guest.state()).presentation,unchanged)
 await save(promos,401,guest);await save(promos,403,member);await save(promos,403,admin,false)
 await save(promos)
 const persisted=(await new Client().state()).presentation
 for(const [key,value]of Object.entries(promos))assert.equal(persisted[key],value)
 for(const [key,value]of Object.entries(unchanged))if(!key.startsWith('promo-'))assert.equal(persisted[key],value)
 const rows=JSON.parse(fixture('presentation-backup'))
 for(const [key,value]of Object.entries(promos))assert.equal(rows.find(row=>row.setting_key===key).setting_value,value)
 execFileSync(php,[join(root,'backend/console.php'),'migrate'],{env,encoding:'utf8'})
 assert.deepEqual((await guest.state()).presentation,persisted)
 await admin.post('admin-content-save',{group:'settings',record:{id:'promo-gpu-cta-url',title:'CTA',body:'javascript:alert(1)',extra:'',image:'',status:'published'}},422)
 await admin.post('admin-content-delete',{group:'settings',id:'promo-gpu-enabled'},409)
 await admin.post('admin-content-save',{group:'media',record:{id:'',title:prefix+'promotion',body:'Ảnh thư viện quảng bá',extra:'',image:uploadedPath,status:'published'}})
 const promotionMedia=(await admin.request('/api/store/list/media?admin=1&q='+encodeURIComponent(prefix))).items.find(row=>row.image===uploadedPath)
 if(process.env.PROMOTIONS_BROWSER_ROOT){
   const {default:verifyBrowser}=await import('./promotions-browser.mjs')
   await verifyBrowser({root,base,admin,data,png,token,libraryPath:uploadedPath})
   await save(promos)
 }
 await save({'promo-gpu-enabled':'0','promo-monitor-enabled':'0'})
 await admin.post('admin-content-delete',{group:'media',id:promotionMedia.id},409)
 await save({'promo-gpu-image':''})
 await admin.post('admin-content-delete',{group:'media',id:promotionMedia.id},409)
 await save({'promo-monitor-image':''})
 await admin.post('admin-content-delete',{group:'media',id:promotionMedia.id})
 assert.equal((await guest.state()).presentation['promo-monitor-image'],'')
 console.log('[PASS] 14 promotion fields persist in DB/public API; validation/auth/CSRF/legacy bypass blocked; migration preserves edits; shared image protected until both cards unlink')
}finally{
 fixture('presentation-restore',backup);server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')
 if(uploadedPath && /^\/uploads\/site\/[a-f0-9]{32}\.png$/.test(uploadedPath))await unlink(join(root,'backend/public',uploadedPath.slice(1))).catch(error=>{if(error.code!=='ENOENT')throw error})
}
