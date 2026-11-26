import test from 'node:test';
import assert from 'node:assert/strict';
import {setupProductEntrance} from '../src/lib/productEntrance.js';
function fixture(reduced=false){
 let observer,disconnects=0;
 const events=new Map(),calls=[];
 const media={matches:reduced,addEventListener(){},removeEventListener(){}};
 const doc={hidden:false,addEventListener(name,fn){events.set(name,fn);},removeEventListener(name){events.delete(name);}};
 const cards=[0,1,2].map(index=>({style:{},getBoundingClientRect:()=>({left:index*270,right:index*270+260,top:index*220,width:260,height:200}),animate(frames,options){let resolve;const finished=new Promise(r=>{resolve=r;});const animation={finished,cancel(){animation.cancelled=true;resolve();},complete:resolve};calls.push({frames,options,animation});return animation;}}));
 const stage={dataset:{},animate(){},getBoundingClientRect:()=>({left:0,right:900,top:0,width:900,height:650}),querySelectorAll:()=>cards};
 const win={matchMedia:()=>media,IntersectionObserver:class{constructor(callback){observer=callback;}observe(){}disconnect(){disconnects++;}}};
 const cleanup=setupProductEntrance(stage,win,doc);
 return {stage,cards,calls,doc,events,cleanup,intersect:(ratio)=>observer([{isIntersecting:ratio>0,intersectionRatio:ratio}]),get disconnects(){return disconnects;}};
}
test('product entrance waits for viewport visibility, opens from one center and then enables row motion once',async()=>{
 const f=fixture();
 assert.equal(f.stage.dataset.phase,'waiting');assert.equal(f.calls.length,0);
 f.intersect(.05);assert.equal(f.calls.length,0);
 f.intersect(.3);assert.equal(f.stage.dataset.phase,'intro');assert.equal(f.calls.length,3);
 assert.match(f.calls[0].frames[0].transform,/translate\(/);
 assert.equal(f.calls[0].frames.at(-1).transform,'translate(0,0) scale(1) rotate(0deg)');
 f.calls.forEach(call=>call.animation.complete());await new Promise(setImmediate);
 assert.equal(f.stage.dataset.phase,'running');
 f.intersect(0);assert.equal(f.stage.dataset.visible,'false');
 f.intersect(.7);assert.equal(f.calls.length,3);
 f.cleanup();assert.equal(f.disconnects,1);
});
test('reduced motion reveals products without a stack animation',()=>{
 const f=fixture(true);f.intersect(.3);
 assert.equal(f.stage.dataset.phase,'running');assert.equal(f.calls.length,0);f.cleanup();
});
test('a hidden tab defers the entrance and cleanup cancels pending animations',async()=>{
 const f=fixture();f.doc.hidden=true;f.intersect(.4);assert.equal(f.calls.length,0);
 f.doc.hidden=false;f.events.get('visibilitychange')();assert.equal(f.calls.length,3);
 f.cleanup();await new Promise(setImmediate);
 assert.ok(f.calls.every(call=>call.animation.cancelled));assert.equal(f.events.size,0);
 assert.equal(f.stage.dataset.phase,'intro');
});
