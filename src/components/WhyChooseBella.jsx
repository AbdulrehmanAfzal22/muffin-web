import {Gift, Heart, Sparkles} from 'lucide-react';
import {Link} from 'react-router-dom';
export default function WhyChooseBella(){
 return <section className="gifts-promise" aria-labelledby="gifts-promise-title">
   <div className="gifts-promise__intro"><span className="gifts-kicker">THE GIFT EDIT / 01</span><h2 id="gifts-promise-title">Make every moment <em>unforgettable.</em></h2><p>Small surprises. Big feelings. Discover thoughtful finds, meaningful keepsakes, and gifts made personal.</p><Link to="/collections">Discover collections <span aria-hidden="true">↗</span></Link></div>
   <div className="gifts-promise__tiles"><article><Gift size={26}/><span>01</span><h3>Pick something special</h3><p>Find a little joy for every occasion.</p></article><article><Heart size={26}/><span>02</span><h3>Make it yours</h3><p>Build a gift with their favourites.</p></article><article><Sparkles size={26}/><span>03</span><h3>Give beautifully</h3><p>Thoughtful gestures, lasting memories.</p></article></div>
 </section>;
}
