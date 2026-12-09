import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
const ts = createRequire(new URL('../package.json', import.meta.url))('typescript')
const source = ts.transpileModule(await readFile(new URL('../src/storefront/checkout/checkout-intent.ts', import.meta.url), 'utf8'), {compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText
const {readCheckoutIntent,saveCheckoutIntent,retireCompletedCheckoutIntent} = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
const pending = {userId:'42',values:{idempotencyKey:'a'.repeat(32),name:'Member',phone:'0901234567',address:'Test address',note:'',coupon:''}}
const storage = new Map()
globalThis.sessionStorage = {getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)}

test('A confirmed order survives checkout reload but retires when browsing elsewhere',()=>{
 for (const route of ['/products','/cart','/account','/order/123','/admin/orders']) {
  storage.clear()
  saveCheckoutIntent({...pending,orderId:'123'})
  retireCompletedCheckoutIntent('42','/checkout?coupon=SAVE')
  assert.equal(readCheckoutIntent('42').orderId,'123')
  retireCompletedCheckoutIntent('42',route)
  assert.equal(readCheckoutIntent('42'),null,route)
 }
})

test('Pending submissions keep the original payload/key across navigation and stay user-scoped',()=>{
 storage.clear()
 saveCheckoutIntent(pending)
 for (const route of ['/products','/cart','/account','/checkout']) {
  retireCompletedCheckoutIntent('42',route)
  assert.deepEqual(readCheckoutIntent('42'),pending)
 }
 saveCheckoutIntent({...pending,userId:'43',orderId:'456'})
 retireCompletedCheckoutIntent('43','/products')
 assert.deepEqual(readCheckoutIntent('42'),pending)
})
