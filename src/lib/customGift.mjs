import {sellingPrice} from './productPricing.js';
export function giftTotal(lines){return lines.reduce((sum,line)=>sum+sellingPrice(line.product)*Number(line.quantity||0),0);}
export function giftCartItem(gift){
 const lines=gift.cart_custom_gift_items||[];
 const total=lines.reduce((sum,line)=>sum+sellingPrice(line.product_variants?.products)*line.quantity,0);
 const valid=lines.length>0&&lines.every(line=>line.product_variants?.active&&line.product_variants.products?.status==='published'&&line.product_variants.stock>=line.quantity);
 const images=lines.flatMap(line=>line.product_variants?.products?.product_images||[]);
 return {variant_id:gift.id,quantity:1,custom_gift:true,gift_message:gift.message,gift_items:lines,product_variants:{id:gift.id,active:valid,stock:valid?1:0,color:`${lines.reduce((sum,line)=>sum+line.quantity,0)} selected products`,size:'Custom gift',products:{name:'Custom gift',price_cents:total,sale_price_cents:null,product_images:images}}};
}
