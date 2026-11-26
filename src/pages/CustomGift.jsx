import {useEffect,useRef,useState} from 'react';
import {useNavigate,Link} from 'react-router-dom';
import {Gift,Minus,Plus,Check,ArrowRight} from 'lucide-react';
import {toast} from 'sonner';
import {useProducts} from '../hooks/useProducts';
import {useAuth} from '../hooks/useAuth';
import {backendConfigured,imageUrl,money} from '../lib/supabase';
import {sellingPrice} from '../lib/productPricing';
import {giftTotal} from '../lib/customGift.mjs';
import {addCustomGift} from '../services/customGifts';
import {uuid} from '../lib/uuid';
import {ErrorState,Loading} from '../components/Feedback';
import {usePageMetadata} from '../hooks/usePageMetadata';
const draftKey='cosmetics-custom-gift-draft';
function draft(){try{const value=JSON.parse(sessionStorage.getItem(draftKey)||'{}');return {selection:value.selection&&typeof value.selection==='object'&&!Array.isArray(value.selection)?value.selection:{},message:typeof value.message==='string'?value.message.slice(0,400):'',id:/^[a-f0-9-]{36}$/i.test(value.id||'')?value.id:undefined};}catch{return {};}}
export default function CustomGift(){
 const query=useProducts(),{user}=useAuth(),navigate=useNavigate();
 const [saved]=useState(draft),[selection,setSelection]=useState(()=>saved.selection||{}),[message,setMessage]=useState(()=>saved.message||''),[search,setSearch]=useState(''),[category,setCategory]=useState('All'),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const requestId=useRef(saved.id||uuid()),lock=useRef(false);
 usePageMetadata({title:'Create your custom gift',description:'Choose products and build a personal Mellow Muffin gift.'});
 useEffect(()=>{try{sessionStorage.setItem(draftKey,JSON.stringify({selection,message,id:requestId.current}));}catch{}},[selection,message]);
 const products=query.data||[];
 const lines=products.flatMap(product=>(product.product_variants||[]).filter(v=>selection[v.id]>0).map(variant=>({product,variant,quantity:selection[variant.id]})));
 const quantity=lines.reduce((sum,line)=>sum+line.quantity,0),total=giftTotal(lines);
 const invalid=lines.length>30||lines.some(line=>!line.variant.active||line.variant.stock<line.quantity)||Object.keys(selection).some(id=>selection[id]>0&&!lines.some(line=>line.variant.id===id));
 function change(variant,delta){setSelection(current=>{const next={...current};const value=Math.max(0,Math.min(99,variant.stock,(next[variant.id]||0)+delta));if(value)next[variant.id]=value;else delete next[variant.id];return next;});requestId.current=uuid();setError('');}
 async function submit(){
  if(lock.current||!lines.length||invalid)return;
  if(!backendConfigured){setError('Gift checkout becomes available when the Mellow Muffin store is connected. You can explore and customise your selection here.');return;}
  if(!user){navigate('/login?returnTo=%2Fcustom-gift');return;}
  lock.current=true;setBusy(true);setError('');
  try{await addCustomGift({id:requestId.current,items:lines.map(line=>({variant_id:line.variant.id,quantity:line.quantity})),message});sessionStorage.removeItem(draftKey);toast.success('Your custom gift is in your bag.');navigate('/cart');}
  catch(e){setError(e.message);query.refresh();}finally{lock.current=false;setBusy(false);}
 }
 if(query.loading&&!query.data)return <Loading label="Unwrapping the gift collection…"/>;
 if(query.error)return <ErrorState error={query.error} retry={query.refresh}/>;
 const categories=['All',...new Set(products.map(p=>p.categories?.name).filter(Boolean))];
 const filtered=products.filter(p=>(category==='All'||p.categories?.name===category)&&p.name.toLowerCase().includes(search.toLowerCase()));
 return <div className="page cx-gift-builder"><header><div><p className="cx-eyebrow">THE GIFTING ATELIER / MADE PERSONAL</p><h1>A gift only<br/><em>you could give.</em></h1><p>Choose their favourites, leave a little love, and turn a collection of colours into one thoughtful gift.</p></div><ol className="cx-builder-steps"><li className={quantity?"is-complete":"is-current"}><span>01</span>Pick the products</li><li className={message?"is-complete":""}><span>02</span>Make it personal</li><li><span>03</span>Add your gift to bag</li></ol></header><div className="cx-gift-builder__layout"><section aria-label="Choose gift products"><div className="cx-gift-filters"><label>Find a product<input type="search" placeholder="Search the collection" value={search} onChange={e=>setSearch(e.target.value)}/></label><label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(name=><option key={name}>{name}</option>)}</select></label></div><div className="cx-gift-products">{filtered.map(product=><article className="cx-gift-product" key={product.id}><Link to={`/product/${product.id}`}><img src={imageUrl(product.product_images?.[0]?.path)} alt={product.name} loading="lazy"/></Link><div><h2>{product.name}</h2><p>{product.price_defined===false?'Price on request':money(sellingPrice(product))+' each'}</p>{(product.product_variants||[]).filter(v=>v.active).map(variant=><div className="cx-gift-variant" key={variant.id}><span><i style={{backgroundColor:variant.color_hex}}/>{variant.color} · {variant.size}{!variant.stock&&' · Sold out'}</span><div><button type="button" disabled={busy||!selection[variant.id]} onClick={()=>change(variant,-1)} aria-label={`Remove one ${product.name}, ${variant.color}, ${variant.size}`}><Minus size={13}/></button><output aria-live="polite">{selection[variant.id]||0}</output><button type="button" disabled={busy||product.price_defined===false||!variant.stock||(selection[variant.id]||0)>=Math.min(99,variant.stock)} onClick={()=>change(variant,1)} aria-label={`Add one ${product.name}, ${variant.color}, ${variant.size}`}><Plus size={13}/></button></div></div>)}</div></article>)}</div>{!filtered.length&&<p>No products match this search.</p>}</section><aside className="cx-gift-summary"><span className="cx-gift-summary__label"><Gift size={17}/> YOUR ONE-OF-A-KIND EDIT</span><h2>Your gift, assembled.</h2><div className="cx-gift-tray" aria-label="Selected gift products">{lines.length?lines.map(line=><div key={line.variant.id}><img src={imageUrl(line.product.product_images?.[0]?.path)} alt={line.product.name}/><span>×{line.quantity}</span></div>):<><span/><span/><span/></>}</div>{Object.keys(selection).length>0&&<button className="cx-gift-reset" type="button" disabled={busy} onClick={()=>{setSelection({});requestId.current=uuid();setError('');}}>Clear selection</button>}<p>{quantity} {quantity===1?'product':'products'} chosen</p>{lines.length?<ul>{lines.map(line=><li key={line.variant.id}><span>{line.product.name}<small>{line.variant.color} · {line.variant.size} × {line.quantity}</small></span><b>{money(sellingPrice(line.product)*line.quantity)}</b></li>)}</ul>:<div className="cx-gift-empty">A little empty for now.<br/>Choose something lovely from the collection.</div>}<label>Gift message (optional)<textarea maxLength={400} value={message} onChange={e=>{setMessage(e.target.value);requestId.current=uuid();}} disabled={busy} placeholder="A little note for someone special…"/></label><div className="cx-gift-total"><span>Gift total</span><strong>{money(total)}</strong></div><small>Product prices added together. No extra gift fee.</small>{invalid&&<p role="alert">Choose up to 30 available product options. Clear the selection if a chosen product is no longer listed.</p>}{error&&<p role="alert">{error}</p>}<button className="cx-gift-submit" type="button" onClick={submit} disabled={busy||!lines.length||invalid}>{busy?'Adding your gift…':user?'Add custom gift to bag':'Continue with this gift'} <ArrowRight size={17}/></button><span className="cx-gift-check"><Check size={13}/> Saved together as a custom gift</span></aside></div></div>;
}
