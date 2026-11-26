export function giftPreviewOptions(products=[]){
 return products.filter(product=>product.status==='published'&&product.product_variants?.some(variant=>variant.active&&variant.stock>0)).slice(0,3);
}
export function giftPreviewSelection(products,selectedIds){
 return Object.fromEntries(giftPreviewOptions(products).filter(product=>selectedIds.includes(product.id)).map(product=>[product.product_variants.find(variant=>variant.active&&variant.stock>0).id,1]));
}
