export function wardrobeProducts(products=[],categoryId='all'){
  const seen=new Set();
  return products.filter(product=>{
    if(!product?.id||seen.has(product.id)||product.status!=='published'||product.categories?.is_active===false)return false;
    if(categoryId!=='all'&&product.category_id!==categoryId)return false;
    seen.add(product.id);return true;
  });
}
export function wardrobeVariant(product){
  return (product?.product_variants||[]).find(variant=>variant.id&&variant.active&&Number(variant.stock)>0)||null;
}
export function wardrobeImage(product){
  return [...(product?.product_images||[])].filter(image=>image.path).sort((a,b)=>(a.position||0)-(b.position||0))[0]||null;
}
export function wardrobeColumns(width){return width>=980?4:width>=480?2:1;}
export function wardrobeStops(count,columns){
  const last=Math.max(0,count-columns),stops=[0];
  for(let start=columns;start<last;start+=columns)stops.push(start);
  if(last>0)stops.push(last);
  return stops;
}
export function wardrobeHero(products=[]){
  return products.find(product=>/gloss/i.test(product.categories?.slug||product.categories?.name||'')&&wardrobeImage(product))||products.find(wardrobeImage)||null;
}
