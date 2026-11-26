import {useEffect,useRef,useState} from 'react';
import {useReducedMotion} from 'framer-motion';
import {Instagram,ArrowUpRight,Pause,Play} from 'lucide-react';
import {useQuery} from '../hooks/useQuery';
import {getLovePhotos,lovePhotoUrl} from '../services/loveGallery';
import {galleryVisibleCount,loopGalleryPhotos} from '../lib/loveGalleryLoop';

export default function LoveGallery(){
  const query=useQuery(getLovePhotos,[]),photos=query.data||[];
  const viewport=useRef(null),reduced=useReducedMotion();
  const [width,setWidth]=useState(0),[index,setIndex]=useState(0),[animate,setAnimate]=useState(true);
  const [paused,setPaused]=useState(false);
  const visible=galleryVisibleCount(width),step=width/visible;
  useEffect(()=>{
    const node=viewport.current;if(!node)return;
    const resize=()=>setWidth(node.clientWidth);resize();
    const observer=new ResizeObserver(resize);observer.observe(node);
    return ()=>observer.disconnect();
  },[photos.length]);
  useEffect(()=>{setIndex(0);},[photos.map(photo=>photo.id).join('|')]);
  useEffect(()=>{
    if(photos.length<2||reduced||paused)return;
    let visible=true;
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});
    if(viewport.current)observer.observe(viewport.current);
    const timer=window.setInterval(()=>{if(visible&&!document.hidden)setIndex(current=>current+1);},3000);
    return()=>{observer.disconnect();window.clearInterval(timer);};
  },[photos.length,reduced,paused]);
  useEffect(()=>{
    if(!photos.length||index<photos.length)return;
    let frame=0;
    const timer=window.setTimeout(()=>{setAnimate(false);setIndex(0);frame=requestAnimationFrame(()=>{frame=requestAnimationFrame(()=>setAnimate(true));});},reduced?0:850);
    return()=>{window.clearTimeout(timer);cancelAnimationFrame(frame);};
  },[index,photos.length,reduced]);
  if(query.error&&!query.data)return null;
  if(!photos.length&&!query.loading)return null;
  const loop=loopGalleryPhotos(photos,visible);
  return <section className="love-gallery" aria-labelledby="love-gallery-title">
    <div className="love-gallery__copy"><p className="love-gallery__eyebrow">The little things</p><h2 id="love-gallery-title">A lot to <em>love.</em></h2><p>A closer look at the things we love.</p><p className="love-gallery__features">Crochet. Flowers. Little joys.<br/>Your everyday moment.</p><a href={import.meta.env.VITE_INSTAGRAM_URL||'https://www.instagram.com/'} target="_blank" rel="noreferrer"><Instagram size={17}/> Follow us <ArrowUpRight size={16}/></a><button className="cx-love-pause" type="button" aria-pressed={paused} onClick={()=>setPaused(value=>!value)}>{paused?<Play size={14}/>:<Pause size={14}/>} {paused?'Play gallery':'Pause gallery'}</button></div>
    <div className="love-gallery__viewport" ref={viewport} aria-label="Mellow Muffin photo gallery">
      {query.loading&&!photos.length?<div className="love-gallery__loading" role="status">Loading the gallery…</div>:<>
        <ul className="bella-promo__sr">{photos.map(photo=><li key={photo.id}>{photo.alt||photo.caption||'Mellow Muffin handmade crochet'}</li>)}</ul>
        <div className="love-gallery__track" aria-hidden="true" style={{transform:`translate3d(-${index*step}px,0,0)`,transition:animate&&!reduced?'transform 800ms cubic-bezier(.22,.61,.36,1)':'none'}}>
          {loop.map((photo,position)=><figure className="love-gallery__photo" key={`${photo.id}:${position}`} style={{width:step||'50%'}}><img src={lovePhotoUrl(photo)} alt="" draggable="false" loading={position<visible?'eager':'lazy'} decoding="async"/>{photo.caption&&<figcaption>{photo.caption}</figcaption>}</figure>)}
        </div>
      </>}
    </div>
  </section>;
}
