import {sectionProductImage} from '../lib/homePhotography';
import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import {money,backendConfigured} from '../lib/supabase';
import {sellingPrice} from '../lib/productPricing';
import ProductPrice from './ProductPrice';
export default function NewArrivalCard({product,index=0}){
 const image=[...(product.product_images||[])].sort((a,b)=>(a.position||0)-(b.position||0))[0];
 return <Link className="cx-drop-card" to={`/product/${product.id}`} aria-label={`Discover ${product.name}`} style={{'--drop-accent':index%2?'#E5E4E2':'#C7B5A5'}}>
  <div className="cx-drop-card__image"><img src={sectionProductImage(product,'arrivals',index)} alt={image?.alt||product.name} loading="lazy"/><span className="cx-drop-card__new">New arrival</span></div>
  <div className="cx-drop-card__details"><p>{product.categories?.name||'Handmade crochet'}</p><h3>{product.name}</h3><div><strong><ProductPrice product={product}/></strong><span className="cx-drop-card__arrow"><ArrowUpRight size={20}/></span></div></div>
 </Link>;
}
