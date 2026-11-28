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

async function worker(action,user,...args){
 const child=spawn(php,[join(root,'backend/tests/cart-worker.php'),action,String(user),...args.map(String)],{env,stdio:['ignore','pipe','pipe']})
 let out='',err='';child.stdout.on('data',d=>out+=d);child.stderr.on('data',d=>err+=d)
 const [code]=await once(child,'exit');assert.equal(code,0,err);return JSON.parse(out)
}
const admin=new Client(),member=new Client(),other=new Client(),guest=new Client()
const password=randomBytes(16).toString('hex'),email=prefix+'member@example.invalid'
try{
 for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
 for(const client of [admin,member,other,guest])await client.state()
 await admin.post('login',{email:data.email,password:data.password})
 for(const [client,address]of[[member,email],[other,prefix+'other@example.invalid']]){
   await client.post('register',{name:'Cart member',email:address,password,passwordConfirmation:password});await client.post('login',{email:address,password})
 }
 const user=(await member.state()).users[0]
 await member.post('cart-add',{productId:data.product.id,quantity:1})
 await other.post('cart-add',{productId:data.product.id,quantity:1})
 let listed=await admin.request('/api/store/list/carts?q='+user.id+'&perPage=1')
 assert.equal(listed.pagination.perPage,1)
 const mine=(await admin.request('/api/store/list/carts?admin=1&q='+user.id)).items.find(row=>row.userId===user.id)
 const id=mine.id
 const detail=()=>admin.request('/api/store/item/carts/'+id)
 let cart=await detail();assert.equal(cart.lineCount,1);assert.equal(cart.quantity,1);assert.equal(cart.owner.email,email);assert.equal(cart.status,'unprocessed');assert.equal(cart.subtotal,'100000.00')
 await guest.request('/api/store/list/carts',undefined,401);await member.request('/api/store/list/carts',undefined,403)
 await guest.request('/api/store/item/carts/'+id,undefined,401);await other.request('/api/store/item/carts/'+id,undefined,403)
 const update=(status,version,expected=200,client=admin,csrf=true)=>client.post('admin-cart-status',{id,status,version},expected,csrf)
 await update('processing',cart.version,401,guest);await update('processing',cart.version,403,member);await update('processing',cart.version,403,admin,false)
 await update('invalid',cart.version,422)
 await admin.post('admin-cart-status',{id,status:'processing',version:cart.version,quantity:999},422)
 await admin.request('/api/store/item/carts/999999999999',undefined,404)
 console.log('[PASS] SQL pagination/detail and owner summaries; Guest/Member/CSRF/invalid enum/extra fields rejected')
 const stockBefore=(await guest.request('/api/store/item/products/'+data.product.id)).stock
 const ordersBefore=JSON.parse(fixture('member-orders'))
 await update('processed',cart.version,409)
 await update('processing',cart.version)
 let working=await detail();assert.equal(working.status,'processing');assert.equal(working.processedBy,String(data.adminId));assert.ok(working.processedAt)
 await update('processed',working.version)
 let processed=await detail();assert.equal(processed.status,'processed')
 const filtered=await admin.request('/api/store/list/carts?status=processed&q='+id)
 assert.ok(filtered.items.some(row=>row.id===id))
 assert.equal((await guest.request('/api/store/item/products/'+data.product.id)).stock,stockBefore)
 assert.deepEqual(JSON.parse(fixture('member-orders')),ordersBefore)
 await member.post('cart-quantity',{productId:data.product.id,quantity:2})
 cart=await detail();assert.equal(cart.status,'unprocessed');assert.equal(cart.quantity,2);assert.equal(cart.processedBy,null)
 await update('unprocessed',processed.version,409)
 console.log('[PASS] Processing transitions persist with actor/time; Member edit resets state; stale update rejected without touching stock/orders')
 await member.post('cart-quantity',{productId:data.product.id,quantity:1})
 cart=await detail();await update('processing',cart.version);working=await detail()
 const editRace=await Promise.all([worker('status',data.adminId,id,'processed',working.version),worker('change',user.id,data.product.id)])
 assert.ok(editRace[1].ok);assert.equal((await detail()).status,'unprocessed');assert.equal((await detail()).quantity,2)
 cart=await detail()
 const checkoutRace=await Promise.all([worker('status',data.adminId,id,'processing',cart.version),worker('checkout',user.id),worker('checkout',user.id)])
 assert.equal(checkoutRace.slice(1).filter(row=>row.ok).length,1)
 cart=await detail();assert.equal(cart.lineCount,0);assert.equal(cart.status,'unprocessed')
 assert.equal((await guest.request('/api/store/item/products/'+data.product.id)).stock,stockBefore-2)
 assert.equal(JSON.parse(fixture('member-orders')).orders.length,ordersBefore.orders.length+1)
 await update('processing',cart.version,409)
 console.log('[PASS] Concurrent edit/status ends unprocessed; status/duplicate checkout create one order and decrement stock once')
 await guest.post('cart-add',{productId:data.product.id,quantity:1})
 assert.equal((await guest.state()).carts.guest.length,1)
 await guest.post('login',{email,password})
 assert.equal((await guest.state()).carts[user.id][0].quantity,1)
 assert.equal((await detail()).status,'unprocessed')
 console.log('[PASS] Guest session cart and login merge remain compatible; checkout leaves an empty unprocessed cart')
}finally{server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')}
