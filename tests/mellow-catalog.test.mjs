import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {filterCatalog} from '../src/lib/catalogFilters.mjs';
import {mellowProductImage} from '../src/lib/mellowProductImages.mjs';
const p=(id,price,extra={})=>({id,name:id,price_cents:price,category_id:'flowers',...extra});
test('Unpriced products remain browsable without variants and never masquerade as free products',()=>{
 const products=[p('pending',0,{price_defined:false}),p('priced',10000)];
 assert.equal(filterCatalog(products,new URLSearchParams()).length,2);
 assert.deepEqual(filterCatalog(products,new URLSearchParams('max=150')).map(p=>p.id),['priced']);
 assert.deepEqual(filterCatalog(products,new URLSearchParams('max=0')),[]);
 for(const sort of ['price-low','price-high'])assert.equal(filterCatalog(products,new URLSearchParams({sort})).at(-1).id,'pending');
});
test('Variant filters match one active variant with the requested stock, colour and size',()=>{
 const product=p('flower',100,{product_variants:[{active:true,color:'Pink',size:'Small',stock:0},{active:true,color:'Mint',size:'Large',stock:2}]});
 assert.equal(filterCatalog([product],new URLSearchParams('color=Pink&stock=1')).length,0);
 assert.equal(filterCatalog([product],new URLSearchParams('color=Mint&size=Large&stock=1')).length,1);
 assert.equal(filterCatalog([product],new URLSearchParams('color=Mint&size=Small')).length,0);
});
test('Search tolerates missing descriptions, ignores whitespace, and preserves original products',()=>{
 const product=p('Crochet Lily',100);
 assert.equal(filterCatalog([product],new URLSearchParams('q=+lily+')).length,1);
 assert.equal(product.description,undefined);
});
test('All 40 original catalog photos resolve to real bundled assets',()=>{
 const catalog=JSON.parse(fs.readFileSync('src/config/giftsCatalog.json','utf8'));
 assert.equal(catalog.products.length,40);
 for(const product of catalog.products)for(const image of product.product_images){
  const url=mellowProductImage(image.path);assert.ok(url,product.name);assert.ok(fs.statSync('public'+url).size>1000);
 }
});
import {validateCatalogPricing} from '../scripts/catalog-pricing.mjs';
test('Catalog import rejects missing, placeholder and fractional prices before any remote writes',()=>{
 const products=[{id:'test-product',name:'Test fixture'}];
 for(const value of [null,{}, {'test-product':null},{'test-product':0},{'test-product':-1},{'test-product':1.5}])assert.throws(()=>validateCatalogPricing(products,value));
 assert.equal(validateCatalogPricing(products,{'test-product':12345})['test-product'],12345);
});
