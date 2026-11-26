import photos from '../config/optimizedCatalog.json';
export function optimizedCatalogImage(path,width=768){return photos[path]?.[width>768?'1440':'768']||null;}
