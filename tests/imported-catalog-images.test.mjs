import test from 'node:test';
import assert from 'node:assert/strict';
import {ensureImportedImages,importedCatalogImages} from '../src/lib/importedCatalogImages.mjs';
const path=Object.keys(importedCatalogImages)[0];
function client({exists=false,error=null}={}){const calls=[];return {calls,storage:{from:()=>({list:async()=>({data:exists?[{name:'catalog-original.png'}]:[],error:null}),upload:async(...args)=>{calls.push(args);return {error};}})}};}
test('import uploads the supplied original with normal storage permissions',async()=>{const c=client();assert.equal(await ensureImportedImages(c,[{path}],async()=>({ok:true,blob:async()=>new Blob(['photo'])})),1);assert.equal(c.calls[0][0],path);assert.deepEqual(c.calls[0][2],{contentType:'image/png',upsert:false});});
test('existing imports and replacement images are preserved',async()=>{const c=client({exists:true});assert.equal(await ensureImportedImages(c,[{path},{path:'replacement/new-photo.png'}],()=>{throw Error('should not fetch')}),0);assert.equal(c.calls.length,0);});
test('upload failures stay visible and duplicate concurrent uploads are safe',async()=>{const c=client({error:{message:'Permission denied',statusCode:403}});await assert.rejects(()=>ensureImportedImages(c,[{path}],async()=>({ok:true,blob:async()=>new Blob(['photo'])})),{message:'Permission denied'});const d=client({error:{message:'Already exists',statusCode:409}});assert.equal(await ensureImportedImages(d,[{path}],async()=>({ok:true,blob:async()=>new Blob(['photo'])})),0);});
