import {useEffect,useRef,useState} from 'react';
import {Link,useLocation,useNavigate} from 'react-router-dom';
import {motion,useReducedMotion} from 'framer-motion';
import {ArrowLeft,ArrowRight,ShoppingCart,Gift} from 'lucide-react';
import {toast} from 'sonner';
import {useQuery} from '../hooks/useQuery';
import {useAuth} from '../hooks/useAuth';
import {getActiveCategories} from '../services/catalog';
import {addToCart} from '../services/cart';
import {imageUrl,money} from '../lib/supabase';
import {sellingPrice,hasSale} from '../lib/productPricing';
import ProductPrice from './ProductPrice';
import {isNewArrival} from '../lib/newArrivals.mjs';
import {wardrobeProducts,wardrobeVariant,wardrobeImage,wardrobeColumns,wardrobeStops,wardrobeHero} from '../lib/beautyWardrobe.mjs';
import {ErrorState} from './Feedback';
import '../styles/beauty-wardrobe.css';

const rise={hidden:{opacity:0,y:20},visible:{opacity:1,y:0,transition:{duration:.65,ease:[.22,.61,.36,1]}}};
function CategoryGlyph(){return <Gift size={22} strokeWidth={1.4} aria-hidden="true"/>;}
function WardrobeCard({product,index,reduced,now}){
  const {user,loading:authLoading}=useAuth();
  const navigate=useNavigate(),location=useLocation();
  const [busy,setBusy]=useState(false),inFlight=useRef(false);
  const image=wardrobeImage(product),variant=wardrobeVariant(product);
  async function add(){
    if(authLoading||inFlight.current||!variant||product.price_defined===false||variant.stock<1)return;
    if(!user){navigate(`/login?returnTo=${encodeURIComponent(location.pathname+location.search+'#cosmetics-edit')}`);return;}
    inFlight.current=true;setBusy(true);
    try{await addToCart(variant.id,1);toast.success(`${product.name} added to your bag.`);}
    catch(error){toast.error(error.message||'Could not add this item. Please try again.');}
    finally{inFlight.current=false;setBusy(false);}
  }
  return <motion.article className="bw-card" variants={reduced?undefined:{hidden:{opacity:0,y:24},visible:{opacity:1,y:0,transition:{duration:.5,delay:.2+(index%4)*.08}}}} whileHover={reduced?undefined:{y:-5,transition:{duration:.22}}}>
    <Link className="bw-card__photo" to={`/product/${product.id}`} aria-label={`View ${product.name}`} tabIndex={-1}>
      {image?<img src={imageUrl(image.path)} alt={image.alt||product.name} loading="lazy" decoding="async"/>:<span className="bw-no-photo">Photo coming soon</span>}
      {isNewArrival(product,now)&&<span className="bw-card__badge">New</span>}
    </Link>
    <div className="bw-card__body"><div className="bw-card__info"><h3><Link to={`/product/${product.id}`}>{product.name}</Link></h3><p className="bw-card__price"><ProductPrice product={product}/></p>{!variant&&<span className="bw-card__stock">Sold out</span>}</div>
      <button className="bw-card__add" type="button" onClick={add} disabled={authLoading||busy||!variant||variant.stock<1||product.price_defined===false} aria-busy={busy} aria-label={variant?`Add ${product.name} to cart`:`${product.name} is sold out`} title={variant?`Add ${product.name} · ${[variant.color,variant.size].filter(Boolean).join(' / ')}`:'Sold out'}>{busy?<span aria-hidden="true">…</span>:<ShoppingCart size={19} strokeWidth={1.6}/>}</button>
    </div>
  </motion.article>;
}
export default function HomeCategories({products=[],productQuery}){
  const categories=useQuery(()=>getActiveCategories(false));
  const reduced=useReducedMotion(),viewport=useRef(null),scrollFrame=useRef(0);
  const [categoryId,setCategoryId]=useState('all'),[columns,setColumns]=useState(4),[page,setPage]=useState(0);
  const activeCategories=categories.data||[];
  const selected=activeCategories.some(category=>category.id===categoryId)?categoryId:'all';
  const items=wardrobeProducts(products,selected),hero=products.find(p=>p.name==='Complete Combo')||wardrobeHero(wardrobeProducts(products)),heroImage=wardrobeImage(hero);
  const stops=wardrobeStops(items.length,columns),currentPage=Math.min(page,stops.length-1);
  const productKey=items.map(product=>product.id).join('|');
  const now=new Date();
  useEffect(()=>{
    const node=viewport.current;if(!node)return;
    const measure=()=>setColumns(wardrobeColumns(node.clientWidth));
    measure();const observer=new ResizeObserver(measure);observer.observe(node);
    return()=>{observer.disconnect();cancelAnimationFrame(scrollFrame.current);};
  },[]);
  useEffect(()=>{setPage(0);if(viewport.current)viewport.current.scrollLeft=0;},[selected,productKey,columns]);
  function goTo(index){
    const next=Math.max(0,Math.min(index,stops.length-1)),node=viewport.current;
    setPage(next);if(!node)return;
    const card=node.firstElementChild;if(!card)return;
    const gap=parseFloat(getComputedStyle(node).columnGap)||0;
    node.scrollTo({left:stops[next]*(card.getBoundingClientRect().width+gap),behavior:reduced?'instant':'smooth'});
  }
  function updatePage(){
    cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current=requestAnimationFrame(()=>{
      const node=viewport.current,card=node?.firstElementChild;if(!card)return;
      const gap=parseFloat(getComputedStyle(node).columnGap)||0,step=card.getBoundingClientRect().width+gap;
      const nearest=stops.reduce((best,start,index)=>Math.abs(node.scrollLeft-start*step)<Math.abs(node.scrollLeft-stops[best]*step)?index:best,0);
      setPage(nearest);
    });
  }
  const loading=productQuery?.loading&&!productQuery?.data;
  return <motion.section className="beauty-wardrobe" id="cosmetics-edit" aria-labelledby="bw-title" initial={reduced?false:'hidden'} whileInView="visible" viewport={{once:true,amount:.12}}>
    <div className="bw-hero"><motion.div className="bw-hero__copy" variants={reduced?undefined:rise}>
      <p className="bw-eyebrow">THE GIFT COLLECTION</p><h2 className="bw-title" id="bw-title">Handmade with <em>heart.</em></h2>
      <p className="bw-description">Cuddly plushies, crochet flowers and heartfelt handmade treasures for your favourite people.</p>
      <Link className="bw-shop" to="/shop">Shop All Products <span aria-hidden="true"><ArrowRight size={21} strokeWidth={1.4}/></span></Link>
    </motion.div>
    <motion.div className="bw-hero__art" variants={reduced?undefined:{hidden:{opacity:0,scale:.96},visible:{opacity:1,scale:1,transition:{duration:.8,delay:.1}}}}>
      <div className="bw-blob">{heroImage?<img src={imageUrl(heroImage.path)} alt={`${hero.name} crochet gift`} loading="lazy" decoding="async"/>:<div className="bw-blob__empty" aria-hidden="true"/>}</div>

    </motion.div></div>
    <motion.div className="bw-navigation" variants={reduced?undefined:rise}>
      <div className="bw-categories" role="group" aria-label="Filter products by category">{activeCategories.map(category=><button key={category.id} type="button" className={`bw-category${selected===category.id?' is-selected':''}`} aria-pressed={selected===category.id} aria-controls="bw-products" onClick={()=>setCategoryId(category.id)}><span className="bw-category__icon"><CategoryGlyph slug={category.slug}/></span><span className="bw-category__name">{category.name}</span></button>)}</div>
      <div className="bw-navigation__end"><button className={`bw-all${selected==='all'?' is-selected':''}`} type="button" aria-pressed={selected==='all'} onClick={()=>setCategoryId('all')}>All products</button><div className="bw-arrows" aria-label="Product carousel controls"><button type="button" onClick={()=>goTo(currentPage-1)} disabled={currentPage===0||!items.length} aria-label="Previous products" aria-controls="bw-products"><ArrowLeft size={21} strokeWidth={1.5}/></button><button type="button" onClick={()=>goTo(currentPage+1)} disabled={currentPage>=stops.length-1||!items.length} aria-label="Next products" aria-controls="bw-products"><ArrowRight size={21} strokeWidth={1.5}/></button></div></div>
    </motion.div>
    {categories.error&&<div className="bw-inline-error"><ErrorState error={categories.error} retry={categories.refresh}/></div>}
    {productQuery?.error&&<div className="bw-inline-error"><ErrorState error={productQuery.error} retry={productQuery.refresh}/></div>}
    <div className="bw-carousel-shell"><motion.div className="bw-products" id="bw-products" role="region" aria-label="Handmade crochet gifts" aria-roledescription="carousel" ref={viewport} onScroll={updatePage} style={{'--bw-columns':columns}} key="wardrobe-carousel">{items.map((product,index)=><WardrobeCard key={`${selected}:${product.id}`} product={product} index={index} reduced={reduced} now={now}/>)}</motion.div></div>
    {loading?<p className="bw-empty" role="status">Opening the beauty wardrobe…</p>:!items.length&&!productQuery?.error&&<p className="bw-empty">More handmade favourites are on their way. <Link to="/shop">Explore all products</Link></p>}
    <div className="bw-pagination" aria-label="Product carousel pages">{items.length>0&&stops.map((start,index)=><button key={start} className={index===currentPage?'is-current':''} type="button" onClick={()=>goTo(index)} aria-label={`Show products ${start+1} to ${Math.min(start+columns,items.length)}`} aria-current={index===currentPage?'true':undefined}><span/></button>)}</div>
    <p className="bw-status" role="status" aria-live="polite">{items.length?`${selected==='all'?'All products':activeCategories.find(category=>category.id===selected)?.name}: ${items.length} ${items.length===1?'product':'products'}. Page ${currentPage+1} of ${stops.length}.`:''}</p>
  </motion.section>;
}
