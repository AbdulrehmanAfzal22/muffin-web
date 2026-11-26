// Every catalog product occurs in one row; the second copy makes its loop seamless.
export function movingProductRows(products){
 if(!products.length)return [[],[],[]];
 return [0,1,2].map(row=>{
  const part=products.filter((_,index)=>index%3===row),items=part.length?part:products;
  return Array.from({length:Math.max(1,Math.ceil(6/items.length))},()=>items).flat();
 });
}
