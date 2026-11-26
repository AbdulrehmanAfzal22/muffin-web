import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import {useQuery} from '../hooks/useQuery';
import {useProducts} from '../hooks/useProducts';
import {getActiveCategories} from '../services/catalog';
import {ErrorState,Loading} from '../components/Feedback';
import {usePageMetadata} from '../hooks/usePageMetadata';
import CategoryCards from '../components/CategoryCards';

export default function Collections({isAccessory=false}){
  const categoriesQuery=useQuery(()=>getActiveCategories(isAccessory),[isAccessory]);
  const productsQuery=useProducts();
  const title=isAccessory?'Accessories':'All categories';
  usePageMetadata({title,description:'Explore Mellow Muffin categories and shop the products in each collection.'});
  if((categoriesQuery.loading&&!categoriesQuery.data)||(productsQuery.loading&&!productsQuery.data))return <Loading label="Opening categories…"/>;
  if(categoriesQuery.error)return <ErrorState error={categoriesQuery.error} retry={categoriesQuery.refresh}/>;
  if(productsQuery.error)return <ErrorState error={productsQuery.error} retry={productsQuery.refresh}/>;
  return <section className="collection-directory" aria-labelledby="category-directory-title">
    <div className="collection-section-heading"><div><p className="collection-eyebrow">THE COLLECTIONS</p><h1 id="category-directory-title">{isAccessory?'Accessories':<>All <em>categories.</em></>}</h1><p>Choose a category to discover its products.</p></div><Link className="collection-view-all" to="/shop">Shop all products <ArrowUpRight size={18}/></Link></div>
    {categoriesQuery.data?.length?<CategoryCards categories={categoriesQuery.data} products={productsQuery.data||[]}/>:<p>New categories are on their way. <Link to="/shop">Browse all products.</Link></p>}
  </section>;
}
