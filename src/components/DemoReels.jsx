import {Link} from 'react-router-dom';
import {ArrowUpRight,Film} from 'lucide-react';
const previews=[
  {asset:'reels-01',title:'The little rituals',label:'THE DAILY EDIT'},
  {asset:'reels-02',title:'A fresh start',label:'THE FRESH EDIT'},
  {asset:'reels-03',title:'On the beauty shelf',label:'THE BEAUTY EDIT'},
  {asset:'reels-04',title:'A moment for yourself',label:'THE RITUAL EDIT'},
];
export default function DemoReels(){
  return <div className="cx-demo-reels">
    <p className="cx-demo-reels__note"><Film size={15}/><span>Demo reels · Motion previews made from stock beauty photographs. Live Instagram posts appear here once connected.</span></p>
    <div className="cx-demo-reels__grid" aria-label="Demo beauty reels">
      {previews.map((reel,index)=><article className="cx-demo-reel" key={reel.asset}>
        <div className="cx-demo-reel__media">
          <video controls muted loop playsInline preload="none" poster={`/assets/photography/sections/${reel.asset}.jpg`} aria-label={`Play demo reel: ${reel.title}`} onPlay={event=>{const current=event.currentTarget;current.closest('.cx-demo-reels').querySelectorAll('video').forEach(video=>{if(video!==current)video.pause();});}}>
            <source src={`/assets/photography/reels/${reel.asset}.mp4`} type="video/mp4"/>
            Your browser does not support video playback.
          </video>
          <span className="cx-demo-reel__badge">DEMO / 0{index+1}</span>
        </div>
        <div className="cx-demo-reel__copy"><span>{reel.label}</span><h3>{reel.title}</h3><Link to={'/shop'}>Explore the edit <ArrowUpRight size={15}/></Link></div>
      </article>)}
    </div>
  </div>;
}
