import {useEffect,useMemo,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowLeft,ArrowRight,ArrowUpRight,Flower2,Gift,Heart,Star} from 'lucide-react';
import {useProducts} from '../hooks/useProducts';
import {previewCategories} from '../lib/previewCatalog';
import {backendConfigured,imageUrl} from '../lib/supabase';
import {getNewArrivals} from '../lib/newArrivals.mjs';
import {attachPurchaseCounts} from '../services/productPurchaseStats';
import ProductPrice from '../components/ProductPrice';
import ProductMarquee from '../components/ProductMarquee';
import MellowInstagram from '../components/MellowInstagram';
import '../styles/mellow-home.css';
const firstPhoto=p=>imageUrl([...(p?.product_images||[])].sort((a,b)=>(a.position||0)-(b.position||0))[0]?.path);
const photoByName=(products,name)=>firstPhoto(products.find(p=>p.name.toLowerCase().includes(name))||products[0]);
function Heading({eyebrow,title,accent,to='/shop',link='See all',description}){
 return <div className="mm-heading"><div>{eyebrow&&<p className="mm-eyebrow">{eyebrow}</p>}<h2>{title} <em>{accent}</em></h2>{description&&<p className="mm-heading-description">{description}</p>}</div><Link className="mm-link" to={to}>{link}<ArrowUpRight size={17}/></Link></div>;
}
function Hero(){
 const video=useRef(null);
 useEffect(()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)video.current?.pause();},[]);
 return <section className="mm-hero" aria-labelledby="mellow-hero-title"><div className="mm-hero-media"><video ref={video} autoPlay muted playsInline loop preload="metadata" poster="/assets/video/handmade-gifts-poster.webp" aria-label="Mellow Muffin hero video"><source src="/assets/video/mellow-muffin-hero.mp4" type="video/mp4"/></video></div><div className="mm-hero-copy"><p className="mm-eyebrow"><Star size={15}/> A LITTLE THOUGHT. A LOT OF LOVE.</p><h1 id="mellow-hero-title">Little stitches.<br/><em>Big feelings.</em></h1><p className="mm-hero-description">Forever flowers, cuddly crochet friends and thoughtful little gifts — made for the people you love.</p><div className="mm-hero-trust"><span>Made with love</span><span>Stitched with care</span></div><div className="mm-hero-actions"><Link className="mm-button" to="/shop">Explore the collection <Heart size={18}/></Link><Link className="mm-link" to="/custom-gift">Make it personal <ArrowUpRight size={17}/></Link></div></div><Link className="mm-hero-footnote" to="/shop">FIND THEIR PERFECT LITTLE GIFT <ArrowUpRight size={15}/></Link></section>;
}
function Categories({products}){
 const map={'crochet-flowers':'pink floral crochet lily','crochet-dolls':'blue dress crochet','crochet-plushies':'white crochet bunny plush','crochet-accessories':'assorted crochet character keychains','baby-crochet-toys':'mini crochet teddy bear','crochet-bags':'purple and pink crochet','diy-crochet-kits':'diy crochet starter'};
 const categories=previewCategories.map(category=>({
   ...category,count:products.filter(product=>product.category_id===category.id).length,
 })).filter(category=>category.count>0);
 return <section className="mm-category-section"><div className="mm-section-inner"><Heading eyebrow="FIND YOUR HAPPY PLACE" title="Explore the" accent="unexpected." to="/collections" link="View all collections" description="Browse handmade flowers, plushies, dolls and more."/></div><div className="mm-category-window"><div className="mm-category-track">{[0,1].map(copy=><div className="mm-category-group" key={copy} aria-hidden={copy===1||undefined} inert={copy===1||undefined}>{categories.map(c=><Link className="mm-category-card" to={c.is_accessory?`/accessories/${c.slug}`:`/collections/${c.slug}`} key={c.id}><div className="mm-category-portrait"><img src={photoByName(products,map[c.slug]||'')} alt="" loading="lazy"/></div><div className="mm-category-caption"><div><h3>{c.name}</h3><p>{c.count} {c.count===1?"product":"products"}</p></div><span className="mm-circle"><ArrowUpRight size={18}/></span></div></Link>)}</div>)}</div></div></section>;
}
function ProductCard({product}){return <article className="mm-product-card"><Link className="mm-product-photo" to={`/product/${product.id}`} aria-label={`View ${product.name}`}><img src={firstPhoto(product)} alt={product.name} loading="lazy"/><span className="mm-photo-label">{product.categories?.name||'Handmade crochet'}</span></Link><div className="mm-product-info"><h3><Link to={`/product/${product.id}`}>{product.name}</Link></h3><div><ProductPrice product={product}/><Link className="mm-circle" to={`/product/${product.id}`} aria-label={`Discover ${product.name}`}><ArrowUpRight size={18}/></Link></div></div></article>;}
function ProductRail({products,label}){
 const rail=useRef(null);
 function scroll(direction){const e=rail.current;e.scrollBy({left:direction*(e.clientWidth+24),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
 return <><div className="mm-rail-controls"><span>Scroll to discover more</span><div><button type="button" onClick={()=>scroll(-1)} aria-label={`Previous ${label}`}><ArrowLeft size={19}/></button><button type="button" onClick={()=>scroll(1)} aria-label={`Next ${label}`}><ArrowRight size={19}/></button></div></div><div className="mm-product-rail" ref={rail} role="region" aria-label={label} tabIndex={0}>{products.map(p=><ProductCard product={p} key={p.id}/>)}</div></>;
}
function NewArrivals({products}){
 const arrivals=getNewArrivals(products);
 return <section className="mm-favourites"><div className="mm-section-inner">
   <Heading eyebrow="THE MELLOW EDIT" title="New" accent="Arrivals" link="See all products"/>
   {arrivals.length?<ProductRail products={arrivals.slice(0,12)} label="New arrivals"/>:<p role="status">Check back soon for new arrivals.</p>}
 </div></section>;
}
function BestSellers({products}){
 const [rankings,setRankings]=useState(null);
 useEffect(()=>{
   if(!backendConfigured)return;
   let active=true;
   attachPurchaseCounts(products).then(items=>{
     if(active)setRankings({products,items:items.filter(item=>item.purchase_count>0)
       .sort((a,b)=>b.purchase_count-a.purchase_count)});
   });
   return ()=>{active=false;};
 },[products]);
 const ranked=rankings?.products===products?rankings.items:[];
 const picks=ranked.length?ranked:products.filter(product=>product.featured);
 return <section className="mm-bestsellers"><div className="mm-section-inner">
   <Heading title="Best" accent="Sellers" link="See all products"/>
   {picks.length?<>
     {!ranked.length&&<p className="mm-picks-label">Featured picks</p>}
     <ProductRail products={picks.slice(0,12)} label={ranked.length?'Best sellers':'Featured picks'}/>
   </>:<p role="status">Best sellers will appear here as orders come in.</p>}
 </div></section>;
}
export default function Home(){
 const query=useProducts();
 const products=useMemo(()=> (query.data||[]).filter(p=>p.status==='published'),[query.data]);
 return <div className="mm-home"><Hero/><div className="mm-benefits"><span><Heart size={17}/> Every stitch made with care</span><span><Flower2 size={17}/> Blooms that never wilt</span><span><Gift size={17}/> Gifts worth remembering</span></div>{products.length?<><Categories products={products}/><ProductMarquee query={query}/><NewArrivals products={products}/><BestSellers products={products}/></>:<div className="mm-section-inner" role="status"><p>{query.error?'The collection could not load. Please try again.':'Unwrapping our handmade collection…'}</p>{query.error&&<button className="mm-button" onClick={query.refresh}>Try again</button>}</div>}<MellowInstagram/></div>;
}
