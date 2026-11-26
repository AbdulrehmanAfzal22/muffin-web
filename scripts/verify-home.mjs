import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mellowProductImage} from '../src/lib/mellowProductImages.mjs';
const catalog=JSON.parse(fs.readFileSync('src/config/giftsCatalog.json','utf8'));
assert.equal(catalog.products.length,40);
for(const p of catalog.products)for(const image of p.product_images){const url=mellowProductImage(image.path);assert.ok(url,p.name);assert.ok(fs.statSync('public'+url).size>1000,p.name);}
const assets=JSON.parse(fs.readFileSync('data/original-assets.sha256.json','utf8'));
for(const [file,expected]of Object.entries(assets))assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'),expected,`Original asset changed: ${file}`);
console.log(`Verified all 40 product image mappings and ${Object.keys(assets).length} original asset checksums (photos, logos, video and poster).`);
