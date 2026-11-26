import test from 'node:test';import assert from 'node:assert/strict';
import {defaultProductVariant} from '../src/lib/productOptions.js';
test('single available variant is purchasable without an extra selection click',()=>{const v={id:'a',size:'5 ml',stock:20};assert.equal(defaultProductVariant([v]),v);});
test('default avoids out-of-stock options and retains explicit size choice',()=>{const sold={id:'a',size:'5 ml',stock:0},ready={id:'b',size:'10 ml',stock:3};assert.equal(defaultProductVariant([sold,ready]),ready);assert.equal(defaultProductVariant([sold,ready],'5 ml'),sold);assert.equal(defaultProductVariant([sold,ready],'removed'),null);assert.equal(defaultProductVariant([]),undefined);});
test('custom gift route has a real page title',async()=>{const {getStoreRouteMetadata}=await import('../src/config/routeMetadata.js');assert.equal(getStoreRouteMetadata('/custom-gift').title,'Build a Custom Gift');});
