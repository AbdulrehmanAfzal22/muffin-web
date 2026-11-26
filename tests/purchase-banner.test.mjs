import test from 'node:test';
import assert from 'node:assert/strict';
import {purchaseBannerText} from '../src/lib/purchaseBanner.js';

test('purchase banner uses each product total and correct singular/plural wording',()=>{
  assert.equal(purchaseBannerText(1),'1 person has purchased');
  assert.equal(purchaseBannerText(758),'758 people have purchased');
  assert.equal(purchaseBannerText('1530'),'1,530 people have purchased');
});

test('purchase banner does not invent a purchase total for zero or invalid counts',()=>{
  for(const count of [0,null,undefined,-1,1.5,'unknown',Infinity]){
    assert.equal(purchaseBannerText(count),'Be the first to shop this piece');
  }
});
