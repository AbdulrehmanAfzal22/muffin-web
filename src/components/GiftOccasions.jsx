import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import {imageUrl} from '../lib/supabase';

const occasions=[
 {number:'01',title:'Sweet celebrations',copy:'A birthday worth remembering.',preferred:'Crochet Doll Pair Set',category:'crochet-dolls',to:'/custom-gift',action:'Build a birthday gift'},
 {number:'02',title:'A bouquet that lasts',copy:'For your favourite person.',preferred:'Pink Floral Crochet Lily Bouquet',category:'crochet-flowers',to:'/collections',action:'Explore collections'},
 {number:'03',title:'Cute little surprises',copy:'No occasion needed.',preferred:'White Bunny in Pink Overalls',category:'crochet-plushies',to:'/shop',action:'Find a little surprise'},
];
export default function GiftOccasions({products=[]}){
 const used=new Set();
 const available=products.filter(p=>p.status==='published'&&p.product_images?.some(i=>i.path));
 const items=occasions.map(item=>{
  const product=available.find(p=>!used.has(p.id)&&p.name===item.preferred)||available.find(p=>!used.has(p.id)&&p.categories?.slug===item.category);
  if(!product)return null;used.add(product.id);
  const photo=[...product.product_images].sort((a,b)=>(a.position||0)-(b.position||0)).find(i=>i.path);
  return {...item,product,photo};
 }).filter(Boolean);
 if(!items.length)return null;
 return <section className="gift-occasions" aria-labelledby="gift-occasions-title">
  <header className="gift-edit-heading"><div><p className="gifts-kicker">A REASON TO GIVE</p><h2 id="gift-occasions-title">For every <em>moment.</em></h2></div><Link to="/shop">Explore the edit <ArrowUpRight size={18}/></Link></header>
  <div className="gift-occasions__grid">{items.map(item=><Link className="occasion-card" to={item.to} key={item.number}>
   <div className="occasion-card__photo"><span className="occasion-card__number">{item.number}</span><img src={imageUrl(item.photo.path)} alt={item.photo.alt||item.product.name} loading="lazy" decoding="async"/><span className="occasion-card__arrow"><ArrowUpRight size={22}/></span></div>
   <div className="occasion-card__copy"><h3>{item.title}</h3><p>{item.copy}</p><span>{item.action} <ArrowUpRight size={14}/></span></div>
  </Link>)}</div>
 </section>;
}
