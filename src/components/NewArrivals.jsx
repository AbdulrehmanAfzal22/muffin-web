import {Link} from 'react-router-dom';
import {ArrowUpRight,Sparkles} from 'lucide-react';
import {getNewArrivals} from '../lib/newArrivals.mjs';
import {useArrivalClock} from '../hooks/useArrivalClock';
import NewArrivalCard from './NewArrivalCard';
import {ErrorState} from './Feedback';
export default function NewArrivals({query}){
  const now=useArrivalClock();
  const products=getNewArrivals(query.data||[],now).slice(0,4);
  return <section className="cx-section cx-arrivals" id="new-arrivals" aria-labelledby="new-arrivals-title">
    <div className="cx-section-heading"><div><h2 id="new-arrivals-title">New <em>arrivals.</em></h2><p className="cx-arrivals-description">New stitches, sweet surprises and handmade treasures.</p></div><Link className="cx-text-link" to="/shop?arrival=new">View all new arrivals <ArrowUpRight size={18}/></Link></div>
    {query.error?<ErrorState error={query.error} retry={query.refresh}/>:query.loading&&!query.data?<p role="status">Unpacking the latest arrivals…</p>:products.length?<div className="cx-product-grid cx-drop-grid">{products.map((product,index)=><NewArrivalCard key={product.id} product={product} index={index}/>)}</div>:<div className="cx-arrivals-empty"><Sparkles size={27}/><h3>The next drop is on its way.</h3><p>Explore the collection while we get the latest arrivals ready.</p><Link className="cx-text-link" to="/shop">Shop all products <ArrowUpRight size={16}/></Link></div>}
  </section>;
}
