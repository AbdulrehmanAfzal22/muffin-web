// Group only persisted gift IDs. Ordinary products and separate gifts stay separate.
export function groupOrderItems(items=[]){
 const result=[],gifts=new Map();
 for(const item of items){
  if(!item.custom_gift_id){result.push({id:item.id,gift:false,items:[item]});continue;}
  let group=gifts.get(item.custom_gift_id);
  if(!group){group={id:item.custom_gift_id,gift:true,items:[]};gifts.set(group.id,group);result.push(group);}
  group.items.push(item);
 }
 return result;
}
export function giftPresentationTotal(items=[]){return items.reduce((sum,item)=>sum+Number(item.unit_price_cents||0)*Number(item.quantity||0),0);}
