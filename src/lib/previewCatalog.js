import catalog from '../config/giftsCatalog.json';
export const previewProducts=catalog.products;
export const previewCategories=catalog.categories;
export const previewImage=path=>catalog.products.find(p=>p.product_images.some(i=>i.path===path))?.preview_image||null;
