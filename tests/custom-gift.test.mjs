import test from 'node:test';
import assert from 'node:assert/strict';
import {giftTotal,giftCartItem} from '../src/lib/customGift.mjs';
const product={name:'Gloss',status:'published',price_cents:1000,sale_price_cents:800,product_images:[]};
test('custom gift total uses sale prices and selected quantities',()=>{assert.equal(giftTotal([{product,quantity:3},{product:{price_cents:2000},quantity:1}]),4400);});
test('custom gift is one cart group retaining its component quantities and note',()=>{
 const gift=giftCartItem({id:'gift',message:'For you',cart_custom_gift_items:[{variant_id:'v',quantity:3,product_variants:{active:true,stock:4,products:product}}]});
 assert.equal(gift.quantity,1);assert.equal(gift.custom_gift,true);assert.equal(gift.gift_items[0].quantity,3);assert.equal(gift.product_variants.products.price_cents,2400);assert.equal(gift.gift_message,'For you');assert.equal(gift.product_variants.active,true);
});
test('a gift with any missing or unavailable component cannot check out',()=>{
 for(const variant of [null,{active:true,stock:0,products:product},{active:false,stock:5,products:product},{active:true,stock:5,products:{...product,status:'archived'}}]){
  assert.equal(giftCartItem({id:'gift',cart_custom_gift_items:[{quantity:1,product_variants:variant}]}).product_variants.active,false);
 }
 assert.equal(giftCartItem({id:'gift',cart_custom_gift_items:[]}).product_variants.active,false);
});
