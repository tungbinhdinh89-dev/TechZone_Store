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
  post(action,body={},expected=200,csrf=true){if(action==='checkout'||action==='checkout-buy-now')body={idempotencyKey:randomBytes(24).toString('hex'),...body};return this.request('/api/store/'+action,body,expected,csrf)}
}
async function worker(actor,target){
  const child=spawn(php,[join(root,'backend/tests/user-access-worker.php'),String(actor),String(target)],{env,stdio:['ignore','pipe','pipe']})
  let output='',errors='';child.stdout.on('data',d=>output+=d);child.stderr.on('data',d=>errors+=d)
  const [code]=await once(child,'exit');assert.equal(code,0,errors);return JSON.parse(output)
}
const admin=new Client(),member=new Client(),other=new Client(),guest=new Client()
const email=prefix+'member@example.invalid',otherEmail=prefix+'other@example.invalid',password=randomBytes(16).toString('hex')
try{
  for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
  for(const client of [admin,member,other,guest])await client.state()
  for(const [client,address]of[[member,email],[other,otherEmail]]){
    await client.post('register',{name:'Member fixture',email:address,password,passwordConfirmation:password});await client.post('login',{email:address,password})
  }
  await admin.post('login',{email:data.email,password:data.password})
  const user=(await member.state()).users[0]
  const edit={id:user.id,name:'Updated member',email,phone:'0900000000',address:'Updated address 123'}
  await guest.post('admin-user-save',edit,401);await member.post('admin-user-save',edit,403)
  await guest.post('admin-user-delete',{id:user.id},401);await member.post('admin-user-delete',{id:user.id},403)
  await admin.post('admin-user-save',edit,403,false);await admin.post('admin-user-delete',{id:user.id},403,false)
  await member.request('/api/store/list/users',undefined,403)
  for(const extra of [{role:'ADMIN'},{password_hash:'injected'},{status:'active'}])await admin.post('admin-user-save',{...edit,...extra},422)
  await admin.post('admin-user-save',{...edit,name:'x'},422);await admin.post('admin-user-save',{...edit,phone:'invalid'},422)
  await admin.post('admin-user-save',{...edit,email:'invalid'},422)
  await admin.post('admin-user-save',{...edit,email:otherEmail},409)
  assert.equal((await member.state()).users[0].name,user.name)
  console.log('[PASS] Admin/CSRF/allowlist/validation and duplicate email protection; failed edits remain atomic')
  await member.post('cart-add',{productId:data.product.id,quantity:1})
  const orderId=(await member.post('checkout',{name:'Original recipient',phone:'0900000000',address:'Original order address',note:'',coupon:''})).result
  const ordersBefore=JSON.parse(fixture('member-orders'));assert.equal(ordersBefore.orders.length,1);assert.equal(ordersBefore.items.length,1)
  const changedEmail=prefix+'member-updated@example.invalid'
  await admin.post('admin-user-save',{...edit,email:changedEmail})
  const updated=(await member.state()).users[0]
  assert.equal(updated.email,changedEmail);assert.equal(updated.name,edit.name);assert.equal(updated.phone,edit.phone);assert.equal(updated.address,edit.address);assert.equal(updated.role,'MEMBER')
  assert.deepEqual(JSON.parse(fixture('member-orders')),ordersBefore)
  await member.post('logout');await member.post('login',{email:changedEmail,password})
  console.log('[PASS] Profile/email edits persist and do not alter existing orders or order_items')
  await admin.post('admin-user-toggle',{id:user.id});assert.equal((await member.state()).session,null)
  await admin.post('admin-user-toggle',{id:user.id});await member.post('login',{email:changedEmail,password})
  await admin.post('admin-user-delete',{id:user.id})
  assert.equal((await member.state()).session,null)
  await member.post('login',{email:changedEmail,password},401)
  await admin.post('admin-user-toggle',{id:user.id},409)
  await admin.post('admin-user-save',{...edit,email:changedEmail},409)
  await admin.post('admin-user-delete',{id:user.id},409)
  assert.deepEqual(JSON.parse(fixture('member-orders')),ordersBefore)
  assert.equal((await admin.request('/api/store/item/orders/'+orderId+'?admin=1')).id,orderId)
  const deleted=await admin.request('/api/store/list/users?admin=1&status=disabled&q='+encodeURIComponent(changedEmail)+'&perPage=1')
  assert.equal(deleted.pagination.total,1);assert.equal(deleted.items[0].status,'disabled');assert.equal(deleted.items[0].orderCount,1)
  assert.ok(!JSON.stringify(deleted).includes('password_hash'))
  await admin.post('admin-user-delete',{id:String(data.adminId)},409);await admin.post('admin-user-toggle',{id:String(data.adminId)},409)
  console.log('[PASS] Soft deletion preserves order history, revokes session/login, cannot be reopened by toggle; filter/pagination/self-protection work')
  const ids=JSON.parse(fixture('member-race-setup'))
  await admin.post('admin-user-save',{id:String(ids[0]),name:'Attempted admin edit',email:prefix+'race1@example.invalid',phone:'',address:''},403)
  await admin.post('admin-user-toggle',{id:String(ids[0])},403)
  await admin.post('admin-password-reset',{id:String(ids[0]),password:'TemporaryPassword!2026',passwordConfirmation:'TemporaryPassword!2026'},403)
  const results=await Promise.all([worker(ids[0],ids[1]),worker(ids[1],ids[0])])
  assert.equal(results.filter(r=>r.ok).length,0);assert.ok(results.every(r=>r.status===403));assert.equal(Number(fixture('member-race-result')),2)
  console.log('[PASS] Administrators cannot change access of other admins; both remain active')
}finally{server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')}
