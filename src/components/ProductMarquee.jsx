import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import {movingProductRows} from '../lib/movingProductRows.mjs';
import {setupProductEntrance} from '../lib/productEntrance';
import {imageUrl} from '../lib/supabase';
import ProductPrice from './ProductPrice';
export default function ProductMarquee({query}){
 const [filter,setFilter]=useState('All'),stage=useRef(null);
 const all=query.data||[],categories=['All',...new Set(all.map(p=>p.categories?.name).filter(Boolean))];
 const products=all.filter(p=>p.status==='published'&&(filter==='All'||p.categories?.name===filter));
 const productKey=products.map(p=>p.id).join('|');
 useEffect(()=>{if(stage.current)return setupProductEntrance(stage.current,window,document,'.mm-loop-card');},[productKey,filter]);
 return <section className="mm-loop-section"><div className="mm-section-inner"><div className="mm-heading"><div><p className="mm-eyebrow">THE HANDMADE CORNER</p><h2>Find your next <em>obsession.</em></h2></div><Link className="mm-link" to="/shop">See all products<ArrowUpRight size={17}/></Link></div><div className="mm-loop-toolbar"><div className="mm-tabs" aria-label="Filter products">{categories.map(name=><button type="button" key={name} aria-pressed={name===filter} onClick={()=>setFilter(name)}>{name}</button>)}</div></div></div><div ref={stage} className="mm-loop-stage" key={filter}>{movingProductRows(products).map((items,row)=><div className="mm-loop-row" key={row} aria-label={`Product row ${row+1}`}><div className="mm-loop-track">{[0,1].map(copy=><div className="mm-loop-group" key={copy} aria-hidden={copy===1||undefined} inert={copy===1||undefined}>{items.map((p,i)=><Link key={`${p.id}-${i}`} to={`/product/${p.id}`} className="mm-loop-card"><div className="mm-loop-photo"><img src={imageUrl([...(p.product_images||[])].sort((a,b)=>(a.position||0)-(b.position||0))[0]?.path)} alt={p.name} loading="lazy"/><span>{p.categories?.name||'Handmade crochet'}</span><span className="mm-circle"><ArrowUpRight size={18}/></span></div><div className="mm-loop-info"><h3>{p.name}</h3><ProductPrice product={p}/></div></Link>)}</div>)}</div></div>)}</div></section>;
}
