import {Link} from 'react-router-dom';
import {motion,useReducedMotion} from 'framer-motion';
import {ArrowUpRight,Gift} from 'lucide-react';
import {categoryImageUrl,imageUrl} from '../lib/supabase';
import '../styles/collection-portraits.css';

const AnimatedCategory=motion.create(Link);
export default function CategoryCards({categories=[],products=[],limit,compact=false}){
 const reduced=useReducedMotion();
 const ordered=[...categories].sort((a,b)=>(a.display_order||0)-(b.display_order||0)||a.name.localeCompare(b.name));
 const visible=limit===undefined?ordered:ordered.slice(0,limit);
 return <div className={`collection-portraits${compact?' collection-portraits--compact':''}`}>{visible.map((category,index)=>{
  const items=products.filter(p=>p.category_id===category.id&&p.status==='published');
  const photo=items.flatMap(p=>[...(p.product_images||[])].sort((a,b)=>(a.position||0)-(b.position||0))).find(p=>p.path);
  const src=category.image_path?categoryImageUrl(category.image_path):photo?.path?imageUrl(photo.path):null;
  const base=category.is_accessory?'/accessories':'/collections';
  return <AnimatedCategory key={category.id} to={`${base}/${encodeURIComponent(category.slug)}`} className="collection-portrait" aria-label={`Shop ${category.name}`} initial={reduced?false:{opacity:0,y:14}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{duration:.45,delay:reduced?0:(index%6)*.06}}>
   <span className="collection-portrait__ring"><span className="collection-portrait__image">{src?<img src={src} alt={category.image_alt||photo?.alt||category.name} loading="lazy" decoding="async"/>:<Gift size={40} strokeWidth={1}/>}</span><span className="collection-portrait__arrow" aria-hidden="true"><ArrowUpRight size={17}/></span></span>
   <h3>{category.name}</h3><span className="collection-portrait__count">{items.length} {items.length===1?'product':'products'}</span>
  </AnimatedCategory>;
 })}</div>;
}
