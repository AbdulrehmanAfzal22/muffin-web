// Calendar months, with end-of-month clamping (e.g. Dec 31 -> Feb 28).
export function newArrivalExpiresAt(createdAt){
  if(!createdAt)return null;
  const created=new Date(createdAt);
  if(!Number.isFinite(created.getTime()))return null;
  const expires=new Date(created);
  const day=created.getUTCDate();
  expires.setUTCDate(1);
  expires.setUTCMonth(expires.getUTCMonth()+2);
  const lastDay=new Date(Date.UTC(expires.getUTCFullYear(),expires.getUTCMonth()+1,0)).getUTCDate();
  expires.setUTCDate(Math.min(day,lastDay));
  return expires;
}
export function isNewArrival(product,now=new Date()){
  if(product?.status!=='published')return false;
  const expires=newArrivalExpiresAt(product.created_at);
  const current=new Date(now).getTime();
  const created=new Date(product.created_at).getTime();
  return Boolean(expires&&Number.isFinite(current)&&created<=current&&current<expires.getTime());
}
export function getNewArrivals(products=[],now=new Date()){
  return products.filter(product=>isNewArrival(product,now)).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
}
