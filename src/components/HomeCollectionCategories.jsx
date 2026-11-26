import {Link} from 'react-router-dom';
import {ArrowUpRight} from 'lucide-react';
import {useQuery} from '../hooks/useQuery';
import {getActiveCategories} from '../services/catalog';
import CategoryRibbon from './CategoryRibbon';
import {ErrorState} from './Feedback';

export default function HomeCollectionCategories({products=[]}){
 const query=useQuery(()=>getActiveCategories());
 return <section className="home-collection-categories" aria-labelledby="home-collection-categories-title"><header className="collection-section-heading"><div><h2 id="home-collection-categories-title">Explore the <em>unexpected.</em></h2></div><Link to="/collections" className="collection-view-all">View all collections <ArrowUpRight size={17}/></Link></header>{query.loading&&!query.data?<div className="collection-portraits-loading" role="status" aria-label="Loading collections"><span/><span/><span/><span/></div>:query.error?<ErrorState error={query.error} retry={query.refresh}/>:query.data?.length?<CategoryRibbon categories={query.data} products={products}/>:<p className="collection-empty">New collections are on their way. <Link to="/shop">Shop all products</Link></p>}</section>;
}
