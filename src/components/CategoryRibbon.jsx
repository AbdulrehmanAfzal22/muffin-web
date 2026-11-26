import {useEffect,useRef} from 'react';
import {useReducedMotion} from 'framer-motion';
import CategoryCards from './CategoryCards';
export default function CategoryRibbon({categories,products}){
 const viewport=useRef(null),group=useRef(null),paused=useRef(false);
 const reduced=useReducedMotion();
 useEffect(()=>{
  if(reduced||!categories.length)return;
  const node=viewport.current;let frame=0,last=0,width=0,visible=false;
  const measure=()=>{width=group.current?.offsetWidth||0;};measure();
  const resize=new ResizeObserver(measure);resize.observe(group.current);
  const tick=now=>{
   frame=0;if(!visible||document.hidden)return;
   if(width&&!paused.current){node.scrollLeft+=(last?Math.min(now-last,50):0)*.028;if(node.scrollLeft>=width)node.scrollLeft-=width;}
   last=now;frame=requestAnimationFrame(tick);
  };
  const resume=()=>{last=0;if(visible&&!document.hidden&&!frame)frame=requestAnimationFrame(tick);};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)resume();else{cancelAnimationFrame(frame);frame=0;last=0;}},{rootMargin:'100px'});
  observer.observe(node);document.addEventListener('visibilitychange',resume);
  return()=>{cancelAnimationFrame(frame);observer.disconnect();resize.disconnect();document.removeEventListener('visibilitychange',resume);};
 },[reduced,categories.length]);
 return <div className="category-ribbon" ref={viewport} role="region" aria-label="Browse all gift categories" tabIndex={0} onMouseEnter={()=>{paused.current=true;}} onMouseLeave={()=>{paused.current=viewport.current?.contains(document.activeElement);}} onFocus={()=>{paused.current=true;}} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))paused.current=false;}} onTouchStart={()=>{paused.current=true;}} onTouchEnd={()=>{paused.current=false;}}>
 <div className="category-ribbon__track"><div className="category-ribbon__group" ref={group}><CategoryCards categories={categories} products={products} compact/></div>{!reduced&&<div className="category-ribbon__group" aria-hidden="true" inert><CategoryCards categories={categories} products={products} compact/></div>}</div></div>;
}
