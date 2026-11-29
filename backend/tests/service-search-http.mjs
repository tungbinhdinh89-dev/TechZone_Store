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

const admin=new Client(),guest=new Client()
const search=(q,page=1,perPage=6,resource='services',extra='')=>guest.request('/api/store/list/'+resource+'?'+new URLSearchParams({q,page,perPage})+extra)
const content=(title,body,status='published')=>({id:'',title,body,extra:'10000',image:'',status,createdAt:''})
try{
 for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
 await admin.state();await guest.state();await admin.post('login',{email:data.email,password:data.password})
 for(let i=0;i<8;i++)await admin.post('admin-content-save',{group:'services',record:content(prefix+'Dịch vụ '+i,i===0?'Vệ sinh máy tính '+prefix+'description-only':'Service description '+i)})
 await admin.post('admin-content-save',{group:'services',record:content(prefix+'Hidden','Secret '+prefix,'hidden')})
 const first=await search(prefix,1),second=await search(prefix,2)
 assert.equal(first.pagination.total,8);assert.equal(first.items.length,6);assert.equal(second.items.length,2)
 assert.ok(!first.items.some(a=>second.items.some(b=>a.id===b.id)))
 const target=second.items[0]
 const byTitle=await search(target.title);assert.equal(byTitle.pagination.total,1);assert.equal(byTitle.items[0].id,target.id)
 const byDescription=await search(prefix+'description-only');assert.equal(byDescription.pagination.total,1)
 assert.equal((await search('  '+prefix+'description-only  ')).pagination.total,1)
 assert.equal((await search(prefix,1,6,'pricing')).pagination.total,8)
 console.log('[PASS] Name/description search, trimming and SQL pagination find records beyond the first page; pricing uses the same resource')
 assert.equal((await search(prefix+'Hidden')).pagination.total,0)
 assert.equal((await search(prefix,1,6,'services','&status=hidden')).pagination.total,0)
 assert.ok(first.items.every(item=>item.status==='published'))
 await guest.request('/api/store/list/services?admin=1',undefined,401)
 console.log('[PASS] Public endpoint never exposes hidden services, including direct status/admin query attempts')
 for(const literal of ['%','_',"'",'Vệ sinh máy']){
   const unique=prefix+'literal'+literal
   await admin.post('admin-content-save',{group:'services',record:content(unique,'Literal search fixture')})
   const found=await search(unique)
   assert.equal(found.pagination.total,1);assert.equal(found.items[0].title,unique)
 }
 assert.equal((await search(prefix+"' OR 1=1 --")).pagination.total,0)
 assert.equal((await search(prefix+'<script>alert(1)</script>')).pagination.total,0)
 await guest.request('/api/store/list/services?q='+encodeURIComponent('a'.repeat(101)),undefined,422)
 await guest.request('/api/store/list/services?q[]=bad',undefined,422)
 await guest.request('/api/store/list/services?page=0',undefined,422)
 await guest.request('/api/store/list/services?perPage=101',undefined,422)
 console.log('[PASS] Vietnamese, percent, underscore and quotes match literally; injection/overlong/invalid pagination inputs are safe')
 assert.equal((await search(prefix+'missing')).pagination.total,0)
 const all=await search('',1,100);assert.ok(all.pagination.total>=8);assert.ok(all.items.every(item=>item.status==='published'))
 console.log('[PASS] Empty results and cleared-query listings preserve valid pagination and published-only scope')
}finally{server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')}
