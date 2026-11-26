import {categoryImageUrl,imageUrl} from './supabase';
import photography from '../config/homePhotography.json';

const editorialImages=photography.categories;

export function collectionImage(category,productImage,index=0){
  if(category?.image_path)return categoryImageUrl(category.image_path);
  const editorial=photography.category_slugs.indexOf(category?.slug);
  if(editorial>=0)return editorialImages[editorial];
  if(productImage?.path)return imageUrl(productImage.path);
  return editorialImages[Math.abs(index)%editorialImages.length];
}

export function collectionImageAlt(category,productImage){
  if(category?.image_path)return category.image_alt||category.name;
  if(photography.category_slugs.includes(category?.slug))return `${category.name} editorial · Stock cosmetic photography`;
  return productImage?.alt||`${category?.name||'Collection'} beauty edit`;
}