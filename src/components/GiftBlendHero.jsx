import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {ArrowUpRight,Heart,Pause,Play} from 'lucide-react';

/** The real Mellow Muffin maker's showcase video fades into the pastel page. */
export default function GiftBlendHero(){
  const video=useRef(null);
  const [playing,setPlaying]=useState(true);
  useEffect(()=>{
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    video.current?.pause();setPlaying(false);
  },[]);
  function togglePlayback(){
    if(!video.current)return;
    if(video.current.paused){video.current.play().then(()=>setPlaying(true)).catch(()=>setPlaying(false));}
    else{video.current.pause();setPlaying(false);}
  }
  return <section className="mellow-hero" aria-labelledby="mellow-hero-title">
    <div className="mellow-hero__copy">
      <span className="mellow-hero__eyebrow"><span aria-hidden="true">✿</span> HANDMADE WITH A LITTLE EXTRA LOVE</span>
      <h1 id="mellow-hero-title">Little stitches.<br/><em>Big feelings.</em></h1>
      <p>Flowers that last, cuddly crochet friends, and heartfelt handmade gifts — all made to brighten someone's day.</p>
      <div className="mellow-hero__actions">
        <Link className="mellow-hero__button" to="/shop">Explore the collection <ArrowUpRight size={18} aria-hidden="true"/></Link>
        <Link className="mellow-hero__button mellow-hero__button--outline" to="/custom-gift">Make it personal <Heart size={17} aria-hidden="true"/></Link>
      </div>
      <span className="mellow-hero__fineprint">✦ Crochet flowers <span>•</span> Handmade plushies <span>•</span> Thoughtful little gifts</span>
    </div>
    <div className="mellow-hero__media" aria-label="A showcase of handmade crochet dolls, flowers, and plushies">
      <video ref={video} className="mellow-hero__video" autoPlay muted playsInline loop preload="metadata" poster="/assets/video/handmade-gifts-poster.webp" aria-label="Mellow Muffin hero video">
        <source src="/assets/video/mellow-muffin-hero.mp4" type="video/mp4"/>
      </video>
      <div className="mellow-hero__media-overlay" aria-hidden="true"/>
      <span className="mellow-hero__media-sticker">Handmade happiness <span aria-hidden="true">♡</span></span>
      <button className="mellow-hero__play" onClick={togglePlayback} type="button" aria-label={playing?'Pause hero video':'Play hero video'}>{playing?<Pause size={16}/>:<Play size={16}/>}</button>
    </div>
    <span className="mellow-hero__doodle mellow-hero__doodle--one" aria-hidden="true">✿</span>
    <span className="mellow-hero__doodle mellow-hero__doodle--two" aria-hidden="true">✦</span>
  </section>;
}
