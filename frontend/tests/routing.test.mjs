import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {readFile} from 'node:fs/promises'
const ts=createRequire(new URL('../package.json',import.meta.url))('typescript')
const source=ts.transpileModule(await readFile(new URL('../src/shared/utils/routing.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {publicHref,readRoute,withQuery}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
test('Clean URLs, PHP slug bootstrap, history Back and legacy hashes resolve to the same UI routes',()=>{
 const location={pathname:'/products/cpu-demo',search:'',hash:''}
 assert.equal(readRoute(location,null,{path:location.pathname,route:'/product/42'}),'/product/42')
 assert.equal(readRoute({...location,pathname:'/contact'},{techzoneRoute:'/contact'}),'/contact')
 assert.equal(readRoute({...location,hash:'#/checkout?buyNow=42&quantity=2'}),'/checkout?buyNow=42&quantity=2')
 assert.equal(publicHref('/product/42','cpu-demo'),'/products/cpu-demo')
 for(const path of ['//evil.invalid','https://evil.invalid','/\\evil.invalid','/contact\n'])assert.equal(publicHref(path),'/')
})
test('Pagination preserves filters, query encoding and page-one normalization',()=>{
 const route=withQuery('/products?category=cpu',{q:'Tư vấn & bảo hành',page:2})
 const params=new URLSearchParams(route.split('?')[1]);assert.equal(params.get('category'),'cpu');assert.equal(params.get('q'),'Tư vấn & bảo hành');assert.equal(params.get('page'),'2')
 assert.equal(new URLSearchParams(withQuery(route,{q:null,page:1}).split('?')[1]).has('page'),false)
})

test('Admin links and direct refresh use clean /admin URLs and accept legacy /api/admin',()=>{
 assert.equal(publicHref('/admin'),'/admin')
 assert.equal(publicHref('/admin/products?page=2'),'/admin/products?page=2')
 assert.equal(readRoute({pathname:'/admin',search:'',hash:''}),'/admin')
 assert.equal(readRoute({pathname:'/admin/products',search:'?page=2',hash:''}),'/admin/products?page=2')
 assert.equal(readRoute({pathname:'/api/admin',search:'',hash:''}),'/admin')
 assert.equal(readRoute({pathname:'/api/admin/products',search:'?page=2',hash:''}),'/admin/products?page=2')
 assert.equal(publicHref('/admin-assets/app.js'),'/admin-assets/app.js')
})
