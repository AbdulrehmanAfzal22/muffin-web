import {Link} from 'react-router-dom';
import {ArrowUpRight,Gift,Heart,ShoppingBag} from 'lucide-react';

export default function GiftRitual(){
  const steps=[{Icon:Heart,title:'Choose their favourites',copy:'Mix beauty, accessories and little joys.'},{Icon:Gift,title:'Make a gift of it',copy:'Bring your picks together in one gift.'},{Icon:ShoppingBag,title:'Keep it all together',copy:'Review your gift bundle in your bag.'}];
  return <section className="gift-ritual" aria-labelledby="gift-ritual-title"><div className="gift-ritual__intro"><p className="gifts-kicker">YOUR PERSONAL TOUCH</p><h2 id="gift-ritual-title">A gift that feels<br/><em>like them.</em></h2><Link to="/custom-gift" className="gift-ritual__cta">Create your gift <ArrowUpRight size={19}/></Link></div><ol className="gift-ritual__steps">{steps.map(({Icon,title,copy},index)=><li key={title}><span className="gift-ritual__number">0{index+1}</span><div><Icon size={21} strokeWidth={1.4}/><h3>{title}</h3><p>{copy}</p></div></li>)}</ol></section>;
}
