import test from 'node:test';
import assert from 'node:assert/strict';
import {giftPreviewOptions,giftPreviewSelection} from '../src/lib/giftPreview.mjs';
const variants=[{id:'inactive',active:false,stock:10},{id:'sold-out',active:true,stock:0},{id:'available',active:true,stock:3}];
const products=[{id:'draft',status:'draft',product_variants:variants},{id:'a',status:'published',product_variants:variants},{id:'b',status:'published',product_variants:[{id:'b1',active:true,stock:2}]},{id:'empty',status:'published',product_variants:[{id:'empty1',active:true,stock:0}]}];
test('gift inspiration contains published products with an available option only',()=>{assert.deepEqual(giftPreviewOptions(products).map(p=>p.id),['a','b']);});
test('gift preview handoff uses available variant IDs and excludes removed products',()=>{assert.deepEqual(giftPreviewSelection(products,['a','empty','draft']),{available:1});assert.deepEqual(giftPreviewSelection(products,[]),{});});
