import test from 'node:test'
import assert from 'node:assert/strict'
import { exampleUrl } from '../src/lib/ecomExamples.ts'

test('槽位示例图：扩展品类按品类目录取，丝巾沿用根目录，没有图返回空串', () => {
  assert.equal(exampleUrl('food', 'goods_texture'), '/ecom-examples/food/goods_texture.jpg')
  assert.equal(exampleUrl('goods', 'goods_texture'), '/ecom-examples/goods/goods_texture.jpg')
  assert.equal(exampleUrl('scarf', 'scarf_cover'), '/ecom-examples/scarf_cover.jpg')
  assert.equal(exampleUrl('shoes', 'shoes_wear'), '/ecom-examples/shoes/shoes_wear.jpg')
  assert.equal(exampleUrl('food', 'not_a_slot'), '')
})
