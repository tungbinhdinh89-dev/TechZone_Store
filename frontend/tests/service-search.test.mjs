import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
const require=createRequire(new URL('../package.json',import.meta.url))
const ts=require('typescript')
const compiled=ts.transpileModule(await readFile(new URL('../src/storefront/services/service-search.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {parseServiceSearch,serviceSearchRoute}=await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`)
test('service search URLs round-trip Vietnamese and special characters without losing query/page',()=>{
  const q='Vệ sinh máy %_ & "/?'
  const route=serviceSearchRoute(false,'  '+q+'  ',3)
  assert.deepEqual(parseServiceSearch(route),{query:q,page:3,error:''})
  assert.ok(route.startsWith('/services?q='))
  assert.ok(!route.includes('"'))
  assert.equal(parseServiceSearch(serviceSearchRoute(true,q,2)).page,2)
})
test('submitting another query or clearing filters resets page and preserves resource',()=>{
  assert.equal(parseServiceSearch(serviceSearchRoute(false,'new')).page,1)
  assert.equal(serviceSearchRoute(false,'  '),'/services')
  assert.equal(serviceSearchRoute(true,''),'/pricing')
  assert.deepEqual(parseServiceSearch('/services'),{query:'',page:1,error:''})
})
test('URL validation blocks oversized query and invalid pages before querying the API',()=>{
  assert.equal(parseServiceSearch('/services?q='+encodeURIComponent('a'.repeat(100))).error,'')
  assert.ok(parseServiceSearch('/services?q='+encodeURIComponent('a'.repeat(101))).error)
  for(const page of ['0','-1','1.5','1000001','bad'])assert.ok(parseServiceSearch('/services?page='+page).error)
})
