import photography from '../config/homePhotography.json';
import {imageUrl} from './supabase';
export {photography};
// Every catalog section uses the product’s own uploaded photograph.
export function sectionProductImage(product){
 const image=[...(product?.product_images||[])].sort((a,b)=>(a.position||0)-(b.position||0)).find(photo=>photo.path);
 return imageUrl(image?.path);
}
