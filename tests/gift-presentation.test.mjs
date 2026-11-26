import test from 'node:test';
import assert from 'node:assert/strict';
import {groupOrderItems,giftPresentationTotal} from '../src/lib/giftPresentation.mjs';
test('all components of one persisted gift become one presentation group',()=>{
 const items=[{id:'a',custom_gift_id:'gift-1',quantity:1,unit_price_cents:185000},{id:'b',custom_gift_id:'gift-1',quantity:2,unit_price_cents:210000}];
 const groups=groupOrderItems(items);assert.equal(groups.length,1);assert.equal(groups[0].gift,true);assert.deepEqual(groups[0].items,items);assert.equal(giftPresentationTotal(groups[0].items),605000);
});
test('different gifts and regular purchases of the same product never merge',()=>{
 const items=[{id:'regular',variant_id:'v'},{id:'g1',variant_id:'v',custom_gift_id:'one'},{id:'g2',variant_id:'v',custom_gift_id:'two'},{id:'g3',custom_gift_id:'one'}];
 const groups=groupOrderItems(items);assert.equal(groups.length,3);assert.equal(groups[0].gift,false);assert.deepEqual(groups[1].items.map(i=>i.id),['g1','g3']);assert.equal(groups[2].id,'two');
});
test('gift presentation preserves stored checkout prices and personal notes without changing input',()=>{
 const items=[Object.freeze({id:'a',custom_gift_id:'gift',unit_price_cents:10000,quantity:3,custom_gift_message:'For you'})];Object.freeze(items);
 assert.equal(giftPresentationTotal(groupOrderItems(items)[0].items),30000);assert.equal(items[0].custom_gift_message,'For you');assert.deepEqual(groupOrderItems(),[]);
});
