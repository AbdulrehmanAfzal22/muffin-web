import {useEffect,useRef,useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {motion,useReducedMotion} from 'framer-motion';
import {ArrowLeft,ArrowRight,Gift,Check,Plus} from 'lucide-react';
import {toast} from 'sonner';
import {imageUrl,money} from '../lib/supabase';
import {sellingPrice} from '../lib/productPricing';
import ProductPrice from './ProductPrice';
import {wardrobeProducts,wardrobeVariant,wardrobeImage,wardrobeColumns,wardrobeStops} from '../lib/beautyWardrobe.mjs';
import {ErrorState} from './Feedback';
import {uuid} from '../lib/uuid';
import '../styles/gift-bundle.css';
import '../styles/gift-atelier.css';

const rise={hidden:{opacity:0,y:18},visible:{opacity:1,y:0,transition:{duration:.65,ease:[.22,.61,.36,1]}}};
function GiftPick({product,index,reduced,selected,onToggle}){
  const image=wardrobeImage(product),variant=wardrobeVariant(product);
  return <motion.article className="ga-card" variants={reduced?undefined:{hidden:{opacity:0,y:20},visible:{opacity:1,y:0,transition:{duration:.5,delay:.12+(index%4)*.07}}}} whileHover={reduced?undefined:{y:-5,transition:{duration:.2}}}>
    <Link className="ga-card__photo" to={`/product/${product.id}`} aria-label={`View ${product.name}`} tabIndex={-1}>{image?<img src={imageUrl(image.path)} alt={image.alt||product.name} loading="lazy" decoding="async"/>:<span>Photo coming soon</span>}</Link>
    <div className="ga-card__body"><div><h4><Link to={`/product/${product.id}`}>{product.name}</Link></h4><p><ProductPrice product={product}/></p>{!variant&&<small>Sold out</small>}</div><button type="button" className="ga-bag" aria-label={variant?`${selected?'Remove':'Select'} ${product.name} ${selected?'from':'for'} gift`:`${product.name} is sold out`} aria-pressed={selected} disabled={!variant||variant.stock<1||product.price_defined===false} onClick={()=>onToggle(variant.id)}>{selected?<Check size={18}/>:<Plus size={18}/>}</button></div>
  </motion.article>;
}
export default function GiftSection({products=[],productQuery}){
  const navigate=useNavigate();
  const [selected,setSelected]=useState([]);
  const reduced=useReducedMotion(),viewport=useRef(null),frame=useRef(0);
  const [columns,setColumns]=useState(4),[page,setPage]=useState(0);
  const items=wardrobeProducts(products),stops=wardrobeStops(items.length,columns),current=Math.min(page,stops.length-1),productKey=items.map(p=>p.id).join('|');
  useEffect(()=>{const node=viewport.current;if(!node)return;const measure=()=>setColumns(wardrobeColumns(node.clientWidth));measure();const observer=new ResizeObserver(measure);observer.observe(node);return()=>{observer.disconnect();cancelAnimationFrame(frame.current);};},[]);
  useEffect(()=>{setPage(0);if(viewport.current)viewport.current.scrollLeft=0;},[columns,productKey]);
  const available=items.filter(product=>selected.includes(wardrobeVariant(product)?.id));
  const selectedIds=available.map(product=>wardrobeVariant(product).id);
  const selectionTotal=available.reduce((sum,product)=>sum+sellingPrice(product),0);
  function toggle(id){setSelected(current=>current.includes(id)?current.filter(value=>value!==id):[...current,id]);}
  function buildSelection(){
    if(!selectedIds.length)return;
    try{
      let draft={};try{draft=JSON.parse(sessionStorage.getItem('cosmetics-custom-gift-draft')||'{}')||{};}catch{draft={};}
      const selection={...(draft.selection||{})};selectedIds.forEach(id=>{selection[id]=Math.max(1,Number(selection[id])||1);});
      sessionStorage.setItem('cosmetics-custom-gift-draft',JSON.stringify({...draft,id:draft.id||uuid(),selection}));
      navigate('/custom-gift');
    }catch{toast.error('Your browser could not save the gift selection. Please allow site storage and try again.');}
  }
  function goTo(index){const next=Math.max(0,Math.min(index,stops.length-1)),node=viewport.current,card=node?.firstElementChild;setPage(next);if(card){const step=card.getBoundingClientRect().width+(parseFloat(getComputedStyle(node).columnGap)||0);node.scrollTo({left:stops[next]*step,behavior:reduced?'instant':'smooth'});}}
  function onScroll(){cancelAnimationFrame(frame.current);frame.current=requestAnimationFrame(()=>{const node=viewport.current,card=node?.firstElementChild;if(!card)return;const step=card.getBoundingClientRect().width+(parseFloat(getComputedStyle(node).columnGap)||0);setPage(stops.reduce((best,start,index)=>Math.abs(node.scrollLeft-start*step)<Math.abs(node.scrollLeft-stops[best]*step)?index:best,0));});}
  return <motion.section className="gift-atelier" id="gifting-atelier" aria-labelledby="ga-title" initial={reduced?false:'hidden'} whileInView="visible" viewport={{once:true,amount:.12}}>
    <div className="ga-hero">
      <motion.div className="ga-hero__photo" variants={reduced?undefined:{hidden:{opacity:0,scale:1.025},visible:{opacity:1,scale:1,transition:{duration:.9}}}}><img src="/assets/gift-atelier-v1.webp" width="1688" height="941" alt="Open cream gift box with a rose gloss, golden oil, lip-care jar and a personal gift note" loading="lazy" decoding="async"/></motion.div>
      <svg className="ga-curve" viewBox="0 0 600 500" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H475C550 110 445 205 493 330C520 410 555 460 600 500H0Z"/></svg>
      <div className="ga-hero__copy"><motion.p className="ga-label" variants={reduced?undefined:rise}><Gift size={17} strokeWidth={1.3}/> CREATE SOMETHING PERSONAL</motion.p><motion.h2 id="ga-title" variants={reduced?undefined:rise}><span>Made</span><em>for them.</em><span>By you.</span></motion.h2><motion.div variants={reduced?undefined:{...rise,visible:{...rise.visible,transition:{duration:.65,delay:.18}}}}><Link className="ga-cta" to="/custom-gift">Build a Custom Gift <ArrowRight size={18} strokeWidth={1.4}/></Link></motion.div></div>
      <div className="ga-seal" aria-label="Beauty makes beautiful moments"><span>GIVE MORE<br/>THAN A<br/>GIFT</span></div>
    </div>
    <div className="ga-picks"><motion.div className="ga-picks__heading" variants={reduced?undefined:rise}><h3>Make their day</h3><Link to="/shop">View all products <ArrowRight size={17} strokeWidth={1.4}/></Link></motion.div>
      <p className="ga-picks-hint">Choose your favourites to create one personal gift.</p>
      {productQuery?.error&&<ErrorState error={productQuery.error} retry={productQuery.refresh}/>}
      <div className="ga-carousel"><button className="ga-arrow ga-arrow--prev" type="button" aria-label="Previous gift picks" aria-controls="ga-products" onClick={()=>goTo(current-1)} disabled={current===0||!items.length}><ArrowLeft size={20} strokeWidth={1.4}/></button>
        <div className="ga-products" ref={viewport} id="ga-products" role="region" aria-roledescription="carousel" aria-label="Popular gift products" onScroll={onScroll} style={{'--ga-columns':columns}}>{items.map((product,index)=><GiftPick key={product.id} product={product} index={index} reduced={reduced} selected={selectedIds.includes(wardrobeVariant(product)?.id)} onToggle={toggle}/>)}</div>
        <button className="ga-arrow ga-arrow--next" type="button" aria-label="Next gift picks" aria-controls="ga-products" onClick={()=>goTo(current+1)} disabled={current===stops.length-1||!items.length}><ArrowRight size={20} strokeWidth={1.4}/></button></div>
      {productQuery?.loading&&!productQuery?.data?<p className="ga-empty" role="status">Finding your next thoughtful gift…</p>:!items.length&&!productQuery?.error&&<p className="ga-empty">Gift favourites are on their way. <Link to="/shop">Explore all products</Link></p>}
      <div className="ga-selection" aria-live="polite"><p>{selectedIds.length?`${selectedIds.length} products selected · ${money(selectionTotal)}`:"All your chosen products, packed as one gift."}</p><div className="ga-selection__actions">{selectedIds.length>0&&<><button className="ga-clear" type="button" onClick={()=>setSelected([])}>Clear</button><button type="button" onClick={buildSelection}><Gift size={17}/> Build this gift <ArrowRight size={17}/></button></>}{!selectedIds.length&&<Link to="/custom-gift">Explore gift builder <ArrowRight size={17}/></Link>}</div></div>
      <div className="ga-pagination" aria-label="Gift product pages">{items.length>0&&stops.map((start,index)=><button key={start} type="button" className={index===current?'is-current':''} aria-label={`Show gift products ${start+1} to ${Math.min(start+columns,items.length)}`} aria-current={index===current?'true':undefined} onClick={()=>goTo(index)}><span/></button>)}</div>
      <p className="ga-sr" role="status" aria-live="polite">{items.length?`Gift products: page ${current+1} of ${stops.length}.`:''}</p>
    </div>
  </motion.section>;
}
