import { supabase, unwrap } from "../lib/supabase";
import {giftCartItem} from "../lib/customGift.mjs";

const cartSelect = "variant_id,quantity,product_variants(*,products(*,product_images(*)))";

export function notifyCartChanged(source){
  window.dispatchEvent(new CustomEvent('maison:cart-changed',{detail:{source}}));
}

export async function getCart(userId) {
  if (!userId) return [];
  const { data, error } = await supabase
    .from("cart_items")
    .select(cartSelect)
    .eq("user_id", userId);

  if (error) throw error;
  const gifts=await supabase.from('cart_custom_gifts').select('id,message,cart_custom_gift_items(variant_id,quantity,product_variants(*,products(*,product_images(*))))').eq('user_id',userId).order('created_at');
  if(gifts.error&&['42P01','PGRST205','PGRST200'].includes(gifts.error.code))return data||[];
  if(gifts.error)throw gifts.error;
  const totals=new Map();
  for(const line of data||[])totals.set(line.variant_id,(totals.get(line.variant_id)||0)+line.quantity);
  for(const gift of gifts.data||[])for(const line of gift.cart_custom_gift_items||[])totals.set(line.variant_id,(totals.get(line.variant_id)||0)+line.quantity);
  const regular=(data||[]).map(line=>({...line,product_variants:line.product_variants?{...line.product_variants,stock:Math.max(0,line.product_variants.stock-((totals.get(line.variant_id)||0)-line.quantity))}:null}));
  const bundles=(gifts.data||[]).map(gift=>{const item=giftCartItem(gift);if(gift.cart_custom_gift_items.some(line=>(totals.get(line.variant_id)||0)>(line.product_variants?.stock||0))){item.product_variants.active=false;item.product_variants.stock=0;}return item;});
  return [...regular,...bundles];
}

export async function addToCart(variantId, quantity = 1) {
  const result=unwrap(await supabase.rpc("add_to_cart", { p_variant_id: variantId, p_quantity: quantity }));
  notifyCartChanged();
  return result;
}

export async function updateCartItem(variantId, quantity, source) {
  const result=unwrap(await supabase.rpc("set_cart_quantity", { p_variant_id: variantId, p_quantity: quantity }));
  notifyCartChanged(source);
  return result;
}

export async function removeCartItem(variantId, source) {
  const result=unwrap(await supabase.rpc("remove_from_cart", { p_variant_id: variantId }));
  notifyCartChanged(source);
  return result;
}
