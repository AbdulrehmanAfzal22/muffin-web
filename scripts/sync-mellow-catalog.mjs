/**
 * Run ONLY after creating a NEW Supabase project named mellow in the Hidayah
 * organization and applying this project's commerce migrations. Logs in as a
 * genuine designated admin (never use a service_role/secret key here).
 * Uploads the 40 visually unchanged, high-quality WebP photos into product-images storage.
 * Products remain draft and out of stock until actual seller pricing is set.
 * Existing products are NOT overwritten on reruns.
 */
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createClient} from '@supabase/supabase-js';
import {validateCatalogPricing} from './catalog-pricing.mjs';

const cwd=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const url=process.env.MELLOW_SUPABASE_URL||process.env.VITE_SUPABASE_URL;
const key=process.env.MELLOW_SUPABASE_PUBLISHABLE_KEY||process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const email=process.env.MELLOW_ADMIN_EMAIL;
const password=process.env.MELLOW_ADMIN_PASSWORD;
if(!url||!key||!email||!password){
 console.error('Set MELLOW_SUPABASE_URL, MELLOW_SUPABASE_PUBLISHABLE_KEY, MELLOW_ADMIN_EMAIL and MELLOW_ADMIN_PASSWORD in your local environment.');
 process.exit(1);
}
const urlObj=new URL(url);
if(!urlObj.hostname.endsWith('.supabase.co')||urlObj.protocol!=='https:')throw new Error('Set the NEW mellow Supabase project URL.');
if(['tmikmbelwbwxujlmtzsg','zetgaexzvwjaodjxspxw','bpedttjsbmuvtyqehvnx','oapkgdvsnpakpackmgcs'].some(ref=>url.includes(ref)))throw new Error('STOP: Existing Hidayah Supabase projects are protected. Use a NEW project named mellow.');
const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
function success(result,context){if(result.error)throw new Error(`${context}: ${result.error.message}`);return result.data;}
const {products,categories}=JSON.parse(await readFile(path.join(cwd,'data/mellow-products-manifest.json'),'utf8'));
const pricingFile=process.env.MELLOW_PRICING_FILE;
if(!pricingFile)throw new Error('Set MELLOW_PRICING_FILE to a JSON file with actual seller-confirmed prices. Use data/mellow-pricing.example.json as the template. No placeholder prices are imported.');
const prices=validateCatalogPricing(products,JSON.parse(await readFile(path.resolve(cwd,pricingFile),'utf8')));
const auth=await client.auth.signInWithPassword({email,password});success(auth,'Admin sign-in');
console.log(`Signed in as ${auth.data.user.email}. Checking new project ...`);
const {data:marker,error:markerError}=await client.from('products').select('id').limit(1);
if(markerError)throw new Error('First apply this project\'s Supabase migrations and grant your account admin rights: '+markerError.message);
// Preserve manually-created categories with same slug by reusing their IDs.
const categoryIds=new Map();
for(const category of categories){
 let {data:existing,error}=await client.from('categories').select('id,slug').eq('slug',category.slug).maybeSingle();
 if(error)throw new Error(error.message);
 if(!existing){
  const {data:created,error:err}=await client.from('categories').insert({id:category.id,name:category.name,slug:category.slug,description:category.description,display_order:category.display_order,is_active:true,is_accessory:category.is_accessory}).select('id').single();
  if(err)throw new Error('Cannot create category '+category.slug+': '+err.message+' — confirm signed-in account is an admin.');
  existing=created;
 }
 categoryIds.set(category.id,existing.id);
}
let saved=0,skipped=0;
for(const p of products){
 const {data:existing,error:readError}=await client.from('products').select('id').eq('id',p.id).maybeSingle();
 if(readError)throw new Error(`Cannot check ${p.name}: ${readError.message}`);
 if(existing){console.log(`Skip existing: ${p.name}`);skipped++;continue;}
 const photoBytes=await readFile(path.join(cwd,'public/assets/mellow-products',p.asset_file));
 const imagePath=p.product_images[0].path;
 const {error:uploadError}=await client.storage.from('product-images').upload(imagePath,photoBytes,{contentType:'image/webp',cacheControl:'3600',upsert:false});
 if(uploadError && !/already exists|duplicate/i.test(uploadError.message))throw new Error(`Upload ${p.name}: ${uploadError.message}`);
 const payload={
  id:p.id,category_id:categoryIds.get(p.category_id),name:p.name,description:p.description,care:p.care,
  price_cents:prices[p.id], // Seller-provided amount; never inferred or invented
  sale_price_cents:null,status:'draft',featured:false,new_arrival:false,department:'unisex',
  images:[{path:imagePath,alt:p.name,color:null,position:0}],
  variants:[{id:p.product_variants[0].id,color:'As shown',color_hex:'#e8b5d3',size:'One size',stock:0}]
 };
 const result=await client.rpc('save_product_with_arrival',{payload});
 if(result.error)throw new Error(`Saving ${p.name}: ${result.error.message}`);
 console.log(`Imported as unpublished draft: ${p.name}`);saved++;
}
await client.auth.signOut();
console.log(`Done. ${saved} draft products added, ${skipped} already existed. Set true prices, stock and product information in the admin panel before publishing.`);
