// The entrance waits for the product stage, rather than the page, to be visible.
export function setupProductEntrance(stage,win=window,doc=document,cardSelector='.cx-motion-card'){
  let started=false,disposed=false,animations=[];
  const media=win.matchMedia('(prefers-reduced-motion: reduce)');
  stage.dataset.phase='waiting';
  stage.dataset.visible='false';
  function finish(){
    if(disposed)return;
    stage.dataset.phase='running';
    animations.forEach(animation=>animation.cancel());
    animations=[];
    stage.querySelectorAll(cardSelector).forEach(card=>{card.style.zIndex='';});
  }
  function start(){
    if(started||disposed||doc.hidden||stage.dataset.visible!=='true')return;
    started=true;
    if(media.matches||typeof stage.animate!=='function'){finish();return;}
    const bounds=stage.getBoundingClientRect();
    // Read layout once before animating. Only nearby cards need the stack entrance.
    const cards=[...stage.querySelectorAll(cardSelector)].map(card=>({card,rect:card.getBoundingClientRect()})).filter(({rect})=>rect.right>bounds.left-rect.width&&rect.left<bounds.right+rect.width);
    if(!cards.length){finish();return;}
    const centerX=bounds.left+bounds.width/2,centerY=bounds.top+bounds.height/2;
    cards.sort((a,b)=>Math.hypot(a.rect.left+a.rect.width/2-centerX,a.rect.top+a.rect.height/2-centerY)-Math.hypot(b.rect.left+b.rect.width/2-centerX,b.rect.top+b.rect.height/2-centerY));
    stage.dataset.phase='intro';
    animations=cards.map(({card,rect},index)=>{
      card.style.zIndex=String(cards.length-index);
      const x=centerX-(rect.left+rect.width/2),y=centerY-(rect.top+rect.height/2);
      const angle=index===0?0:(index%2?1:-1)*Math.min(5,1+index*.25);
      const stacked=`translate(${x}px,${y}px) scale(.86) rotate(${angle}deg)`;
      return card.animate([
        {transform:stacked,opacity:0,offset:0},
        {transform:stacked,opacity:1,offset:.12},
        {transform:stacked,opacity:1,offset:.32},
        {transform:'translate(0,0) scale(1) rotate(0deg)',opacity:1,offset:1}
      ],{duration:1750,delay:Math.min(index*15,150),easing:'cubic-bezier(.22,.68,.2,1)',fill:'both'});
    });
    Promise.allSettled(animations.map(animation=>animation.finished)).then(finish);
  }
  function visibility(){
    stage.dataset.hidden=String(doc.hidden);
    if(!doc.hidden)start();
  }
  function motionChange(){if(media.matches){started=true;finish();}}
  const observer=typeof win.IntersectionObserver==='function'?new win.IntersectionObserver(([entry])=>{
    if(disposed)return;
    stage.dataset.visible=String(entry.isIntersecting);
    // Start once enough of the three-row stage is visible, including on phones.
    if(entry.isIntersecting&&entry.intersectionRatio>=.15)start();
  },{threshold:[0,.15],rootMargin:'0px 0px -5% 0px'}):null;
  if(observer)observer.observe(stage);
  else{stage.dataset.visible='true';start();}
  visibility();
  media.addEventListener?.('change',motionChange);
  doc.addEventListener('visibilitychange',visibility);
  return()=>{
    disposed=true;
    observer?.disconnect();
    doc.removeEventListener('visibilitychange',visibility);
    media.removeEventListener?.('change',motionChange);
    animations.forEach(animation=>animation.cancel());
    stage.querySelectorAll(cardSelector).forEach(card=>{card.style.zIndex='';});
  };
}
