import {useRef} from 'react';
import {ArrowLeft,ArrowRight,ArrowUpRight,Instagram,Play} from 'lucide-react';
import '../styles/mellow-instagram.css';

const reels=[
  'DgM4Qf_oqmL','DgIff6OoJoq','Df1XQgnoZHS','DfzR-v8Is1w',
  'DfxiD5hoL5V','DfmgDylIMNY','Dfl_on8ISis','DfkoxcBxE9D',
  'DfhuTJgoTtm','Dffu7rXIOn9','DferThqOhvN',
];
const reelUrl=id=>`https://www.instagram.com/reel/${id}/`;

export default function MellowInstagram(){
  const rail=useRef(null);

  function move(direction){
    const element=rail.current;
    const card=element.firstElementChild;
    const gap=parseFloat(getComputedStyle(element).columnGap);
    element.scrollBy({
      left:direction*(card.getBoundingClientRect().width+gap),
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',
    });
  }

  return <section className="mm-instagram" aria-labelledby="mm-instagram-title">
    <div className="mm-section-inner">
      <header className="mm-heading">
        <div>
          <p className="mm-eyebrow"><Instagram size={15}/> FROM THE COMMUNITY</p>
          <h2 id="mm-instagram-title">All Stitched with <em>Love</em></h2>
          <p className="mm-heading-description">A peek at what we’re making and the moments we share.</p>
        </div>
        <div className="mm-instagram-controls">
          <a className="mm-link" href={import.meta.env.VITE_INSTAGRAM_URL||'https://www.instagram.com/mellowmuffin.pk/'} target="_blank" rel="noreferrer">View Instagram <ArrowUpRight size={16}/></a>
          <button type="button" onClick={()=>move(-1)} aria-label="Previous reels" aria-controls="mm-instagram-rail"><ArrowLeft size={19}/></button>
          <button type="button" onClick={()=>move(1)} aria-label="Next reels" aria-controls="mm-instagram-rail"><ArrowRight size={19}/></button>
        </div>
      </header>
      <ul className="mm-instagram-rail" id="mm-instagram-rail" ref={rail} aria-label="Instagram reels" tabIndex={0}>
        {reels.map((id,index)=><li key={id}>
          <a className="mm-reel-card" href={reelUrl(id)} target="_blank" rel="noreferrer" aria-label={`Watch reel ${index+1} on Instagram`}>
            <div className="mm-reel-cover">
              <img src={`/assets/instagram/${id}.webp`} alt="" width="540" height="960" loading="lazy" decoding="async"/>
              <span className="mm-reel-play"><Play size={19} fill="currentColor" aria-hidden="true"/></span>
            </div>
            <div className="mm-reel-caption"><span><Instagram size={16}/> Watch reel</span><ArrowUpRight size={16}/></div>
          </a>
        </li>)}
      </ul>
    </div>
  </section>;
}
