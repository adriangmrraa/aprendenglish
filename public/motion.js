(function () {
  'use strict';
  if (!window.matchMedia) return;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine=window.matchMedia('(hover: hover) and (pointer: fine)');
  const ease='cubic-bezier(.22,1,.36,1)';
  let lastPage,observer,frame=0,activeHero=null,spot=null;
  const entrants=new Set();
  const reset=()=>{
    observer?.disconnect();
    observer=null;
    for(const a of entrants) a.cancel();
    entrants.clear();
  };
  const stop=()=>{
    if(frame) window.cancelAnimationFrame(frame);
    frame=0;spot=null;activeHero?.classList.remove('field-lit');activeHero=null;
  };
  const arrive=(el,i,y=12,duration=360)=>{
    if (reduce.matches||el.matches(':focus-within')||typeof el.animate!=='function') return;
    const animation=el.animate(
      [{opacity:.65,transform:'translateY('+y+'px)'},{opacity:1,transform:'translateY(0)'}],
      {duration,delay:Math.min(i,4)*42,easing:ease,fill:'backwards'});
    entrants.add(animation);
    animation.addEventListener('finish',()=>entrants.delete(animation),{once:true});
  };
  const attachLight=(hero)=>{
    hero.addEventListener('pointermove',e=>{
      if (!fine.matches||reduce.matches||e.pointerType!=='mouse') return;
      activeHero=hero;spot=[e.clientX,e.clientY];
      if(!frame)frame=window.requestAnimationFrame(()=>{
        frame=0;if(!spot||!hero.isConnected)return;
        const b=hero.getBoundingClientRect();
        if(!b.width||!b.height)return;
        hero.style.setProperty('--fx',((spot[0]-b.left)/b.width*100)+'%');
        hero.style.setProperty('--fy',((spot[1]-b.top)/b.height*100)+'%');
        hero.classList.add('field-lit');
      });
    },{passive:true});
    hero.addEventListener('pointerleave',stop);
  };
  const sync=(root,page)=>{
    if(!root)return;
    // Only stage full view changes, not answer, language or form updates.
    const first=lastPage!==page;
    lastPage=page;reset();stop();
    const hero=root.querySelector('.hero-world');
    if(hero)attachLight(hero);
    if(!first||reduce.matches)return;
    if(hero) hero.querySelectorAll('.hero-copy p,.hero-copy .actions,.field-coordinates').forEach((el,i)=>arrive(el,i,14,400));
    else root.querySelectorAll('.env,.play > h2,.play > .muted').forEach((el,i)=>arrive(el,i,9));
    if(!('IntersectionObserver' in window))return;
    observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting)continue;
        observer?.unobserve(entry.target);
        arrive(entry.target,Number(entry.target.dataset.fieldOrder||0),14,420);
      }
    },{threshold:.18});
    root.querySelectorAll('.scene-card,.place-grid > *, .play > .panel, .gloss').forEach((el,i)=>{
      el.dataset.fieldOrder=String(i%3);observer.observe(el);
    });
  };
  reduce.addEventListener?.('change',()=>{reset();stop()});
  fine.addEventListener?.('change',stop);
  window.addEventListener('scroll',stop,{passive:true});
  window.addEventListener('resize',stop,{passive:true});
  window.LapachoMotion={sync};
  const root=document.querySelector('#screen');
  if(root?.querySelector('.hero-world'))sync(root,'home');
}());
