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

const admin=new Client(),member=new Client(),guest=new Client()
const password=randomBytes(16).toString('hex'),email=prefix+'member@example.invalid'
const record={id:'',title:prefix+'article',body:'Nội dung bài viết gốc',extra:'Kiến thức',image:'',status:'published',createdAt:'',summary:'Mô tả ngắn tiếng Việt',keywords:'máy tính, linh kiện',seoTitle:'Tiêu đề SEO',metaDescription:'Mô tả SEO riêng'}
const save=(row,expected=200,client=admin,csrf=true)=>client.post('admin-content-save',{group:'articles',record:row},expected,csrf)
try{
  for(let i=0;i<50;i++){try{await fetch(base+'/api/health');break}catch{await new Promise(r=>setTimeout(r,100))}}
  for(const client of [admin,member,guest])await client.state()
  await admin.post('login',{email:data.email,password:data.password})
  await member.post('register',{name:'Article member',email,password,passwordConfirmation:password});await member.post('login',{email,password})
  await save(record,401,guest);await save(record,403,member);await save(record,403,admin,false)
  await save(record)
  let article=(await admin.request('/api/store/list/articles?admin=1&q='+encodeURIComponent(prefix))).items[0]
  const id=article.id
  for(const key of ['summary','keywords','seoTitle','metaDescription'])assert.equal(article[key],record[key])
  const raw=JSON.parse(fixture('article-metadata'))[0]
  assert.equal(raw.summary,record.summary);assert.equal(raw.keywords,record.keywords);assert.equal(raw.seo_title,record.seoTitle);assert.equal(raw.meta_description,record.metaDescription);assert.ok(raw.published_at)
  assert.equal((await guest.request('/api/store/item/articles/'+id)).summary,record.summary)
  let html=await(await fetch(base+'/news/'+id)).text()
  assert.ok(html.includes('<title>'+record.seoTitle+'</title>'));assert.ok(html.includes('content="'+record.metaDescription+'"'));assert.ok(html.includes('content="'+record.keywords+'"'))
  console.log('[PASS] Admin metadata persists in DB/API; published PHP HTML contains correct title/description/keywords')
  const legacy={...record,id,title:prefix+'edited',body:'Nội dung đã sửa'}
  for(const key of ['summary','keywords','seoTitle','metaDescription'])delete legacy[key]
  await save(legacy)
  article=await guest.request('/api/store/item/articles/'+id)
  for(const key of ['summary','keywords','seoTitle','metaDescription'])assert.equal(article[key],record[key])
  assert.equal(article.slug,raw.slug);assert.equal(article.publishedAt,raw.published_at.replace(' ','T')+'Z')
  for(const [key,max]of[['title',200],['summary',3000],['keywords',255],['seoTitle',200],['metaDescription',320]])await save({...legacy,[key]:'x'.repeat(max+1)},422)
  await save({...legacy,keywords:null},422);await save({...legacy,summary:[]},422)
  assert.equal((await guest.request('/api/store/item/articles/'+id)).seoTitle,record.seoTitle)
  console.log('[PASS] Legacy consumer edits preserve omitted metadata, slug/publication date; length and type errors are rejected')
  const dangerous='"><script>alert(1)</script>&'
  await save({...legacy,summary:dangerous,keywords:dangerous,seoTitle:dangerous,metaDescription:dangerous})
  html=await(await fetch(base+'/news/'+id)).text()
  assert.ok(!html.includes('<script>alert(1)</script>'));assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));assert.ok(html.includes('&quot;'))
  console.log('[PASS] Script/attribute payloads are escaped in PHP head and article summary/body')
  await save({...legacy,summary:'Mô tả fallback',keywords:'',seoTitle:'',metaDescription:''})
  html=await(await fetch(base+'/news/'+id)).text()
  assert.ok(html.includes('<title>'+legacy.title+'</title>'));assert.ok(html.includes('content="Mô tả fallback"'))
  await save({...legacy,summary:''})
  html=await(await fetch(base+'/news/'+id)).text();assert.ok(html.includes('content="Nội dung đã sửa"'))
  console.log('[PASS] Empty SEO fields fall back to title/summary/body; explicit empty strings clear metadata')
  for(const status of ['pending','hidden']){
    await save({...legacy,status})
    await guest.request('/api/store/item/articles/'+id,undefined,404)
    assert.equal((await fetch(base+'/news/'+id)).status,404)
    assert.equal((await guest.request('/api/store/list/articles?q='+encodeURIComponent(prefix))).pagination.total,0)
    assert.equal((await admin.request('/api/store/item/articles/'+id+'?admin=1')).status,status)
  }
  await save({...legacy,status:'published'})
  assert.ok((await guest.request('/api/store/item/articles/'+id)).publishedAt)
  console.log('[PASS] Draft/hidden articles are blocked on public list/detail/PHP route; publishing remains functional')
}finally{server.kill();await once(server,'exit').catch(()=>{});fixture('cleanup')}
