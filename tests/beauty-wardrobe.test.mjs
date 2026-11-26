import test from 'node:test';
import assert from 'node:assert/strict';
import {wardrobeProducts,wardrobeVariant,wardrobeImage,wardrobeColumns,wardrobeStops,wardrobeHero} from '../src/lib/beautyWardrobe.mjs';
const item=(id,category='gloss')=>({id,status:'published',category_id:category,categories:{slug:category,is_active:true},product_variants:[{id:id+'-default',active:true,stock:2}]});
test('wardrobe filters actual category IDs and never fills the carousel with duplicate products',()=>{
 const a=item('a'),b=item('b','oil');
 const all=wardrobeProducts([a,b,a,{...item('draft'),status:'draft'},{...item('inactive'),categories:{is_active:false}}]);
 assert.deepEqual(all.map(p=>p.id),['a','b']);assert.deepEqual(wardrobeProducts(all,'oil').map(p=>p.id),['b']);assert.deepEqual(wardrobeProducts(all,'missing'),[]);
});
test('direct add chooses an active in-stock variant without requiring optional selection',()=>{
 const p={product_variants:[{id:'inactive',active:false,stock:9},{id:'sold-out',active:true,stock:0},{id:'available',active:true,stock:3},{id:'later',active:true,stock:4}]};
 assert.equal(wardrobeVariant(p).id,'available');assert.equal(wardrobeVariant({product_variants:p.product_variants.slice(0,2)}),null);
});
test('wardrobe uses each product’s own ordered image and gloss photography for the hero',()=>{
 const p={...item('a'),product_images:[{path:'own/second.jpg',position:2},{path:'own/first.jpg',position:0}]};
 assert.equal(wardrobeImage(p).path,'own/first.jpg');assert.equal(wardrobeImage({}),null);
 assert.equal(wardrobeHero([{...p,categories:{slug:'lip-oils'}},{...p,id:'gloss',categories:{slug:'lip-gloss'}}]).id,'gloss');
});
test('carousel covers all products at desktop, tablet and mobile widths without empty filler cards',()=>{
 assert.equal(wardrobeColumns(1200),4);assert.equal(wardrobeColumns(700),2);assert.equal(wardrobeColumns(330),1);
 assert.deepEqual(wardrobeStops(8,4),[0,4]);assert.deepEqual(wardrobeStops(5,4),[0,1]);assert.deepEqual(wardrobeStops(3,4),[0]);assert.deepEqual(wardrobeStops(0,4),[0]);assert.deepEqual(wardrobeStops(5,2),[0,2,3]);
});
