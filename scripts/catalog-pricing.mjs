/** Require seller-provided integer amounts in the store's smallest currency unit. */
export function validateCatalogPricing(products,prices){
 if(!prices||typeof prices!=='object'||Array.isArray(prices))throw new Error('Provide a JSON object mapping product IDs to actual price_cents.');
 for(const p of products)if(!Number.isSafeInteger(prices[p.id])||prices[p.id]<=0)throw new Error(`Set the seller-confirmed positive integer price_cents for ${p.name} (${p.id}). No placeholder prices are imported.`);
 return prices;
}
