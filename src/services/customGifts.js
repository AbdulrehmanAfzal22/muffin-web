import {supabase,unwrap} from '../lib/supabase';
import {notifyCartChanged} from './cart';
export async function addCustomGift({id,items,message}){
 const result=unwrap(await supabase.rpc('add_custom_gift',{p_gift_id:id,p_items:items,p_message:message}));notifyCartChanged();return result;
}
export async function removeCustomGift(id,source){const result=unwrap(await supabase.rpc('remove_custom_gift',{p_gift_id:id}));notifyCartChanged(source);return result;}
