import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { createServer } from 'node:net'
import { readFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(dirname(fileURLToPath(import.meta.url))))
const local = join(root, '.tools/php', process.platform === 'win32' ? 'php.exe' : 'bin/php')
const php = process.env.PHP_BINARY || (existsSync(local) ? local : 'php')
const configured = Object.fromEntries((await readFile(join(root,'backend/.env'),'utf8')).split(/\r?\n/).filter(line => /^[A-Z_]+=/.test(line)).map(line => { const i=line.indexOf('='); return [line.slice(0,i),line.slice(i+1).replace(/^(['"])(.*)\1$/,'$2')] }))
const database = process.env.DB_TEST_DATABASE || configured.DB_TEST_DATABASE || `${configured.DB_DATABASE}_test`
assert.ok(database.endsWith('_test') && database !== (process.env.DB_DATABASE || configured.DB_DATABASE),'Separate _test DB required')
const token = randomBytes(8).toString('hex')
const env = {...process.env, DB_DATABASE:database, APP_ENV:'local', APP_SESSION_NAME:`AVATAR${token}`}
const fixture = action => execFileSync(php,[join(root,'backend/tests/http-fixtures.php'),action,token],{env,encoding:'utf8'})
const data = JSON.parse(fixture('setup'))
const images = JSON.parse(fixture('avatar-images'))
const listener=createServer(); listener.listen(0,'127.0.0.1'); await once(listener,'listening')
const port=listener.address().port; await new Promise(resolve => listener.close(resolve))
const base=`http://127.0.0.1:${port}`
const server=spawn(php,['-d','upload_max_filesize=5M','-d','post_max_size=6M','-S',`127.0.0.1:${port}`,'-t',join(root,'backend/public'),join(root,'backend/router.php')],{env,stdio:['ignore','ignore','ignore']})
class Client {
  cookie=''; csrf=''
  async request(path,body,expected=200,csrf=true) {
    const headers={Cookie:this.cookie}
    if (csrf) headers['X-CSRF-Token']=this.csrf
    if (body && !(body instanceof FormData)) { headers['Content-Type']='application/json'; body=JSON.stringify(body) }
    const response=await fetch(base+path,{method:body===undefined?'GET':'POST',headers,body})
    for(const cookie of response.headers.getSetCookie()) if(cookie.startsWith(env.APP_SESSION_NAME+'=')) this.cookie=cookie.split(';')[0]
    const payload=await response.json()
    assert.equal(response.status,expected,payload.message)
    if(payload.data?.csrfToken) this.csrf=payload.data.csrfToken
    return payload.data
  }
  state(){return this.request('/api/store')}
  upload(bytes,name='avatar.png',mime='image/png',expected=200,csrf=true,foreignId){
    const form=new FormData();form.append('image',new Blob([bytes],{type:mime}),name)
    if(foreignId) form.append('user_id',foreignId)
    return this.request('/api/store/avatar-upload',form,expected,csrf)
  }
}
const png=Buffer.from(images.png,'base64')
const guest=new Client(),member=new Client(),other=new Client(),admin=new Client()
const email=`it-${token}-member@example.invalid`,otherEmail=`it-${token}-other@example.invalid`
const password=randomBytes(16).toString('hex')
const paths=new Set()
async function upload(client,bytes=png,name='avatar.png',mime='image/png') {
  const result=await client.upload(bytes,name,mime)
  assert.match(result.path,/^\/uploads\/avatars\/[a-f0-9]{32}\.(png|jpg|webp)$/)
  paths.add(result.path)
  return result.path
}
try {
  for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
  for(const client of [guest,member,other,admin]) await client.state()
  for(const [client,address] of [[member,email],[other,otherEmail]]) {
    await client.request('/api/store/register',{name:'Avatar test user',email:address,password,passwordConfirmation:password})
    await client.request('/api/store/login',{email:address,password})
  }
  await admin.request('/api/store/login',{email:data.email,password:data.password})
  const user=(await member.state()).users[0],otherUser=(await other.state()).users[0]
  await guest.upload(png,'avatar.png','image/png',401)
  await member.upload(png,'avatar.png','image/png',403,false)
  await member.upload(png,'avatar.png','image/png',422,true,otherUser.id)
  await member.request('/api/store/admin-upload',new FormData(),403)
  assert.equal((await other.state()).users[0].avatar,'')
  console.log('[PASS] Guest, CSRF, foreign user ID and admin-upload bypass are rejected')
  const first=await upload(member)
  assert.equal((await member.state()).users[0].avatar,first)
  assert.equal((await fetch(base+first)).status,200)
  await member.request('/api/store/logout',{})
  await member.request('/api/store/login',{email,password})
  assert.equal((await member.state()).users[0].avatar,first)
  assert.equal((await other.state()).users[0].avatar,'')
  const second=await upload(member,Buffer.from(images.jpg,'base64'),'avatar.jpg','image/jpeg')
  assert.equal((await fetch(base+first)).status,404)
  const current=await upload(member,Buffer.from(images.webp,'base64'),'avatar.webp','image/webp')
  assert.equal((await fetch(base+second)).status,404)
  console.log('[PASS] PNG/JPEG/WebP persist after reload/login; only owner changes and old managed files are removed')
  const before=await readdir(join(root,'backend/public/uploads/avatars'))
  await member.upload(Buffer.from('<script>bad</script>'),'fake.png','image/png',422)
  await member.upload(png,'avatar.php','image/png',422)
  await member.upload(Buffer.from(images.wide,'base64'),'wide.png','image/png',422)
  await member.upload(png.subarray(0,33),'broken.png','image/png',422)
  await member.upload(Buffer.alloc(5*1024*1024+1),'huge.png','image/png',422)
  assert.deepEqual(await readdir(join(root,'backend/public/uploads/avatars')),before)
  assert.equal((await member.state()).users[0].avatar,current)
  console.log('[PASS] Fake MIME/extension, corrupt, oversized and excessive pixel images leave DB/files unchanged')
  fixture('avatar-fail-on')
  try { await member.upload(png,'avatar.png','image/png',503) } finally { fixture('avatar-fail-off') }
  assert.deepEqual(await readdir(join(root,'backend/public/uploads/avatars')),before)
  assert.equal((await member.state()).users[0].avatar,current)
  assert.equal((await fetch(base+current)).status,200)
  console.log('[PASS] Forced DB failure cleans new file and preserves previous avatar')
  await guest.request('/api/store/avatar-delete',{},401)
  await member.request('/api/store/avatar-delete',{},403,false)
  await member.request('/api/store/avatar-delete',{id:otherUser.id},422)
  await member.request('/api/store/avatar-delete',{})
  assert.equal((await member.state()).users[0].avatar,'')
  assert.equal((await fetch(base+current)).status,404)
  await member.request('/api/store/avatar-delete',{})
  assert.equal((await other.state()).users[0].avatar,'')
  console.log('[PASS] Avatar deletion requires owner session/CSRF, rejects foreign IDs, removes file and is repeatable')
  const afterDelete=await readdir(join(root,'backend/public/uploads/avatars'))
  await admin.request('/api/store/admin-user-toggle',{id:user.id})
  await member.upload(png,'avatar.png','image/png',401)
  assert.deepEqual(await readdir(join(root,'backend/public/uploads/avatars')),afterDelete)
  const state=await other.state()
  assert.ok(!JSON.stringify(state).includes('password_hash'))
  console.log('[PASS] Locked session cannot upload; user DTO excludes password hashes')
} finally {
  server.kill();await once(server,'exit').catch(()=>{})
  fixture('cleanup')
  for(const path of paths) assert.equal(existsSync(join(root,'backend/public',path.slice(1))),false,'Test avatar cleanup failed')
}
