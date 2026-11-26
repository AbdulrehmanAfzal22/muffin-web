import {useEffect,useRef} from 'react';
import {useLocation} from 'react-router-dom';
// One observer per route. Only newly inserted subtrees are scanned.
export default function StoreHeadingMotion(){
 const anchor=useRef(null),{pathname}=useLocation();
 useEffect(()=>{
  const root=anchor.current?.closest('.bella-storefront');if(!root||!('IntersectionObserver' in window))return;
  const seen=new WeakSet(),preference=matchMedia('(prefers-reduced-motion: reduce)');
  const selector='h1,h2,.cx-home>section,.gloss-signup,.cx-drop-card,.occasion-card,.reels-showcase__card,.luxury-product-card';
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){entry.target.dataset.storeReveal='shown';observer.unobserve(entry.target);}
  },{threshold:.08,rootMargin:'0px 0px -25px 0px'});
  function scan(node){
   if(node.nodeType!==1)return;
   const targets=[...(node.matches(selector)?[node]:[]),...node.querySelectorAll(selector)];
   targets.forEach((element,index)=>{
    if(seen.has(element))return;seen.add(element);
    element.style.setProperty('--reveal-delay',`${(index%4)*45}ms`);
    element.dataset.storeReveal=preference.matches?'shown':'ready';
    if(!preference.matches)observer.observe(element);
   });
  }
  scan(root);
  const mutations=new MutationObserver(records=>{records.forEach(record=>record.addedNodes.forEach(scan));});
  mutations.observe(root,{childList:true,subtree:true});
  const reveal=()=>{if(preference.matches){observer.disconnect();root.querySelectorAll('[data-store-reveal]').forEach(el=>{el.dataset.storeReveal='shown';});}};
  preference.addEventListener('change',reveal);
  return()=>{observer.disconnect();mutations.disconnect();preference.removeEventListener('change',reveal);};
 },[pathname]);
 return <span ref={anchor} hidden aria-hidden="true"/>;
}
