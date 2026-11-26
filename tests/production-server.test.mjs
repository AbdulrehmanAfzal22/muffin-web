import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {existsSync} from 'node:fs';
test('Production server supports video streaming, HEAD, SPA routes and invalid ranges',{skip:!existsSync('dist/index.html')},async()=>{
 const server=spawn(process.execPath,['serve.mjs'],{env:{...process.env,PORT:'4189'},stdio:['ignore','pipe','pipe']});
 try{
  await Promise.race([once(server.stdout,'data'),new Promise((_,reject)=>{const t=setTimeout(()=>reject(new Error('Server startup timed out')),5000);t.unref()})]);
  const base='http://127.0.0.1:4189';
  const head=await fetch(base+'/assets/video/mellow-muffin-hero.mp4',{method:'HEAD'});
  assert.equal(head.status,200);assert.equal(head.headers.get('content-type'),'video/mp4');assert.ok(Number(head.headers.get('content-length'))>1000);
  const range=await fetch(base+'/assets/video/mellow-muffin-hero.mp4',{headers:{range:'bytes=0-99'}});
  assert.equal(range.status,206);assert.equal((await range.arrayBuffer()).byteLength,100);assert.match(range.headers.get('content-range'),/^bytes 0-99\//);
  const invalid=await fetch(base+'/assets/video/mellow-muffin-hero.mp4',{headers:{range:'bytes=100-20'}});assert.equal(invalid.status,416);
  const route=await fetch(base+'/collections/crochet-dolls');assert.equal(route.status,200);assert.match(await route.text(),/Mellow Muffin/);
  const missing=await fetch(base+'/assets/missing.webp');assert.equal(missing.status,404);
 }finally{server.kill();await once(server,'exit');}
});
