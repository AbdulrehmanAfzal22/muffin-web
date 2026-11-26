import {sellingPrice} from './productPricing.js';
import {isNewArrival} from './newArrivals.mjs';
export const hasCatalogPrice=product=>product.price_defined!==false&&Number.isFinite(Number(product.price_cents))&&Number(product.price_cents)>0;
export function filterCatalog(products,params,now=Date.now()){
 const text=(params.get('q')||'').trim().toLowerCase();
 const max=params.get('max');
 const maximum=max!==null&&max!==''&&Number.isFinite(Number(max))&&Number(max)>=0?Number(max)*100:null;
 return products.filter(product=>{
  if(params.get('arrival')==='new'&&!isNewArrival(product,now))return false;
  if(text&&!`${product.name||''} ${product.description||''}`.toLowerCase().includes(text))return false;
  if(params.get('category')&&product.category_id!==params.get('category'))return false;
  if(maximum!==null&&(!hasCatalogPrice(product)||sellingPrice(product)>maximum))return false;
  const variantFilter=params.get('color')||params.get('size')||params.get('stock');
  return !variantFilter||(product.product_variants||[]).some(v=>v.active&&(!params.get('color')||v.color===params.get('color'))&&(!params.get('size')||v.size===params.get('size'))&&(!params.get('stock')||v.stock>0));
 }).sort((a,b)=>{
  if(params.get('sort')==='name')return a.name.localeCompare(b.name);
  if(['price-low','price-high'].includes(params.get('sort'))){
   if(hasCatalogPrice(a)!==hasCatalogPrice(b))return hasCatalogPrice(a)?-1:1;
   if(!hasCatalogPrice(a))return a.name.localeCompare(b.name);
   return params.get('sort')==='price-low'?sellingPrice(a)-sellingPrice(b):sellingPrice(b)-sellingPrice(a);
  }
  return (Date.parse(b.created_at)||0)-(Date.parse(a.created_at)||0);
 });
}
