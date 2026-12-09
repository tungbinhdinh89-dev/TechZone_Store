import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'

const ts = createRequire(new URL('../package.json', import.meta.url))('typescript')
const source = ts.transpileModule(await readFile(new URL('../src/storefront/checkout/buy-now.ts', import.meta.url), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText
const { readBuyNow, buyNowRoute } = await import(`data:text/javascript;base64,${Buffer.from(source).toString('base64')}`)

test('Buy Now selection survives URL reload/authentication without cart storage', () => {
  const route = buyNowRoute('42', 2)
  assert.deepEqual(readBuyNow(route), { selection: { productId: '42', quantity: 2 }, error: '' })
  assert.deepEqual(readBuyNow(route + '&coupon=SAVE'), readBuyNow(route))
  assert.deepEqual(readBuyNow('/checkout?coupon=SAVE'), { selection: null, error: '' })
})

test('Invalid Buy Now URLs fail closed instead of checking out the existing cart', () => {
  for (const query of ['buyNow[]=42', 'quantity[]=2', 'buyNow=42', 'quantity=2', 'buyNow=&quantity=2', 'buyNow=42&quantity=0',
    'buyNow=42&quantity=-1', 'buyNow=42&quantity=1.5', 'buyNow=42&quantity=10001',
    'buyNow=x&quantity=2', 'buyNow=42&buyNow=43&quantity=2', 'buyNow=42&quantity=2&quantity=3']) {
    const result = readBuyNow('/checkout?' + query)
    assert.equal(result.selection, null, query)
    assert.ok(result.error, query)
  }
})
