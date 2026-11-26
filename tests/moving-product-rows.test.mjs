import test from 'node:test';
import assert from 'node:assert/strict';
import {movingProductRows} from '../src/lib/movingProductRows.mjs';
test('61 products remain browsable while loop cards fall from 366 to 122',()=>{
 const products=Array.from({length:61},(_,id)=>({id})),rows=movingProductRows(products);
 assert.equal(rows.flat().length*2,122);
 assert.equal(new Set(rows.flat().map(p=>p.id)).size,61);
 assert.ok(Math.max(...rows.map(r=>r.length))-Math.min(...rows.map(r=>r.length))<=1);
});
test('small category filters still fill all three seamless rows without invented products',()=>{
 const products=[{id:'one'},{id:'two'}],rows=movingProductRows(products);
 assert.ok(rows.every(row=>row.length>=6));
 assert.ok(rows.flat().every(product=>products.includes(product)));
 assert.deepEqual(movingProductRows([]),[[],[],[]]);
});
