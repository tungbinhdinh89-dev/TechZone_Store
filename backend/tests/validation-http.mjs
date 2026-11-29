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


const admin=new Client(),guest=new Client(),member=new Client()
const record={id:'',title:prefix+'content',body:'Valid body',extra:'',image:'',status:'published'}
try{
 for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
 await admin.state();await guest.state();await member.state()
 await admin.post('login',{email:data.email,password:data.password})
 const person={name:'Test member',email:prefix+'member@example.invalid',password:data.password,passwordConfirmation:data.password}
 const registered=await member.post('register',person);await member.post('login',{email:person.email,password:person.password})
 await member.post('profile',{name:'Updated member',phone:'0901234567',address:'123 Test Street'})
 const before=fixture('validation-digest')
 const invalid=[
  [guest,'register',{...person,email:prefix+'bad@example.invalid',password:'a\0bbbbbb',passwordConfirmation:'a\0bbbbbb'}],
  [guest,'contact',{name:true,email:person.email,body:'Valid contact body'}],
  [guest,'newsletter',{email:[]}],
  [member,'profile',{name:'Test member',phone:'bad',address:'Valid address'}],
  [member,'password-change',{currentPassword:person.password,password:'😀'.repeat(19),passwordConfirmation:'😀'.repeat(19)}],
  [guest,'cart-add',{productId:data.product.id,quantity:true}],
  [guest,'cart-quantity',{productId:data.product.id,quantity:-1}],
  [guest,'favorite',{productId:[]}],
  [member,'checkout',{name:'Test member',phone:'bad',address:'123 Test Street',note:'',coupon:''}],
  [member,'comment',{articleId:[],body:'Valid comment'}],
  [admin,'admin-user-save',{id:data.adminId,name:'Test',email:person.email,phone:'bad',address:''}],
  [admin,'admin-password-reset',{id:registered.result,password:'short',passwordConfirmation:'short'}],
  [admin,'admin-product-save',{...data.product,stock:true}],
  [admin,'admin-product-save',{...data.product,specs:['😀'.repeat(301)]}],
  [admin,'admin-category-save',{name:'Test',slug:'valid-slug',status:'active',sort_order:true}],
  [admin,'admin-shipping',{fee:'1e3',freeFrom:0}],
  [admin,'admin-order-status',{id:'1',status:'invalid'}],
  [admin,'admin-cart-status',{id:'1',version:0,status:'invalid'}],
  [admin,'admin-presentation-save',{'hero-cta-url':'https://evil.invalid'}],
  ...['articles','comments','contacts','faqs','company','services','pricing','settings','media'].map(group=>[admin,'admin-content-save',{group,record:{...record,id:['comments','contacts'].includes(group)?'1':'',status:'invalid'}}]),
  [admin,'admin-content-save',{group:'services',record:{...record,body:'😀'.repeat(16384)}}],
  [admin,'admin-content-save',{group:'faqs',record:{...record,status:'pending'}}],
  [admin,'admin-content-save',{group:'services',record:{...record,status:'pending'}}],
 ]
 for(const[client,action,payload]of invalid){try{await client.post(action,payload,422)}catch(error){throw new Error(action+' '+(payload.group??'')+': '+error.message)}}
 assert.equal(fixture('validation-digest'),before,'Rejected writes changed persistent data')
 console.log('[PASS] '+invalid.length+' malformed direct API writes return 422; persistent tables remain identical')
 await guest.post('admin-product-save',{},401);await member.post('admin-product-save',{},403);await admin.post('admin-product-save',{},403,false)
 console.log('[PASS] Guest/member/admin CSRF boundaries retain 401/403')
 const response=await fetch(base+'/api/store/contact',{method:'POST',headers:{Cookie:guest.cookie,'X-CSRF-Token':guest.csrf,'Content-Type':'application/json'},body:JSON.stringify({name:[],email:'invalid',body:''})})
 const payload=await response.json();assert.equal(response.status,422);assert.equal(typeof payload.errors.name,'string')
 console.log('[PASS] Field errors retain the backward-compatible JSON envelope')
}finally{server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')}
