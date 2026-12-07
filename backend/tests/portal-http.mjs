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



const guest=new Client(),admin=new Client()
try{
 for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
 await guest.state();await admin.state()
 assert.equal((await fetch(base+'/api/admin')).status,401)
 await admin.post('login',{email:data.email,password:data.password})
 const response=await fetch(base+'/api/admin/products',{headers:{Cookie:admin.cookie}}),html=await response.text()
 assert.equal(response.status,200);assert.equal(response.headers.get('Cache-Control'),'no-store');assert.match(html,/<html lang="vi">/);assert.match(html,/<div id="root">/)
 const assets=[...html.matchAll(/(?:src|href)="([^"]+)"/g)].map(m=>m[1]).filter(p=>p.startsWith('/admin-assets/'));assert.ok(assets.some(p=>p.endsWith('.js'))&&assets.some(p=>p.endsWith('.css')))
 for(const asset of assets)assert.equal((await fetch(base+asset)).status,200)
 assert.equal((await fetch(base+'/api/admin/not-real',{headers:{Cookie:admin.cookie}})).status,404)
 assert.equal((await fetch(base+'/admin-assets/%2eenv')).status,404)
 await admin.post('admin-shipping',{},403,false)
 await admin.post('admin-upload',{},422)
 console.log('[PASS] PHP Admin gate/deep link, no-store HTML, built JS/CSS, missing assets, CSRF and malformed upload')
 const badListener=createServer();badListener.listen(0,'127.0.0.1');await once(badListener,'listening');const badPort=badListener.address().port;await new Promise(r=>badListener.close(r))
 const bad=spawn(php,['-S','127.0.0.1:'+badPort,'-t',join(root,'backend/public'),join(root,'backend/router.php')],{env:{...env,DB_PORT:'1'},stdio:['ignore','ignore','ignore']})
 try{
  for(let i=0;i<50;i++){try{await fetch('http://127.0.0.1:'+badPort+'/not-a-route');break}catch{await new Promise(r=>setTimeout(r,100))}}
  for(const path of ['/api/store','/api/admin']){const result=await fetch('http://127.0.0.1:'+badPort+path),body=await result.text();assert.equal(result.status,503);assert.ok(!body.includes('PDO')&&!body.includes('SQLSTATE'));if(configured.DB_PASSWORD)assert.ok(!body.includes(configured.DB_PASSWORD))}
  console.log('[PASS] Actual DB connection failure returns safe 503 for PHP portal and JSON API without credentials/SQL')
 }finally{bad.kill();await once(bad,'exit').catch(()=>{})}
}finally{server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')}
