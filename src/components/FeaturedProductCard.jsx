import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import {backendConfigured,imageUrl,money} from '../lib/supabase';
import {sellingPrice} from '../lib/productPricing';
import ProductPrice from './ProductPrice';
const finishes=['STITCHED WITH LOVE','ONE-OF-A-KIND JOY','SOFT LITTLE SURPRISES','A LITTLE HANDMADE MAGIC'];
export default function FeaturedProductCard({product,index=0,newArrival=false}){
  const variants=product.product_variants||[];
  const image=[...(product.product_images||[])].sort((a,b)=>(a.position||0)-(b.position||0))[0];
  const tones=['rose','blue','lilac','peach'];
  return <Link className={`cx-shade-card cx-shade-card--${tones[index%4]}`} to={`/product/${product.id}`} aria-label={`View ${product.name}`}>
    <div className="cx-shade-card__top"><span>{newArrival?'✦ NEW ARRIVAL':'THE COLOUR FILES'}</span><span>No. {String(index+1).padStart(2,'0')}</span></div>
    <div className="cx-shade-card__photo"><img src={imageUrl(image?.path)} alt={image?.alt||product.name} loading="lazy" decoding="async"/><span className="cx-shade-card__label">{product.categories?.name||'Handmade crochet'}</span><span className="cx-shade-card__sticker" aria-hidden="true">made<br/><em>with love.</em></span></div>
    <div className="cx-shade-card__body"><p className="cx-shade-card__note">{finishes[index%4]}</p><h3>{product.name}</h3><div className="cx-shade-card__swatches">{variants.slice(0,5).map(v=><span key={v.id} title={v.color} style={{backgroundColor:v.color_hex||'#b86b84'}}/>)}<small>{variants[0]?.color}{variants[0]?.size?` · ${variants[0].size}`:''}</small></div><div className="cx-shade-card__bottom"><span><ProductPrice product={product}/></span><span className="cx-shade-card__explore">Take a look <span><ArrowUpRight size={18}/></span></span></div></div>
  </Link>;
}
