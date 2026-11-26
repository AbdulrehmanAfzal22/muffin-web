import {Link} from 'react-router-dom';
import './PromoMarquee.css';
const messages=[
 {emoji:'🌈',text:'Little stitches, big feelings',to:'/shop'},
 {emoji:'🧶',text:'Handmade little joys',to:'/collections'},
 {emoji:'🌸',text:'Forever flowers, forever smiles',to:'/collections/crochet-flowers'},
 {emoji:'🎁',text:'Build a gift, make their day',to:'/custom-gift'},
 {emoji:'💜',text:'Find your next favourite',to:'/shop'},
 {emoji:'✨',text:'A little love in every stitch',to:'/about'},
];
export default function PromoMarquee(){
 return <nav className="mellow-announcement" aria-label="Mellow Muffin announcements"><div className="mellow-announcement__viewport"><div className="mellow-announcement__track">{[0,1].map(copy=><div className="mellow-announcement__group" key={copy} aria-hidden={copy===1||undefined} inert={copy===1||undefined}>{messages.map(({emoji,text,to})=><Link to={to} key={text}><span className="mellow-announcement__emoji" aria-hidden="true">{emoji}</span><span>{text}</span><span className="mellow-announcement__sparkle" aria-hidden="true">✦</span></Link>)}</div>)}</div></div></nav>;
}
