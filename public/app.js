'use strict';
// Append content so previously saved quiz, phrase and workflow IDs keep their meaning.
[...quizMoreA,...quizMoreB].forEach((questions,i)=>quiz[i].push(...questions));
const originalPhraseCount=phrases.length;
phrases.push(...phrasesMore);
const originalFlowCount=flows.length;
flows.push(...flowsMore.map(x=>x.steps));
window.LapachoPuzzleTotals=Object.freeze({quiz:quiz.reduce((n,q)=>n+q.length,0),phrases:phrases.length*2,flows:flows.length});
const $=s=>document.querySelector(s), root=$('#screen'), term=$('#term');
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let s={lang:'en',answered:{},phrased:{},flow:{},review:{},notes:{},activity:{},practical:{},coaching:{wrong:{},viewed:{}},resume:{},first:{},attempts:0,good:0};
try{Object.assign(s,JSON.parse(localStorage.getItem('lapacho-lab-v1'))||{})}catch{}
if(s.bank!=='technical-2026-12'){
 const history=s.history||{};if(Object.keys(s.answered).length)history.intro={answered:{...s.answered},first:{...s.first}};
 s.history=history;s.answered={};s.first={};s.review=Object.fromEntries(Object.entries(s.review).filter(([k])=>!k.startsWith('q:')));
 if(s.resume?.page==='quiz')s.resume={...s.resume,picked:null};s.bank='technical-2026-12';
}
if(!s.practical||typeof s.practical!=='object'||Array.isArray(s.practical))s.practical={};
function coaching(){
 const valid=v=>v&&typeof v==='object'&&!Array.isArray(v);
 if(!valid(s.coaching))s.coaching={};
 if(!valid(s.coaching.wrong))s.coaching.wrong={};
 if(!valid(s.coaching.viewed))s.coaching.viewed={};
 return s.coaching;
}
const helpThreshold=3;
const wrongCount=k=>clamp(coaching().wrong[k],0,999);
function recordWrong(k){coaching().wrong[k]=Math.min(999,wrongCount(k)+1)}
let independentPractice=null;
function startIndependent(k){independentPractice=learned(k)?k:null}
function mayEarn(k){return !learned(k)||independentPractice===k}
const learned=k=>coaching().viewed[k]===true;
const readyForHelp=k=>wrongCount(k)>=helpThreshold;
const helpLabel=()=>L('Aprendido con ayuda','Learned with help');
const helpState=()=>'<p class="assisted-label">'+helpLabel()+' · '+L('Sin puntos.','No points.')+'</p>';
const helpCounter=k=>L('Intentos fallidos: ','Wrong attempts: ')+Math.min(helpThreshold,wrongCount(k))+' / '+helpThreshold;
const oldSolved=()=>Object.keys(s.history?.intro?.answered||{}).length;
function persist(){try{localStorage.setItem('lapacho-lab-v1',JSON.stringify(s))}catch{}}
function activity(){const now=new Date(),day=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');s.activity[day]=(s.activity[day]||0)+1;}
function clamp(n,low,high){return Number.isInteger(n)&&n>=low&&n<=high?n:low;}
const en=()=>s.lang==='en', L=(a,b)=>en()?a:b, side=()=>en()?0:1;
let page='home',world=0,step=0,picked=null,quizMode='mission',sequenceScope='general',hat=0,seq=[],pool=[],gapPick=null,revealed=false,won=false,misses=0,msg='',filter='',savedTimer,listen=false;
const pct=(a,b)=>Math.round(a*100/b);
const practicalXP=15;
const xp=()=>(Object.keys(s.answered).length+oldSolved())*20+Object.keys(s.phrased).length*15+Object.keys(s.flow).length*25+practicalSolvedTotal()*practicalXP;
const count=w=>quiz[w].filter((_,i)=>s.answered[w+'-'+i]).length;
const quizHelp=(w=world,n=step)=>'q:'+w+'-'+n;
const quizTraversed=(w,n)=>!!s.answered[w+'-'+n]||learned(quizHelp(w,n));
const assistedQuiz=w=>quiz[w].filter((_,n)=>!s.answered[w+'-'+n]&&learned(quizHelp(w,n))).length;
const traversed=w=>quiz[w].filter((_,n)=>quizTraversed(w,n)).length;
function nextPending(w){const i=quiz[w].findIndex((_,n)=>!quizTraversed(w,n));return i<0?quiz[w].length:i}
function missionCursor(w){independentPractice=null;world=w;step=nextPending(w);picked=null;quizMode='mission';solutionPreview=false;page='quiz'}
const keyP=(i=hat)=>s.lang+'-'+i;
const phraseHelp=(i=hat)=>'p:'+keyP(i);
const flowHelp=(i=hat)=>'f:'+i;
const caseHelp=(w=world,c=caseCursor)=>'lab:'+caseRecordKey(w,c);
const sequenceKey=(i=hat)=>page==='flow'?flowHelp(i):phraseHelp(i);
const sequenceSolved=(i=hat)=>page==='flow'?!!s.flow['flow-'+i]:!!s.phrased[keyP(i)];
const sequenceTraversed=(i=hat)=>sequenceSolved(i)||learned(sequenceKey(i));
function firstSequencePending(){const source=page==='flow'?flows:phrases;const n=source.findIndex((_,i)=>!sequenceTraversed(i));return n<0?source.length-1:n}

const bar=(v)=>'<div class="bar" role="progressbar" aria-label="'+L('Progreso','Progress')+'" aria-valuenow="'+v+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+v+'%"></i></div>';
const B=(text,attr,css='secondary')=>'<button type="button" class="'+css+'" '+attr+'>'+text+'</button>';
const badge=t=>'<div class="eyebrow">'+t+'</div>';
const pill=(t,i)=>B(safe(t),'data-term="'+i+'"','micro');
const shuffle=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b.length>1&&b.every((x,i)=>x===a[i])?[...b.slice(1),b[0]]:b};
function clockToast(t){$('#toast').textContent=t;clearTimeout(savedTimer);savedTimer=setTimeout(()=>$('#toast').textContent='',2600)}
function speak(text,slow=false){if(!('speechSynthesis' in window)){clockToast(L('El audio no está disponible en este navegador. Usá la guía escrita.','Audio is not available in this browser. Use the written guide.'));return} speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=en()?'en-US':'es-AR';const voices=speechSynthesis.getVoices();const v=voices.find(x=>x.lang.replace('_','-')===u.lang)||voices.find(x=>x.lang.startsWith(u.lang.slice(0,2)));if(v)u.voice=v;u.rate=slow?.72:.96;u.onerror=ev=>{if(!['interrupted','canceled'].includes(ev.error))clockToast(L('No se pudo reproducir. La guía fonética sigue disponible.','Audio could not play. Use the phonetic guide.'))};speechSynthesis.speak(u)}
function mark(k,ok){const r=s.review[k]||{n:0,d:0};if(ok){const days=[1,3,7,14];r.d=Date.now()+86400000*days[Math.min(r.n,3)];r.n++}else{r.d=0;r.n=0}s.review[k]=r}
function labelHead(){document.documentElement.lang=en()?'es-AR':'en';$('#score').textContent=xp()+' XP';const toggle=$('#switch');toggle.innerHTML=en()?'EN <span aria-hidden="true">⇄</span> <b>ES</b>':'ES <span aria-hidden="true">⇄</span> <b>EN</b>';toggle.setAttribute('aria-label',L('Cambiar a ruta para aprender español','Switch to the English-learning route'));toggle.title=toggle.getAttribute('aria-label');$('#skip').textContent=L('Saltar al juego','Skip to the game');$('#nav').setAttribute('aria-label',L('Navegación','Navigation'));$('#close-term').textContent=L('Cerrar','Close');const tabs=[['home','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m3 10 9-7 9 7v10h-6v-6H9v6H3z"/></svg>',L('Inicio','Home')],['words','◐',L('Idiomas','Languages')],['flow','⌘',L('Operación','Operations')],['dict','▤',L('Glosario','Glossary')],['boss','✦',L('Entrevista','Interview')]];$('#nav').innerHTML=tabs.map(([id,icon,title])=>B('<span aria-hidden="true">'+icon+'</span>'+title,'data-view="'+id+'"'+((page===id||(page==='quiz'&&id==='home'))?' aria-current="page"':''),'navbtn')).join('')}
function render(focus=false){labelHead();if(root.dataset)root.dataset.view=page;root.innerHTML=({home,quiz:game,words,flow,dict,boss,review,places:fieldGuide,practical:practicalScreen,'practical-list':practicalList})[page]();if(page==='dict'){const input=$('#search');input.value=filter;dictList();}s.resume={page,world,caseCursor,step,picked,quizMode,sequenceScope,independentPractice,hat,seq,pool,gapPick,revealed,won,misses,msg,scenario};persist();window.LapachoAchievement?.observe(s);window.LapachoMotion?.sync(root,page);if(focus){window.scrollTo(0,0);root.focus({preventScroll:true})}}
function go(p){independentPractice=null;solutionPreview=false;page=p;filter='';if(p==='words'||p==='flow'){sequenceScope='general';hat=firstSequencePending();openSequence(hat)}render(true)}
function shot(p){return missionImage(p)}
function missionImage(p){return '/formosa-realism/'+p.art}
function license(p){return 'https://creativecommons.org/licenses/by-sa/'+p.cc+'/'}
function placeSource(p){return 'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.source)}
function placeLink(i){return B(L('Ver el lugar real','See the real place'),'data-place="'+i+'"','micro')}
function sceneBanner(i){const p=places[i];return '<section class="env" style="--mission-render:url('+missionImage(p)+')"><img src="'+shot(p)+'" alt="" width="928" height="580" decoding="async"><div class="env-copy">'+badge(p.area[side()])+'<h3>'+p.title+'</h3><p>'+p.story[side()]+'</p>'+placeLink(i)+'</div></section>'}
function fieldGuide(){return '<section>'+badge(L('Pasaporte formoseño','Formosa field guide'))+'<h2>'+L('Los lugares detrás del juego','The places behind the game')+'</h2><p class="muted">'+L('Los escenarios del juego se armaron en Blender a partir de fotos, con encuadre, color y profundidad 2,5D. Las fotos documentales originales se pueden ver por separado.','The game scenes were built in Blender from photographs with reframing, color, and 2.5D depth. View the original documentary photos separately.')+'</p><div class="grid place-grid">'+places.map((p,i)=>'<article class="card"><img src="'+shot(p)+'" alt="" width="928" height="580" loading="lazy" decoding="async"><div class="card-inner">'+badge(p.area[side()])+'<h3>'+p.title+'</h3>'+placeLink(i)+'</div></article>').join('')+'</div><div class="panel"><h2>'+L('Postales de la comunidad','Community postcards')+'</h2><p>'+L('Archivos compartidos por la comunidad, mostrados tal como llegaron.','Community submissions, shown as received.')+'</p><div class="postcards">'+communityPhotos.map((c,i)=>B(safe(c[side()]),'data-community="'+i+'"','micro')).join('')+'</div></div></section>'}
const placeViewer=$('#place-viewer');
let dossierIndex=0,dossierPhoto=0,placeOpener=null,placeTouch=null;
function verifiedPlaceUrl(v){return typeof v==='string'&&(/^https:\/\//.test(v)||/^\/(?!\/)[\w/-]+\.[\w]+$/.test(v))?v:''}
function placeExtra(i){return (i<3?(typeof extraPlaceA==='undefined'?{}:extraPlaceA):(typeof extraPlaceB==='undefined'?{}:extraPlaceB))[i]||{facts:[],sources:[],photos:[]}}
function dossierPhotos(i){
 const p=places[i],original={src:'/formosa-v2/'+p.photo,author:p.author,source:placeSource(p),license:'CC BY-SA '+p.cc,licenseUrl:license(p),caption:[p.title,p.title]};
 return [original,...placeExtra(i).photos.filter(f=>verifiedPlaceUrl(f.src)&&verifiedPlaceUrl(f.source)&&verifiedPlaceUrl(f.licenseUrl)&&f.author)]
}
const dossierButton=(label,attr)=>'<button type="button" class="dossier-arrow" '+attr+'>'+label+'</button>';
function paintPlace(){
 const p=places[dossierIndex],extra=placeExtra(dossierIndex),photos=dossierPhotos(dossierIndex);
 dossierPhoto=((dossierPhoto%photos.length)+photos.length)%photos.length;
 const ph=photos[dossierPhoto],caption=ph.caption[side()];
 const credit='<a href="'+safe(verifiedPlaceUrl(ph.source))+'" target="_blank" rel="noopener noreferrer">'+safe(ph.author)+' · '+L('Archivo original','Original file')+'</a> <span aria-hidden="true">·</span> <a href="'+safe(verifiedPlaceUrl(ph.licenseUrl))+'" target="_blank" rel="noopener noreferrer">'+safe(ph.license)+'</a>'+(ph.adapted?' <span class="place-adapted">· '+L('Redimensionada a WebP','Resized to WebP')+'</span>':'');
 $('#place-dossier-title').textContent=p.title;
 $('#place-viewer-close').setAttribute('aria-label',L('Cerrar ficha del lugar','Close place guide'));
 $('#place-viewer-content').innerHTML=
 '<div class="place-gallery" aria-label="'+L('Galería de fotos','Photo gallery')+'">'+
 '<div class="place-photo-stage" data-place-photo-stage><img id="dossier-photo" src="'+safe(ph.src)+'" alt="'+safe(caption)+'" decoding="async" draggable="false" referrerpolicy="no-referrer">'+
 (photos.length>1?dossierButton('←','data-dossier-step="-1" aria-label="'+L('Foto anterior','Previous photo')+'"')+dossierButton('→','data-dossier-step="1" aria-label="'+L('Foto siguiente','Next photo')+'"'):'')+'</div>'+
 '<div id="place-photo-meta" class="place-photo-meta" aria-live="polite"><span class="place-photo-count">'+(dossierPhoto+1)+' / '+photos.length+'</span><div><strong>'+safe(caption)+'</strong><div class="place-credit">'+credit+'</div></div></div>'+
 (photos.length>1?'<div class="place-thumbs">'+photos.map((f,n)=>'<button type="button" data-dossier-photo="'+n+'" aria-label="'+safe(L('Ver foto ','View photo ')+(n+1)+': '+f.caption[side()])+'"'+(n===dossierPhoto?' aria-current="true"':'')+'><img src="'+safe(f.src)+'" alt="" loading="lazy" decoding="async" draggable="false" referrerpolicy="no-referrer"></button>').join('')+'</div>':'')+'</div>'+
 '<aside class="place-facts"><div class="place-area">'+safe(p.area[side()])+'</div><h3>'+L('Conocé el lugar','Get to know the place')+'</h3>'+
 extra.facts.map(f=>'<p>'+safe(f[side()])+'</p>').join('')+
 '<h3>'+L('El lugar en la misión','The place in the mission')+'</h3><p>'+safe(p.story[side()])+'</p>'+
 (extra.sources.length?'<h3>'+L('Fuentes para seguir leyendo','Sources for further reading')+'</h3><ul class="place-sources">'+extra.sources.filter(f=>verifiedPlaceUrl(f.url)).map(f=>'<li><a href="'+safe(f.url)+'" target="_blank" rel="noopener noreferrer">'+safe(Array.isArray(f.label)?f.label[side()]:f.label)+'</a></li>').join('')+'</ul>':'')+'</aside>';
 const image=$('#dossier-photo');
 image?.addEventListener?.('error',()=>{
   const src=image.getAttribute('src');if(src!==ph.src)return;
   const holder=image.parentElement;if(holder&&!holder.querySelector('.place-photo-error')){
     const notice=document.createElement('p');notice.className='place-photo-error';notice.textContent=L('La foto no pudo cargarse. Podés abrir el archivo original en el crédito.','The photo could not load. Open the original file from the credit.');
     holder.append(notice)
   }
 },{once:true});
}
function openPlaceDossier(i){
 if(!Number.isInteger(i)||!places[i]||!placeViewer)return;
 placeOpener=document.activeElement;dossierIndex=i;dossierPhoto=0;paintPlace();
 if(!placeViewer.open){if(placeViewer.showModal)placeViewer.showModal();else placeViewer.setAttribute('open','')}
 const area=$('#place-viewer-content');if(area)area.scrollTop=0;
 $('#place-viewer-close')?.focus({preventScroll:true});
}
function closePlaceDossier(){
 if(!placeViewer?.open)return;
 if(placeViewer.close)placeViewer.close();else placeViewer.removeAttribute('open');
 placeOpener?.focus({preventScroll:true});placeOpener=null;placeTouch=null;
}
function moveDossier(i,selector){
 if(!placeViewer?.open)return;
 dossierPhoto=i;paintPlace();
 if(selector)$(selector)?.focus({preventScroll:true});
}
placeViewer?.addEventListener?.('close',()=>{placeOpener?.focus({preventScroll:true});placeOpener=null;placeTouch=null});
placeViewer?.addEventListener?.('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveDossier(dossierPhoto+(e.key==='ArrowRight'?1:-1),'#place-viewer-close')}
});
placeViewer?.addEventListener?.('pointerdown',e=>{
 if(e.isPrimary!==false&&e.target.closest?.('[data-place-photo-stage]')&&!e.target.closest?.('button'))placeTouch={id:e.pointerId,x:e.clientX,y:e.clientY}
},{passive:true});
placeViewer?.addEventListener?.('pointercancel',e=>{if(placeTouch?.id===e.pointerId)placeTouch=null},{passive:true});
placeViewer?.addEventListener?.('pointerup',e=>{
 if(placeTouch?.id!==e.pointerId)return;
 const dx=e.clientX-placeTouch.x,dy=e.clientY-placeTouch.y;placeTouch=null;
 if(Math.abs(dx)>=38&&Math.abs(dx)>Math.abs(dy)*1.3)moveDossier(dossierPhoto+(dx<0?1:-1));
},{passive:true});

function openPhoto(i,user=false){if(!user){openPlaceDossier(i);return}const p=places[i],c=communityPhotos[i];if(user&&!c||!user&&!p)return;
 const title=user?c[side()]:p.title;
 const src='/formosa-v2/'+(user?c[2]:p.photo);
 $('#term-body').innerHTML=badge(user?L('Postal de la comunidad','Community postcard'):L('Foto del lugar real','Photo of the real place'))+'<h2 id="term-title">'+safe(title)+'</h2><img class="real-photo" alt="'+safe(title)+'" src="'+src+'" decoding="async">'+(user?'<p>'+L('Archivo presentado por la comunidad; sin modificación en el laboratorio.','Community-submitted file; unmodified by the lab.')+'</p>':'<p><a href="'+placeSource(p)+'" target="_blank" rel="noopener">'+safe(p.author)+' · Wikimedia Commons</a> · <a href="'+license(p)+'" target="_blank" rel="noopener">CC BY-SA '+p.cc+'</a></p>');
 if(!term.open){if(term.showModal)term.showModal();else term.setAttribute('open','')}}
function mangoLink(){return '<a class="mango-link" href="https://zerojsx.com/republica-mango/juego/index.html" target="_blank" rel="noopener noreferrer" aria-label="'+L('Jugar República Mango, de Zerojsx (abre en otra pestaña)','Play República Mango by Zerojsx (opens in a new tab)')+'"><span class="mango-icon" aria-hidden="true">✦</span><span class="mango-label"><strong>República Mango</strong><small>'+L('Juego formoseño de Zerojsx','A Formosa game by Zerojsx')+'</small></span><span class="mango-cta" aria-hidden="true">'+L('Jugar','Play')+' →</span></a>'}
let missionSelector=false, selectedMission=0, slideDirection=0, missionPointer=null, muteMissionTap=0;
function wrapMission(i){return ((i%worlds.length)+worlds.length)%worlds.length}
function recommendedMission(){return Math.max(0,worlds.findIndex((_,i)=>traversed(i)<quiz[i].length))}
function changeMission(i,dir=0,focus=''){
 selectedMission=wrapMission(i);slideDirection=dir;
 render();
 if(focus)$(focus)?.focus({preventScroll:true});
}
async function fullscreenGame(){
 const frame=$('#lapacho-frame');
 try{
   if(document.fullscreenElement){await document.exitFullscreen();return}
   if(document.fullscreenEnabled&&frame?.requestFullscreen){await frame.requestFullscreen();return}
   if(document.webkitFullscreenElement&&document.webkitExitFullscreen){document.webkitExitFullscreen();return}
   if(document.webkitFullscreenEnabled&&frame?.webkitRequestFullscreen){frame.webkitRequestFullscreen();return}
 }catch{}
 $('#term-body').innerHTML=badge(L('Modo app','App mode'))+'<h2 id="term-title">'+L('Jugar sin las barras de Safari','Play without Safari’s bars')+'</h2><p>'+L('En iPhone: tocá Compartir en Safari, elegí Agregar a pantalla de inicio y activá Abrir como app web si te aparece. Entrá al juego desde el ícono.','On iPhone: tap Share in Safari, choose Add to Home Screen and enable Open as Web App if available. Launch the game from its icon.')+'</p><p>'+L('Si abrís el juego como app por primera vez, tu progreso de Safari puede no acompañarte.','Your Safari progress may not carry over the first time you open the installed app.')+'</p>';
 if(!term.open){if(term.showModal)term.showModal();else term.setAttribute('open','')}
}
function missionCarousel(){
 const n=selectedMission,worldData=worlds[n],missionTitle=L(worldData[2],worldData[3]);
 return '<section class="mission-picker" role="region" aria-roledescription="'+L('carrusel','carousel')+'" aria-labelledby="mission-picker-title" data-direction="'+slideDirection+'">'+
 '<div class="mission-picker-top"><div><span>'+L('FORMOSA · CAMPAÑA','FORMOSA · CAMPAIGN')+'</span><h1 id="mission-picker-title">'+L('Elegí tu misión','Choose a mission')+'</h1></div>'+
 B(L('← Volver','← Back'),'data-mission-close','mission-picker-back')+'</div>'+
 '<div class="mission-stage" data-mission-track>'+
 [-1,1,0].map(offset=>{
  const i=wrapMission(n+offset),[id,,es,enLabel]=worlds[i],p=places[i],active=offset===0;
  return '<button type="button" data-mission-slide="'+(active?'active':offset<0?'prev':'next')+'" data-quiz="'+i+'" class="mission-slide" aria-label="'+safe(L('Jugar misión ','Play mission ')+id+': '+L(es,enLabel))+'" '+(active?'data-mission-active aria-current="true"':'tabindex="-1"')+'><img src="'+missionImage(p)+'" alt="" width="1280" height="720" draggable="false"><span class="mission-slide-copy"><span class="mission-num">'+L('MISIÓN','MISSION')+' '+id+'</span><strong>'+safe(L(es,enLabel))+'</strong><small>'+safe(p.title)+(active?' · '+practicalSolved(i)+'/'+practicalBank[i].length+' '+L('casos','labs'):'')+'</small></span></button>'
 }).join('')+'</div>'+
 '<div class="mission-dock">'+B('<span aria-hidden="true">←</span>','data-mission-step="-1" aria-label="'+L('Misión anterior','Previous mission')+'"','mission-arrow')+
 '<div class="mission-select-meta"><span class="sr-mission" aria-live="polite">'+safe(missionTitle)+' · '+(n+1)+' / '+worlds.length+'</span><div class="mission-dots">'+worlds.map(([id,,es,enLabel],i)=>B('<span aria-hidden="true"></span>','data-mission-index="'+i+'" aria-label="'+safe(L('Mostrar misión ','Show mission ')+id+': '+L(es,enLabel))+'"'+(i===n?' aria-current="true"':''),'mission-dot')).join('')+'</div><span class="mission-count" aria-hidden="true">'+worldData[0]+' / '+String(worlds.length).padStart(2,'0')+'</span></div>'+
 B('<span aria-hidden="true">→</span>','data-mission-step="1" aria-label="'+L('Misión siguiente','Next mission')+'"','mission-arrow')+'</div></section>';
}
function home(){
 const next=worlds.findIndex((_,i)=>traversed(i)<quiz[i].length),finished=next<0;
 const startTitle=finished?L('Ver tus resultados','See your results'):traversed(next)?L('Retomar misión','Resume mission'):L('Entrar al juego','Enter the game');
 const previewIndex=recommendedMission();
 return mangoLink()+'<div class="game-home-stage" data-mode="'+(missionSelector?'selector':'hero')+'">'+
 (missionSelector?missionCarousel():'<section class="hero hero-world quiet-home"><div class="hero-copy">'+badge(L('Un juego de Formosa.dev','A game by Formosa.dev'))+
 '<h1>'+L('Entrená<br><span class="accent">como agente.</span>','Train like<br><span class="accent">an agent.</span>')+'</h1>'+
 '<p>'+L('Resolvé casos de IA. Practicalos en inglés o español.','Solve AI challenges. Practice in English or Spanish.')+'</p>'+
 '<div class="actions">'+B(startTitle,'data-quiz="'+Math.max(0,next)+'"','primary')+'</div></div>'+
 '<div class="home-place"><strong>BAÑADO LA ESTRELLA</strong><a href="'+placeSource(places[4])+'" target="_blank" rel="noopener noreferrer">Iro Bosero · CC BY-SA 4.0</a></div></section>'+
 '<button type="button" class="mission-preview" data-mission-open aria-label="'+L('Ver misiones','View missions')+'"><span class="mission-preview-art" aria-hidden="true">'+[0,1,2].map((v)=>'<img src="'+missionImage(places[wrapMission(previewIndex+v)])+'" alt="" width="1280" height="720" decoding="async">').join('')+'</span><span class="mission-preview-label"><small>'+L('EL RECORRIDO','THE ROUTE')+'</small><strong>'+L('Ver misiones','View missions')+'</strong></span><span class="mission-preview-arrow" aria-hidden="true">→</span></button>')+'</div>'+
 '<div class="footer home-footer"><a href="/sobre-lapacho">'+L('Qué es Lapacho Lab','About Lapacho Lab')+'</a>'+B(L('Pantalla completa','Full screen'),'data-fullscreen','home-footer-action')+(missionSelector?'<button type="button" class="home-footer-action" data-view="places">'+L('Fotos y lugares','Places and photos')+'</button><button type="button" class="home-footer-action" data-view="review">'+L('Repasar','Review')+'</button>':'')+'<a href="/formosa-realism/credits.json" target="_blank" rel="noopener noreferrer">'+L('Créditos','Credits')+'</a></div>';
}
let caseCursor=0;
const practicalBank=practicalLabs.map((original,w)=>[original,...((w<3?(typeof extraPracticalA==='undefined'?{}:extraPracticalA):(typeof extraPracticalB==='undefined'?{}:extraPracticalB))[w]||[])]);
function caseRecordKey(w,c=0){return c===0?String(w):w+':'+c}
const activeCase=(w=world,c=caseCursor)=>practicalBank[w]?.[c];
function practicalSolved(w){return practicalBank[w].filter((_,i)=>s.practical[caseRecordKey(w,i)]?.passed===true).length}
function practicalHelped(w){return practicalBank[w].filter((_,i)=>learned(caseHelp(w,i))&&s.practical[caseRecordKey(w,i)]?.passed!==true).length}
function practicalSolvedTotal(){return practicalBank.reduce((sum,_,w)=>sum+practicalSolved(w),0)}
function practicalRecord(w,c=caseCursor){
 const key=caseRecordKey(w,c),r=s.practical[key];
 if(r&&typeof r==='object'&&Array.isArray(r.picks)&&Number.isInteger(r.attempts)&&r.attempts>=0)return r;
 return (s.practical[key]={picks:[],attempts:0,tested:false,passed:false});
}
function practicalReport(w,picks,c=caseCursor){
 return activeCase(w,c).rules.map(({options,cases,run},i)=>{
  const choice=picks[i];if(!Number.isInteger(choice)||!options[choice])return {state:'missing',results:[]};
  const results=cases.map(([input,expect,es,english])=>{const actual=run(choice,input);return {actual,ok:actual===expect,name:L(es,english)}});
  return {state:results.every(x=>x.ok)?'passed':'failed',results};
 });
}
function practicalEntry(w){
 return B(L('Casos prácticos','Practice labs')+' · '+practicalSolved(w)+'/'+practicalBank[w].length,'data-practical-list="'+w+'"','micro');
}
function openPractical(w,c){
 if(!Number.isInteger(w)||!Number.isInteger(c)||!activeCase(w,c))return;
 independentPractice=null;world=w;caseCursor=c;
 solutionPreview=learned(caseHelp())&&!practicalRecord(w).passed;
 page='practical';render(true)
}
function nextUnfinishedCase(w,c){
 for(let i=c+1;i<practicalBank[w].length;i++)if(!s.practical[caseRecordKey(w,i)]?.passed&&!learned(caseHelp(w,i)))return i;
 for(let i=0;i<c;i++)if(!s.practical[caseRecordKey(w,i)]?.passed&&!learned(caseHelp(w,i)))return i;
 return -1;
}
function practicalList(){
 const labs=practicalBank[world],solved=practicalSolved(world),helped=practicalHelped(world),earned=solved*practicalXP;
 const recommended=nextUnfinishedCase(world,-1);
 return '<section class="case-route" aria-labelledby="case-route-title"><div class="case-route-top"><div>'+badge(L('Misión ','Mission ')+worlds[world][0])+'<h2 id="case-route-title">'+L('Casos prácticos','Practice labs')+'</h2></div>'+
 B(L('← Volver al cuestionario','← Back to quiz'),'data-resume-quiz','micro')+'</div><div class="case-route-meter"><span><b>'+solved+'/'+labs.length+'</b> '+L('resueltos','solved')+'</span><span><b>'+earned+' XP</b> '+L('ganados','earned')+'</span>'+(helped?'<span>'+helped+' '+L('con ayuda','with help')+'</span>':'')+'</div>'+
 '<div class="case-stops">'+labs.map((lab,i)=>{
   const done=s.practical[caseRecordKey(world,i)]?.passed===true,withHelp=!done&&learned(caseHelp(world,i));
   const status=done?L('Aprobado','Passed'):withHelp?helpLabel():i===recommended?L('Siguiente','Next up'):'+15 XP';
   return '<button type="button" data-practical="'+world+'" data-case="'+i+'" class="case-stop" data-state="'+(done?'passed':withHelp?'helped':i===recommended?'next':'ready')+'"><span class="case-stop-number">'+String(i+1).padStart(2,'0')+'</span><span class="case-stop-copy"><strong>'+safe(lab.title[side()])+'</strong><small>'+status+'</small></span><span class="case-stop-mark" aria-hidden="true">'+(done?'✓':withHelp?'◐':'›')+'</span></button>'
 }).join('')+'</div><p class="case-route-foot">'+L('Cada caso aprobado suma 15 XP una sola vez. La ayuda sirve para avanzar, no suma puntos.','Each passed case adds 15 XP once. Help lets you move on without awarding points.')+'</p></section>';
}
// A solution preview never updates a draft, XP, grades, or completion.
let solutionPreview=false, solutionDialog=false;
const labAnswer=rule=>rule.options.findIndex((_,n)=>rule.cases.every(([input,expected])=>rule.run(n,input)===expected));
const solutionButton=()=>B(L('Ver solución','Show solution'),'data-show-solution','secondary');
const retrySolution=()=>B(L('Reintentar','Try again'),'data-retry-solution','primary');
const solutionLabel=()=>'<p class="solution-preview-label" role="status">'+L('Solución de referencia. No cuenta como intento.','Reference solution. It does not count as an attempt.')+'</p>';
const currentQuiz=()=>quiz[world][step];
const flowReasons=[
 [['Un webhook puede llegar repetido. Validá el evento y descartá duplicados antes de tocar la agenda.','A webhook can arrive twice. Verify and deduplicate before touching the calendar.'],['Consultá disponibilidad antes de guardar; confirmá solo cuando el guardado haya dado OK.','Check availability before saving; confirm only when the booking has been saved.']],
 [['Reproducir en pruebas te da un caso que podés comprobar. Después corregís y dejás una versión trazable.','Reproducing in staging gives you a repeatable test case. Then fix and version it so the change is traceable.'],['La regresión comprueba que no rompiste lo que ya andaba. Recién después publicás y validás con un chequeo de producción.','Regression tests catch breakage in existing behavior. Only then deploy and verify with a production smoke test.']]
];
function solutionContent(){
 if(page==='words'&&!won&&readyForHelp(phraseHelp())){
  const f=phrases[hat];
  const sentence=(language,label,line)=>'<div class="phrase-solution-line" data-language="'+language+'"><dt>'+label+'</dt><dd lang="'+language+'">'+safe(line)+'</dd></div>';
  return '<div class="phrase-solution"><dl class="phrase-solution-pair">'+
   sentence('en',L('Inglés','English'),f[0])+sentence('es',L('Español','Spanish'),f[1])+'</dl>'+
   '<section class="phrase-solution-note"><h3>'+L('Explicación','Explanation')+'</h3><p>'+safe(f[en()?4:5])+'</p></section>'+
   '<section class="phrase-solution-note"><h3>'+L('Otro ejemplo','Another example')+'</h3><p>'+safe(f[en()?6:7])+'</p></section></div>';
 }
 if(page==='flow'&&!won&&readyForHelp(flowHelp())){
  return '<ol class="outline">'+flows[hat].map(pair=>'<li>'+safe(pair[side()])+'</li>').join('')+'</ol>'+(flowReasons[hat]??flowsMore[hat-originalFlowCount]?.reasons??[]).map(pair=>'<p>'+safe(pair[side()])+'</p>').join('');
 }
 if(page==='quiz'){
  const q=currentQuiz();
  if(q&&picked!==q[3]&&readyForHelp(quizHelp()))return '<p class="text">'+safe(q[2][q[3]][side()])+'</p><p>'+safe(q[en()?4:5])+'</p>';
 }
 if(page==='practical'){
  const lab=activeCase(),r=practicalRecord(world),report=practicalReport(world,r.picks);
  if(readyForHelp(caseHelp())&&(learned(caseHelp())||r.tested&&report.some(x=>x.state==='failed')))return '<ol class="outline">'+lab.rules.map(rule=>'<li><strong>'+safe(rule.options[labAnswer(rule)][side()])+'</strong><p>'+safe(rule.req[side()])+'</p><ul>'+rule.cases.map(([,want,es,english])=>'<li>'+safe(L(es,english))+' → '+safe(rule.out[want][side()])+'</li>').join('')+'</ul></li>').join('')+'</ol>';
 }
 return '';
}
function showSolution(){
 const answer=solutionContent();if(!answer)return;
 const key=page==='quiz'?quizHelp():page==='practical'?caseHelp():sequenceKey();
 if(independentPractice===key)independentPractice=null;
 if(!((page==='quiz'&&s.answered[world+'-'+step])||(page==='practical'&&practicalRecord(world).passed)||((page==='words'||page==='flow')&&sequenceSolved())))coaching().viewed[key]=true;
 solutionPreview=true;solutionDialog=true;render();
 $('#term-body').innerHTML=badge(L('No suma puntos','No points awarded'))+'<h2 id="term-title">'+L('Solución explicada','Solution explained')+'</h2>'+answer;
 if(!term.open){if(term.showModal)term.showModal();else term.setAttribute('open','')}
 $('#close-term')?.focus();
}
function closeSolution(){
 if(!solutionDialog)return;
 solutionDialog=false;
 ($('[data-next-assistance]')||$('[data-retry-solution]'))?.focus({preventScroll:true});
}
term.addEventListener?.('close',closeSolution);
function practicalScreen(){
 const lab=activeCase(),r=practicalRecord(world),report=practicalReport(world,r.picks);
 const helped=learned(caseHelp())&&!r.passed;const shown=solutionPreview?lab.rules.map(labAnswer):r.picks;
 const passed=report.filter(x=>x.state==='passed').length;
 return '<section class="play lab">'+badge(L('Misión ','Mission ')+worlds[world][0]+' · '+L('Caso ','Lab ')+(caseCursor+1)+'/'+practicalBank[world].length)+'<h2>'+safe(lab.title[side()])+'</h2><p class="muted">'+safe(lab.brief[side()])+'</p><div class="panel"><h3>'+L('Requisitos del negocio','Business requirements')+'</h3><ol class="outline">'+lab.rules.map(rule=>'<li>'+safe(rule.req[side()])+'</li>').join('')+'</ol><p class="muted">'+L('Configurá tu solución y probala con datos de ejemplo. No se hacen operaciones reales. Podés ajustar y volver a probar.','Configure your solution and test it on sample data. No live actions are performed. You can adjust it and try again.')+'</p><div class="lab-fields">'+lab.rules.map((rule,i)=>'<label><span>'+safe(rule.label[side()])+'</span><select data-lab-choice="'+i+'"'+(solutionPreview?' disabled':'')+'><option value="">'+L('Elegí una regla','Choose a rule')+'</option>'+rule.options.map((pair,n)=>'<option value="'+n+'"'+(shown[i]===n?' selected':'')+'>'+safe(pair[side()])+'</option>').join('')+'</select></label>').join('')+'</div>'+(solutionPreview?solutionLabel():'')+'<div class="actions">'+(solutionPreview?retrySolution()+' '+solutionButton()+(helped?B(L('Nueva práctica independiente','New independent practice'),'data-replay-lab','micro'):''):(B(L('Probar mi solución','Run my solution'),'data-test-lab'+(report.some(x=>x.state==='missing')?' disabled':''),'primary')+B(L('Limpiar decisiones','Clear decisions'),'data-clear-lab','micro')))+'</div><p class="lab-meta">'+L('Intentos: ','Attempts: ')+r.attempts+(r.passed?' · '+L('Caso aprobado ✓','Lab passed ✓'):'')+'</p>'+(helped?helpState():'')+((r.passed||helped)?B(L('Siguiente caso','Next lab'),'data-next-assistance data-case-next','primary'):'')+'</div>'+
 (r.tested&&!solutionPreview?'<section class="panel lab-report" id="lab-report" tabindex="-1" aria-labelledby="lab-report-title"><div class="lab-result-summary"><div><span class="lab-kicker">'+L('Resultado de la prueba','Test result')+'</span><h3 id="lab-report-title">'+passed+'/'+lab.rules.length+' '+L('requisitos cumplidos','requirements met')+'</h3></div>'+(passed<lab.rules.length?'<div><span>'+helpCounter(caseHelp())+'</span>'+(readyForHelp(caseHelp())?solutionButton():'')+'</div>':'<span class="lab-check-seal" aria-hidden="true">✓</span>')+'</div>'+report.map((part,i)=>'<details class="lab-result" data-state="'+part.state+'"'+(part.state==='failed'?' open':'')+'><summary><span class="lab-result-icon" aria-hidden="true">'+(part.state==='passed'?'✓':'!')+'</span><span><strong class="'+(part.state==='passed'?'lab-pass':'lab-fail')+'">'+(part.state==='passed'?L('Cumple','Passed'):L('Revisá','Needs work'))+'</strong><span class="lab-requirement">'+safe(lab.rules[i].req[side()])+'</span></span></summary><ul>'+part.results.map(x=>'<li><span aria-hidden="true">'+(x.ok?'✓':'!')+'</span> '+safe(x.name)+' → '+safe(lab.rules[i].out[x.actual][side()])+(x.ok?'':' · '+L('No cumple','Does not meet requirement'))+'</li>').join('')+'</ul></details>').join('')+'</section>':'')+
 '<div class="actions">'+B(L('Ver los casos','View labs'),'data-practical-list="'+world+'"')+B(L('Volver al cuestionario','Back to quiz'),'data-resume-quiz')+B(L('← Volver al inicio','← Back home'),'data-view="home"')+'</div></section>';
}
function missionResult(){
 const title=worlds[world][en()?2:3], ids=missionPhrases[world], grades=quiz[world].map((_,i)=>s.first[world+'-'+i]).filter(x=>typeof x==='boolean');
 const t={correct:grades.filter(Boolean).length,total:grades.length,completed:count(world),assisted:assistedQuiz(world),available:quiz[world].length};
 const passed=ids.filter(i=>s.phrased[s.lang+'-'+i]).length;
 const l={correct:passed,assisted:ids.filter(i=>!s.phrased[keyP(i)]&&learned(phraseHelp(i))).length,total:ids.length,attempted:passed>0||ids.some(i=>('p:'+s.lang+'-'+i) in s.review),name:L('Inglés','Spanish')};
 return {title,subtitle:worlds[world][en()?4:5],technical:t,language:l,campaign:{correct:worlds.filter((_,w)=>count(w)===quiz[w].length).length,total:worlds.length}};
}
function missionLanguageRoute(ids){
 const review=ids.find(i=>!s.phrased[keyP(i)]&&!learned(phraseHelp(i)));
 return '<div class="mission-language-route">'+B(review===undefined?L('Repasar frases','Review phrases'):L('Continuar con idiomas','Continue to languages'),'data-mission-phrase="'+(review??ids[0])+'"','secondary')+
 '<details><summary>'+L('Elegir una frase','Choose a phrase')+'</summary><div class="mission-language-picker">'+ids.map((i,n)=>B(L('Frase','Phrase')+' '+(n+1)+(s.phrased[keyP(i)]?' ✓':learned(phraseHelp(i))?' · '+helpLabel():''),'data-mission-phrase="'+i+'"','micro')).join('')+'</div></details></div>';
}
function missionFinish(a,b){
 const m=missionResult(),T=m.technical,J=m.language;
 return '<section class="panel play">'+badge(L('Misión recorrida','Mission run finished'))+'<h2>'+L(a,b)+'</h2>'+sceneBanner(world)+'<div class="stats"><div class="stat"><b>'+T.completed+'/'+T.available+'</b><span>'+L('Desafíos resueltos','Challenges solved')+(T.assisted?' · '+T.assisted+' '+helpLabel():'')+'</span></div><div class="stat"><b>'+(T.total?T.correct+'/'+T.total:L('Sin dato','No data'))+'</b><span>'+L('Acertados de entrada','First-try correct')+'</span></div><div class="stat"><b>'+J.correct+'/'+J.total+'</b><span>'+J.name+' · '+L('frases de esta misión','phrases in this mission')+'</span></div></div><p class="muted">'+L('Resolvé las frases de esta misión para sumar tu resultado de idioma.','Complete this mission’s phrases to add your language result.')+'</p>'+missionLanguageRoute(missionPhrases[world])+'<div class="actions">'+practicalEntry(world)+B(L('Compartir esta misión','Share this mission'),'data-share-mission','secondary')+B(L('← Volver al inicio','← Back home'),'data-view="home"')+B(L('Practicar otra vez','Practice again'),'data-replay-quiz="'+world+'"')+'</div></section>';
}
const quickTerms=window.matchMedia?.('(orientation: landscape) and (min-width: 620px)');
quickTerms?.addEventListener?.('change',e=>{const terms=$('.quiz-gloss');if(terms)terms.open=e.matches});
function game(){
 const [id,,a,b]=worlds[world],q=quiz[world][step];
 if(!q)return missionFinish(a,b);
 const [pEs,pEn,choices,correct,d,e,t]=q,good=picked===correct,shown=solutionPreview?correct:picked;
 const progress='<div class="quiz-progress">'+badge(L('Misión','Mission')+' '+id+' · '+L(a,b))+'<strong>'+(step+1)+' / '+quiz[world].length+'</strong>'+bar(traversed(world)*100/quiz[world].length)+'</div>';
 const question='<h2 id="quiz-question">'+L(pEs,pEn)+'</h2>';
 const glossaryLinks='<details class="quiz-gloss"'+(quickTerms?.matches?' open':'')+'><summary>'+L('Términos de este desafío','Terms in this challenge')+'</summary><div class="terms">'+t.map(x=>pill(x,glossary.findIndex(g=>g[0]===x))).join('')+'</div></details>';
 const nav='<div class="quiz-nav">'+B(L('← Volver al inicio','← Back home'),'data-view="home"','micro')+practicalEntry(world)+'</div>';
 const options='<div class="opts quiz-options">'+choices.map((c,i)=>'<button class="opt '+(shown===i?(good||solutionPreview?'ok':'bad'):'')+'" data-choose="'+i+'" '+(good||solutionPreview?'disabled':'')+'><b aria-hidden="true">'+String.fromCharCode(65+i)+'</b><span>'+c[side()]+'</span><span class="quiz-option-mark" aria-hidden="true">'+(shown===i?(solutionPreview?'✓':'↺'):'›')+'</span></button>').join('')+'</div>';
 const qKey=quizHelp(),qAssisted=learned(qKey)&&!s.answered[world+'-'+step];
 const canContinue=learned(qKey);
 const wrong=(picked!==null||wrongCount(qKey)>0)&&!good&&!solutionPreview;
 const wrongState=wrong?'<div class="quiz-try" role="status"><span class="quiz-try-icon" aria-hidden="true">↺</span><div><strong>'+L('Probá otra vez','Try again')+'</strong><p>'+L('Buscá la opción que deja el resultado verificable y no inventa información.','Look for the option that keeps the outcome verifiable and does not make up facts.')+'</p><small>'+helpCounter(qKey)+'</small></div>'+(readyForHelp(qKey)?solutionButton():'')+'</div>':'';
 const assistedTools=(qAssisted?helpState():'')+((solutionPreview||canContinue)?'<div class="actions">'+(solutionPreview?retrySolution()+' '+solutionButton():'')+(canContinue?B(L('Continuar','Continue'),'data-next data-next-assistance','primary'):'')+'</div>':'');
 const success='<section class="quiz-outcome" aria-labelledby="quiz-outcome-title"><div class="quiz-outcome-copy"><div class="quiz-outcome-tag"><span aria-hidden="true">✓</span><strong id="quiz-outcome-title">'+(qAssisted?helpLabel():L('¡Correcto!','Correct!'))+'</strong></div><p class="quiz-confirmed-answer">'+choices[correct][side()]+'</p><p class="quiz-why-label">'+L('Por qué funciona','Why it works')+'</p><p class="quiz-why">'+L(d,e)+'</p></div><div class="quiz-outcome-action">'+B(step+1===quiz[world].length?L('Ver resultado','See results'):L('Siguiente desafío','Next challenge'),'data-next','primary')+'</div></section>';
 return '<section class="play quiz-stage">'+progress+sceneBanner(world)+'<div class="quiz-sheet" aria-labelledby="quiz-question">'+question+(good?success:wrongState+options+(solutionPreview?solutionLabel():'')+assistedTools)+'</div><aside class="quiz-side">'+glossaryLinks+'</aside>'+nav+'</section>';
}
function setup(){solutionPreview=false;seq=[];gapPick=null;revealed=false;won=false;misses=wrongCount(sequenceKey());msg='';listen=false;const src=page==='flow'?flows[hat].map(v=>v[side()]):phrases[hat][en()?0:1].split(' ');pool=shuffle(src.map((_,i)=>i))}
function openSequence(i,{practice=false}={}){
 const source=page==='flow'?flows:phrases;if(!Number.isInteger(i)||!source[i])return;
 hat=i;setup();independentPractice=null;if(practice)startIndependent(sequenceKey());
 if(!practice&&sequenceSolved()){
  const n=page==='flow'?flows[hat].length:phrases[hat][side()].split(' ').length;
  seq=Array.from({length:n},(_,j)=>j);won=true;msg=page==='flow'?L('Ya resolviste este desafío.','You already solved this challenge.'):L('Ya resolviste esta frase.','You already solved this phrase.');
 }else if(!practice&&learned(sequenceKey()))solutionPreview=true;
}
function nextSequence(){
 if(!sequenceTraversed())return;
 if(page==='flow'){
  const n=flows.findIndex((_,i)=>i>hat&&!sequenceTraversed(i));if(n<0){go('home');return}openSequence(n);
 }else{
  const ids=sequenceScope==='mission'?missionPhrases[world]:phrases.map((_,i)=>i);
  const n=ids.slice(ids.indexOf(hat)+1).find(i=>!sequenceTraversed(i));if(n===undefined){if(sequenceScope==='mission'){solutionPreview=false;page='quiz';render(true)}else go('home');return}openSequence(n);
 }
 render(true);
}
function audio(t){return '<div class="toolbar">'+B('♪ '+L('Escuchar','Listen'),'data-say="'+safe(t)+'"','micro')+B(L('Audio lento','Slow audio'),'data-say="'+safe(t)+'" data-slow','micro')+'</div>'}
const activeGap=()=>page==='words'?phraseGapMore[hat-originalPhraseCount]?.[side()]:undefined;
function buildGap(tokens){
 const [i,distractors]=activeGap(),candidates=[tokens[i],...distractors],shown=won||solutionPreview?0:gapPick;
 const orders=[[1,0,2],[2,1,0],[0,2,1]][hat%3];
 const marker='<span class="gap-slot"'+(shown===null?' aria-label="'+L('Espacio en blanco','Blank')+'"':'')+'>'+(shown===null?'…':safe(candidates[shown]))+'</span>';
 return '<div class="gap-sentence" lang="'+(en()?'en':'es')+'">'+tokens.map((t,k)=>k===i?marker:safe(t)).join(' ')+'</div>'+
  '<div class="gap-choices" role="group" aria-label="'+L('Opciones para completar','Fill-the-gap choices')+'">'+orders.map(n=>B(safe(candidates[n]),'data-gap-pick="'+n+'" aria-pressed="'+(shown===n)+'"'+(won||solutionPreview?' disabled':''),'word')).join('')+'</div>'+
  (solutionPreview?solutionLabel():'')+'<div class="actions">'+(solutionPreview?retrySolution()+' '+solutionButton()+' '+B(L('Nueva práctica independiente','New independent practice'),'data-repeat-sequence','micro'):B(L('Comprobar','Check'),'data-check'+(gapPick===null||won?' disabled':''),'primary')+(readyForHelp(sequenceKey())&&!won?solutionButton():''))+
  (sequenceTraversed()&&!won?B(L('Continuar','Continue'),'data-next-assistance data-next-sequence','primary'):'')+'</div>'+
  (!sequenceSolved()&&learned(sequenceKey())?helpState():'')+(!solutionPreview&&wrongCount(sequenceKey())?'<small class="assist-attempts">'+helpCounter(sequenceKey())+'</small>':'')+
  '<div aria-live="polite">'+(msg&&!solutionPreview?'<div class="explain '+(won?'':'warn')+'">'+msg+'</div>':'')+'</div>';
}
function build(tokens){if(activeGap())return buildGap(tokens);const shown=solutionPreview?tokens.map((_,i)=>i):seq;return '<div class="words puzzle-board'+(solutionPreview?' puzzle-solution':'')+'" aria-label="'+(solutionPreview?L('Orden correcto','Correct order'):L('Orden elegido','Chosen order'))+'">'+(shown.length?shown.map(i=>solutionPreview?'<span class="word solution-piece">'+safe(tokens[i])+'</span>':B(safe(tokens[i]),'data-drop="'+i+'"'+(won?' disabled':''),'word')).join(''):'<span class="muted">'+L('Arrastrá las piezas acá o tocalas en orden.','Drag pieces here or tap them in order.')+'</span>')+'</div><div class="words bank" aria-label="'+L('Piezas disponibles','Available pieces')+'">'+pool.filter(i=>!shown.includes(i)).map(i=>B(safe(tokens[i]),'data-add="'+i+'"','word')).join('')+'</div>'+(solutionPreview?solutionLabel():'')+'<div class="actions">'+(solutionPreview?retrySolution()+' '+solutionButton()+B(L('Nueva práctica independiente','New independent practice'),'data-repeat-sequence','micro'):B(L('Comprobar','Check'),'data-check'+(seq.length!==tokens.length||won?' disabled':''),'primary')+B(L('Deshacer','Undo'),'data-undo'+(!seq.length||won?' disabled':''))+(readyForHelp(sequenceKey())&&!won?solutionButton():''))+(sequenceTraversed()&&!won?B(L('Continuar','Continue'),'data-next-assistance data-next-sequence','primary'):'')+'</div>'+(!sequenceSolved()&&learned(sequenceKey())?helpState():'')+(!solutionPreview&&wrongCount(sequenceKey())?'<small class="assist-attempts">'+helpCounter(sequenceKey())+'</small>':'')+'<div aria-live="polite">'+(msg&&!solutionPreview?'<div class="explain '+(won?'':'warn')+'">'+msg+'</div>':'')+'</div>'}
function previousPhrase(){if(sequenceScope==='mission'){const ids=missionPhrases[world];return ids[ids.indexOf(hat)-1]}return hat>0?hat-1:undefined}
function words(){const f=phrases[hat], target=f[en()?0:1], source=f[en()?1:0], gram=f[en()?4:5];return '<section class="play">'+badge(L('Laboratorio de idiomas','Language lab'))+'<h2>'+L('Decilo en inglés','Say it in Spanish')+'</h2>'+sceneBanner(5)+'<p class="muted">'+L('Entendé la idea, armá la frase y después usala para hablar de un caso.','Understand the idea, build the sentence, then use it to explain a scenario.')+'</p><div class="panel"><div class="topline"><span class="tag">'+L('FRASE','PHRASE')+' '+(sequenceScope==='mission'?missionPhrases[world].indexOf(hat)+1:hat+1)+' / '+(sequenceScope==='mission'?missionPhrases[world].length:phrases.length)+'</span>'+(won||solutionPreview?audio(target):'')+'</div><p class="text" lang="'+(en()?'es':'en')+'">'+safe(source)+'</p><p>'+(activeGap()?L('Elegí la palabra que falta en inglés.','Choose the missing word in Spanish.'):L('Armá la versión en inglés.','Build the Spanish version.'))+'</p>'+build(target.split(' '))+'<div class="toolbar">'+B(revealed?L('Ocultar guía','Hide guide'):L('Ver guía','Show guide'),'data-hint','micro')+'</div>'+(revealed||won?'<div class="explain">'+(won||solutionPreview?'<strong lang="'+(en()?'en':'es')+'">'+safe(target)+'</strong><p>'+L('Suena aprox.','Sounds roughly like')+': <b>'+f[en()?2:3]+'</b></p><p>'+L('Regla','Rule')+': '+gram+'</p><p>'+L('Probá otra','Try a variation')+': '+f[en()?6:7]+'</p>':'<p>'+L('Identificá el verbo primero y separá las palabras que indican tiempo o lugar.','Find the verb first and separate words that indicate time or place.')+'</p>')+'</div>':'')+'<div class="actions">'+(sequenceScope==='mission'?B(L('Volver al resultado','Back to mission result'),'data-mission-back','micro'):'')+B(L('Anterior','Previous'),'data-phrase="-1"'+(previousPhrase()===undefined?' disabled':''))+B(L('Siguiente frase','Next phrase'),'data-next-sequence'+(!sequenceTraversed()||solutionPreview?' disabled':''))+(won?B(L('Practicar otra vez','Practice again'),'data-repeat-sequence','micro'):'')+'</div></div><p class="muted">'+L('Las mayúsculas marcan el acento. La guía es aproximada: copiá el audio, no solo la escritura.','Uppercase marks the stressed syllable. This is an approximation: imitate the audio, not just the spelling.')+'</p></section>'}
function flow(){
 const tokens=flows[hat].map(v=>v[side()]), title=hat===0?L('Turno por chat','Chat booking'):hat===1?L('Corrección en producción','Production fix'):flowsMore[hat-originalFlowCount].title[side()];
 return '<section class="play">'+badge(L('Operación','Operations')+' · '+(hat+1)+' / '+flows.length)+'<h2>'+safe(title)+'</h2>'+sceneBanner(hat===0?2:3)+
 '<p class="muted">'+L('Ordená las acciones según qué debe pasar primero. Si usás teclado, podés tocar las piezas en orden.','Sort the steps by what has to happen first. On a keyboard, you can select the pieces in order.')+'</p><div class="panel">'+build(tokens)+
 '<div class="actions">'+(hat>0?B(L('Anterior','Previous'),'data-flow="'+(hat-1)+'"','micro'):'')+
 (won?B(L('Continuar','Continue'),'data-next-sequence','primary')+B(L('Practicar otra vez','Practice again'),'data-repeat-sequence'):'')+'</div></div></section>';
}
function dict(){return '<section>'+badge(L('Diccionario del laboratorio','Lab dictionary'))+'<h2>'+L('Glosario con audio','Glossary with audio')+'</h2><p class="muted">'+L('Buscá en los dos idiomas. Tocá una palabra para ver significado, ejemplo y pronunciación.','Search in either language. Tap a term for its meaning, example, and pronunciation.')+'</p><label class="toolbar"><input class="search" id="search" aria-label="'+L('Buscar término','Find a term')+'" placeholder="'+L('Ej.: today, webhook, respaldo','E.g. hoy, webhook, backup')+'"></label><div class="gloss" id="results"></div></section>'}
const normal=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function dictList(){const str=normal(filter.trim());const out=glossary.map((g,i)=>[g,i]).filter(([g])=>g.some(x=>normal(x).includes(str)));$('#results').innerHTML=out.map(([g,i])=>B('<div><strong>'+safe(g[en()?0:1])+'</strong><small>'+safe(g[en()?1:0])+'</small></div>','data-term="'+i+'"')).join('')||'<p>'+L('No hay coincidencias. Probá un término más corto.','No matches. Try a shorter term.')+'</p>'}
function openTerm(i){const g=glossary[i];if(!g)return;$('#term-body').innerHTML=badge(L('Ficha de palabra','Word card'))+'<h2 id="term-title" lang="'+(en()?'en':'es')+'">'+g[en()?0:1]+'</h2><p class="text">'+g[en()?1:0]+'</p><p><strong>'+L('Suena aprox.','Sounds roughly like')+':</strong> '+g[en()?2:3]+'</p><p>'+g[en()?4:5]+'</p>'+audio(g[en()?0:1])+'<p lang="'+(en()?'en':'es')+'"><strong>'+g[en()?6:7]+'</strong></p><p>'+g[en()?7:6]+'</p>'+audio(g[en()?6:7]);if(!term.open){if(term.showModal)term.showModal();else term.setAttribute('open','')}}
const interview=[
['Contame un proyecto de automatización en 60 segundos.','Tell me about an automation project in 60 seconds.','Nombrá el problema, tu aporte, cómo lo probaste y el resultado que realmente podés respaldar.','Name the problem, your contribution, how you tested it, and the outcome you can back up.','I connected a messaging channel to a booking system. Then I tested duplicate events and added a human handoff.','Conecté un canal de mensajes con la agenda. Después probé eventos duplicados y agregué una derivación.'],
['Explicá tu entorno local y qué cambia cuando publicás.','Explain your local workspace and what changes when you deploy.','Nombrá al orquestador, las herramientas, la memoria, los permisos y una verificación de producción.','Name the orchestrator, tools, memory, permissions, and one production check.','I split tasks between agents. I test changes locally and use continuous integration before deployment.','Divido las tareas entre agentes. Pruebo cambios en local y uso integración continua antes de desplegar.'],
['Encontraste un turno duplicado. ¿Qué hacés?','You found a duplicate booking. What do you do?','Decí cómo rastreás el evento, evitás repetir el efecto y probás el arreglo.','Explain how you trace the event, avoid repeating the effect, and test the fix.','First, I check the event ID. Then, I test that retries do not create duplicates.','Primero reviso el identificador del evento. Después pruebo que los reintentos no generen duplicados.'],
['La base de conocimiento y el ERP dan precios distintos. ¿Qué harías?','The knowledge base and ERP show different prices. What would you do?','Separá datos estables de operativos, definí la fuente principal y describí el comportamiento ante un fallo.','Separate stable from live data, name the source of truth, and describe how you handle a failure.','I use the ERP for live prices. If it fails, I offer a human handoff.','Uso el sistema de gestión para los precios actuales. Si falla, derivo a una persona.']
];
function roleGuide(){return '<section class="panel play"><span class="eyebrow">'+L('Guía del puesto · temario completo','Role guide · full syllabus')+'</span><h2>'+L('Del relevamiento a producción','From discovery to production')+'</h2><p>'+L('Recorrido para practicar el puesto de Implementación y Soporte de agentes de IA. Lapacho Lab no está afiliado a Clarika.','Practice path for an AI implementation and support role. Lapacho Lab is not affiliated with Clarika.')+'</p><div class="role-guide">'+roleLab.map(([id,es,english,a,b])=>'<details><summary><span class="tag">'+id+'</span> '+L(es,english)+'</summary><p>'+L(a,b)+'</p></details>').join('')+'</div><p class="sources"><a href="https://clarikagroup.com/es/company/careers/positions/254811-especialista-en-implementacion-y-soporte" target="_blank" rel="noopener">'+L('Descripción oficial del puesto','Official role description')+'</a> · <a href="https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html" target="_blank" rel="noopener">'+L('Límites de AWS Lambda','AWS Lambda limits')+'</a> · <a href="https://docs.aws.amazon.com/AmazonECS/latest/developerguide/AWS_Fargate.html" target="_blank" rel="noopener">AWS Fargate</a></p></section>'}
let scenario=0;
function boss(){let v=interview[scenario];return '<section class="play">'+badge(L('Desafío final · práctica libre','Final challenge · free practice'))+'<h2>'+L('Simulador de entrevista','Interview simulator')+'</h2>'+sceneBanner(5)+'<div class="panel"><p class="tag">'+L('CASO','CASE')+' '+(scenario+1)+' / '+interview.length+'</p><h2>'+v[side()]+'</h2><p class="muted">'+L('Respondé en voz alta o anotá tu respuesta. Después compará con el criterio y decilo en el otro idioma.','Answer out loud or write notes. Then compare with the rubric and say it in the other language.')+'</p><label class="toolbar" for="notes">'+L('Tus notas (solo en este navegador)','Your notes (this browser only)')+'</label><textarea id="notes">'+safe(s.notes[scenario]||'')+'</textarea><div class="actions toolbar">'+B(L('Otro caso','Next case'),'data-scenario','primary')+'</div><details><summary>'+L('Ver criterios y una respuesta de ejemplo','See the rubric and a sample answer')+'</summary><div class="explain"><p>'+v[en()?2:3]+'</p><strong>'+v[en()?4:5]+'</strong><p>'+v[en()?5:4]+'</p>'+audio(v[en()?4:5])+'</div></details></div><section class="panel"><h3>'+L('Antes de entrar al Meet','Before the call')+'</h3><ol class="outline"><li>'+L('Mostrá un flujo realista de 3 minutos con datos ficticios y un fallo bien resuelto.','Show a realistic three-minute flow with fictional data and one well-handled error.')+'</li><li>'+L('Preguntá qué se configura, qué se integra y cómo miden los primeros 30 días.','Ask what you configure, what you integrate, and how the team measures the first 30 days.')+'</li><li>'+L('Si no entendés, pedí que lo repitan. No inventes experiencia ni métricas.','If you do not understand, ask them to repeat it. Do not invent experience or metrics.')+'</li></ol></section>'+roleGuide()+'</section>'}
function review(){let due=Object.entries(s.review).filter(([k,r])=>r.d<=Date.now()&&(k.startsWith('q:')||k.startsWith('p:'+s.lang+'-')));return '<section class="play">'+badge(L('Repaso espaciado','Spaced review'))+'<h2>'+L('Lo que conviene repetir','What to practice again')+'</h2><p class="muted">'+L('Acá aparecen los desafíos fallados y los que ya toca volver a practicar en tu ruta de idioma.','Missed challenges and items due for practice in your language route appear here.')+'</p><div class="opts">'+(due.map(([k])=>{const [typ,value]=k.split(':');const bits=value.split('-'), i=Number(bits[1]);return typ==='q'?B(safe(quiz[Number(bits[0])][i][side()]),'data-review-quiz="'+value+'"'):B(safe(phrases[i][en()?1:0]),'data-review-phrase="'+i+'"')}).join('')||'<div class="panel">'+L('Nada pendiente en esta ruta. Podés elegir una misión del mapa.','Nothing due in this route. Pick a mission from the map.')+'</div>')+'</div>'+B(L('← Volver al inicio','← Back home'),'data-view="home"')+'<p class="footer sources">'+L('Método: ', 'Method: ')+'<a href="https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search" target="_blank" rel="noopener">CEFR A1</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/16507066/" target="_blank" rel="noopener">'+L('recuperación activa','retrieval practice')+'</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/19439395/" target="_blank" rel="noopener">'+L('repaso espaciado','spaced practice')+'</a></p></section>'}
function begin(w,i=0,mode='mission'){
 if(!Number.isInteger(w)||!quiz[w])return;
 if(mode==='mission'){missionCursor(w)}
 else{solutionPreview=false;world=w;step=clamp(i,0,quiz[w].length-1);picked=null;quizMode=mode;page='quiz';startIndependent(quizHelp())}
 render(true)
}
function openMissionPhrase(i){
 if(!Number.isInteger(i)||!phrases[i])return;
 page='words';sequenceScope='mission';openSequence(i);
 render(true)
}
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if(b.id==='switch'){solutionPreview=false;if('speechSynthesis' in window)speechSynthesis.cancel();s.lang=en()?'es':'en';persist();if(page==='words'||page==='flow')openSequence(hat);if(term.open)term.close();render();b.focus();return}if('close'in d){if(term.close)term.close();else term.removeAttribute('open');closeSolution();return}
if('showSolution'in d){showSolution();return}
if('retrySolution'in d){solutionPreview=false;render();const focus={quiz:'[data-choose]',practical:'[data-lab-choice]',words:'[data-undo]',flow:'[data-undo]'};$(focus[page])?.focus({preventScroll:true});return}
if(solutionPreview&&['check','choose','testLab','clearLab','add','drop','undo','gapPick'].some(key=>key in d))return;
if('dossierClose'in d){closePlaceDossier();return}
if('dossierStep'in d){const x=Number(d.dossierStep);moveDossier(dossierPhoto+x,'[data-dossier-step="'+x+'"]');return}
if('dossierPhoto'in d){const n=Number(d.dossierPhoto);if(Number.isInteger(n))moveDossier(n,'[data-dossier-photo="'+n+'"]');return}
if('place'in d){openPhoto(+d.place);return}if('community'in d){openPhoto(+d.community,true);return}if(d.say){speak(d.say,'slow'in d);return}if('term'in d){openTerm(+d.term);return}if(d.view){missionSelector=false;hat=0;go(d.view);return}
if('fullscreen'in d){fullscreenGame();return}
if('missionOpen'in d){missionSelector=true;changeMission(recommendedMission(),0,'[data-mission-active]');return}
if('missionClose'in d){missionSelector=false;missionPointer=null;render();$('[data-mission-open]')?.focus({preventScroll:true});return}
if('missionStep'in d){const delta=Number(d.missionStep);changeMission(selectedMission+delta,delta,'[data-mission-step="'+delta+'"]');return}
if('missionIndex'in d){const index=Number(d.missionIndex);changeMission(index,Math.sign(index-selectedMission),'[data-mission-index="'+index+'"]');return}
if('quiz'in d){if('missionSlide'in d&&Date.now()<muteMissionTap)return;missionSelector=false;begin(+d.quiz);return}if('replayQuiz'in d){begin(+d.replayQuiz,0,'replay');return}
if('practicalList'in d){const w=Number(d.practicalList);if(!Number.isInteger(w)||!practicalBank[w])return;world=w;independentPractice=null;go('practical-list');return}
if('practical'in d){openPractical(Number(d.practical),Number(d.case??0));return}
if('caseNext'in d){if(page!=='practical'||!practicalRecord(world).passed&&!learned(caseHelp()))return;const i=nextUnfinishedCase(world,caseCursor);if(i<0){go('practical-list')}else openPractical(world,i);return}
if('replayLab'in d){if(page!=='practical'||!learned(caseHelp()))return;solutionPreview=false;startIndependent(caseHelp());const r=practicalRecord(world);r.picks=[];r.tested=false;render(true);return}
if('testLab'in d){const r=practicalRecord(world),report=practicalReport(world,r.picks);if(report.some(x=>x.state==='missing'))return;r.attempts=Math.min(r.attempts+1,999);r.tested=true;if(report.every(x=>x.state==='passed')){if(!r.passed&&mayEarn(caseHelp())){r.passed=true;activity();clockToast('+15 XP')}}else recordWrong(caseHelp());persist();render();const section=$('#lab-report');section?.focus({preventScroll:true});const box=section?.getBoundingClientRect?.(),nav=$('#nav')?.getBoundingClientRect?.();if(box&&nav&&box.top+65>nav.top)section.scrollIntoView?.({block:'start'});return}
if('clearLab'in d){const r=practicalRecord(world);r.picks=[];r.tested=false;persist();render();$('[data-lab-choice="0"]')?.focus({preventScroll:true});return}
if('resumeQuiz'in d){if('nextAssistance'in d&&quizMode==='mission'&&step<quiz[world].length){missionCursor(world)}else{solutionPreview=false;page='quiz'}render(true);return}
if('shareMission'in d){window.LapachoAchievement?.open(missionResult());return}if('missionPhrase'in d){openMissionPhrase(+d.missionPhrase);return}if('missionBack'in d){solutionPreview=false;step=quiz[world].length;page='quiz';render(true);return}if(d.reviewQuiz){const [w,i]=d.reviewQuiz.split('-').map(Number);begin(w,i,'review');return}if(d.reviewPhrase){page='words';sequenceScope='general';openSequence(+d.reviewPhrase,{practice:true});render(true);return}
if('choose'in d){const cur=currentQuiz(),key=world+'-'+step,index=Number(d.choose);if(!cur||!cur[2][index]||picked===cur[3])return;picked=index;s.attempts++;if(!(key in s.first)&&!s.answered[key])s.first[key]=picked===cur[3];if(picked===cur[3]){if(mayEarn(quizHelp())||s.answered[key]){const award=!s.answered[key];s.answered[key]=1;s.good++;mark('q:'+key,true);if(award){activity();clockToast('+20 XP')}}}else{recordWrong(quizHelp());mark('q:'+key,false)}persist();render();requestAnimationFrame(()=>{
 const target=$(picked===cur[3]?'[data-next]':'[data-choose="'+picked+'"]');target?.focus({preventScroll:true});
 const feedback=$(picked===cur[3]?'.quiz-outcome':'.quiz-try');
 const rect=feedback?.getBoundingClientRect?.(),nav=$('#nav')?.getBoundingClientRect?.();
 if(rect&&nav&&(rect.bottom>nav.top||rect.top<75))feedback.scrollIntoView?.({block:'nearest'});
 });return}
if('next'in d){const q=currentQuiz();if(!q||picked!==q[3]&&!learned(quizHelp()))return;solutionPreview=false;step=quizMode==='mission'?nextPending(world):Math.min(step+1,quiz[world].length);picked=null;if(quizMode==='mission')independentPractice=null;else startIndependent(quizHelp());render(true);return}
if('nextSequence'in d){nextSequence();return}
if('repeatSequence'in d){if(page!=='flow'&&page!=='words')return;openSequence(hat,{practice:true});render(true);return}
if('phrase'in d){const n=previousPhrase();if(n===undefined)return;openSequence(n);render(true);return}
if('flow'in d){const n=Number(d.flow);if(n===1&&hat===0&&!sequenceTraversed(0))return;openSequence(n,{practice:sequenceTraversed(n)});render();root.focus({preventScroll:true});return}
if('scenario'in d){scenario=(scenario+1)%interview.length;render(true);return}
if('hint'in d){revealed=!revealed;render();$('[data-hint]')?.focus({preventScroll:true});return}
if('gapPick'in d){const n=Number(d.gapPick);if(!activeGap()||won||!Number.isInteger(n)||n<0||n>2)return;gapPick=n;msg='';render();$('[data-gap-pick="'+n+'"]')?.focus({preventScroll:true});return}
if(blockDraggedClick(d,ev))return;
if('add'in d){seq.push(+d.add);msg='';render();($( '.bank button')||$('[data-check]'))?.focus({preventScroll:true});return}
if('drop'in d){seq=seq.filter(i=>i!==+d.drop);msg='';render();$('[data-add="'+d.drop+'"]')?.focus({preventScroll:true});return}
if('undo'in d){const i=seq.pop();msg='';render();$('[data-add="'+i+'"]')?.focus({preventScroll:true});return}
if('check'in d){if((page!=='flow'&&page!=='words')||won)return;const key=keyP();const tokens=page==='flow'?flows[hat].map(v=>v[side()]):phrases[hat][en()?0:1].split(' ');const gap=activeGap();if(gap?gapPick===null:seq.length!==tokens.length||new Set(seq).size!==tokens.length||seq.some(i=>!Number.isInteger(i)||i<0||i>=tokens.length))return;won=gap?gapPick===0:seq.map(i=>tokens[i]).join(' ')===tokens.join(' ');if(!won){recordWrong(sequenceKey());misses=wrongCount(sequenceKey())}
if(won){const db=page==='flow'?s.flow:s.phrased,k=page==='flow'?'flow-'+hat:key;if(!db[k]&&mayEarn(sequenceKey())){db[k]=1;activity();clockToast(page==='flow'?'+25 XP':'+15 XP')}if(page==='words'&&(mayEarn(sequenceKey())||db[k]))mark('p:'+key,true);msg=page==='flow'?(hat===0?L('¡Flujo correcto! Solo confirmás cuando la agenda guardó el turno.','Correct! Confirm only after the appointment was saved.'):(hat===1?L('¡Flujo correcto! La corrección se prueba antes de publicarla.','Correct! Verify the fix before releasing it.'):L('¡Flujo correcto!','Workflow in the correct order.')+' '+safe(flowsMore[hat-originalFlowCount].reasons[0][side()]))):L('¡Bien! Escuchá la frase y repetila cambiando una parte.','Nice! Listen and repeat with one detail changed.')}
else{if(page==='words')mark('p:'+key,false);msg=page==='flow'?L('Revisá el orden. ¿Qué se debe verificar antes de ejecutar o confirmar?','Check the order. What must be verified before acting or confirming?'):(gap?L('Esa palabra no encaja. Probá otra.','That word does not fit. Try another.'):L('Revisá el orden y volvé a intentarlo.','Check the order and try again.'))}persist();render();(won?$('[data-next-sequence]:not(:disabled)'):($('[data-gap-pick="'+gapPick+'"]')||$('[data-undo]')))?.focus({preventScroll:true})}});
let puzzlePointer=null,mutePuzzleTap=0;
const blockDraggedClick=(d,e)=>e.detail>0&&Date.now()<mutePuzzleTap&&('add'in d||'drop'in d);
function nextPieceOrder(order,id,receiver,before){
 if(receiver==='bank')return order.filter(n=>n!==id);
 if(receiver!=='board'||id===before)return order;
 const next=order.filter(n=>n!==id),pos=next.indexOf(before);
 next.splice(pos<0?next.length:pos,0,id);return next;
}
function clearPuzzlePointer(){
 const drag=puzzlePointer;puzzlePointer=null;
 drag?.ghost?.remove();
 drag?.piece?.classList.remove('is-dragging');
 for(const el of document.querySelectorAll?.('.puzzle-drop-target')??[])el.classList.remove('puzzle-drop-target');
 return drag;
}
document.addEventListener('pointerdown',e=>{
 if(!['words','flow'].includes(page)||solutionPreview||won||e.isPrimary===false||e.button!==0)return;
 const piece=e.target.closest?.('.bank [data-add],.puzzle-board [data-drop]');
 if(!piece||piece.disabled)return;
 mutePuzzleTap=0; // A new deliberate tap must not inherit the previous drag's click suppression.
 puzzlePointer={pointer:e.pointerId,piece,id:Number(piece.dataset.add??piece.dataset.drop),key:sequenceKey(),x:e.clientX,y:e.clientY};
},{passive:true});
function puzzleDrop(x,y){
 const el=document.elementFromPoint?.(x,y),board=el?.closest('.puzzle-board'),bank=el?.closest('.bank'),chip=board?el.closest('[data-drop]'):null;
 const rect=chip?.getBoundingClientRect();
 const later=rect&&(page==='flow'?y>rect.top+rect.height/2:x>rect.left+rect.width/2);
 const before=Number(chip?.dataset.drop);
 const index=seq.indexOf(before);
 return {el:board??bank,target:board?'board':bank?'bank':'',before:later&&index>=0?seq[index+1]:before};
}
document.addEventListener('pointermove',e=>{
 const drag=puzzlePointer;if(!drag||drag.pointer!==e.pointerId)return;
 if(!drag.ghost){
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
  const ghost=document.createElement('div');
  ghost.className='puzzle-drag-ghost';ghost.setAttribute('aria-hidden','true');ghost.textContent=drag.piece.textContent;
  document.body.append(ghost);drag.ghost=ghost;drag.piece.classList.add('is-dragging');
  try{drag.piece.setPointerCapture(e.pointerId)}catch{}
 }
 drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
 const dest=puzzleDrop(e.clientX,e.clientY);
 if(dest.el!==drag.over){drag.over?.classList.remove('puzzle-drop-target');drag.over=dest.el;drag.over?.classList.add('puzzle-drop-target')}
},{passive:true});
document.addEventListener('pointercancel',e=>{if(puzzlePointer?.pointer===e.pointerId)clearPuzzlePointer()},{passive:true});
document.addEventListener('pointerup',e=>{
 if(puzzlePointer?.pointer!==e.pointerId)return;
 const drag=clearPuzzlePointer();
 if(!drag.ghost)return;
 mutePuzzleTap=Date.now()+300;
 if(solutionPreview||won||!['words','flow'].includes(page)||drag.key!==sequenceKey())return;
 const dest=puzzleDrop(e.clientX,e.clientY);
 if(!dest.target)return;
 const next=nextPieceOrder(seq,drag.id,dest.target,dest.before);
 if(next.join()===seq.join())return;
 seq=next;msg='';render();$('[data-'+(dest.target==='board'?'drop':'add')+'="'+drag.id+'"]')?.focus({preventScroll:true});
},{passive:true});
document.addEventListener('pointerdown',e=>{
 if(page==='home'&&missionSelector&&e.isPrimary!==false&&e.target.closest?.('[data-mission-track]')&&(e.pointerType!=='mouse'||e.button===0))missionPointer={id:e.pointerId,x:e.clientX,y:e.clientY};
},{passive:true});
document.addEventListener('pointercancel',e=>{if(missionPointer?.id===e.pointerId)missionPointer=null},{passive:true});
document.addEventListener('pointerup',e=>{
 if(!missionPointer||e.pointerId!==missionPointer.id)return;
 const dx=e.clientX-missionPointer.x,dy=e.clientY-missionPointer.y;missionPointer=null;
 if(page==='home'&&missionSelector&&Math.abs(dx)>=36&&Math.abs(dx)>Math.abs(dy)*1.3){
   muteMissionTap=Date.now()+260;const step=dx<0?1:-1;changeMission(selectedMission+step,step);
 }
},{passive:true});
document.addEventListener('keydown',e=>{
 if(page!=='home'||!missionSelector||!e.target.closest?.('.mission-picker'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();const d=e.key==='ArrowRight'?1:-1;changeMission(selectedMission+d,d,'[data-mission-active]')}
 else if(e.key==='Escape'){e.preventDefault();missionSelector=false;render();$('[data-mission-open]')?.focus({preventScroll:true})}
});
document.addEventListener('input',e=>{if(e.target.id==='search'){filter=e.target.value;dictList()}if(e.target.id==='notes'){s.notes[scenario]=e.target.value;persist()}});
document.addEventListener('change',e=>{const field=e.target,i=Number(field.dataset?.labChoice),v=field.value===''?null:Number(field.value);if(solutionPreview||page!=='practical'||!Number.isInteger(i)||!activeCase().rules[i]||v!==null&&(!Number.isInteger(v)||v<0||v>=activeCase().rules[i].options.length))return;const r=practicalRecord(world);r.picks[i]=v;r.tested=false;persist();render();$('[data-lab-choice="'+i+'"]')?.focus({preventScroll:true})});
function restore(){
 solutionPreview=false;independentPractice=null;const r=s.resume;if(!r||!['home','quiz','words','flow','dict','boss','review','places','practical','practical-list'].includes(r.page))return;
 page=r.page;world=clamp(r.world,0,worlds.length-1);caseCursor=clamp(r.caseCursor,0,practicalBank[world].length-1);quizMode=['replay','review'].includes(r.quizMode)?r.quizMode:'mission';step=clamp(r.step,0,quiz[world].length);picked=Number.isInteger(r.picked)&&r.picked>=0&&r.picked<=2?r.picked:null;
 if(page==='quiz'&&quizMode==='mission'&&step<quiz[world].length&&!s.answered[world+'-'+step]&&learned(quizHelp())){step=nextPending(world);picked=null}
 if(page==='practical'&&learned(caseHelp())&&!practicalRecord(world).passed&&r.independentPractice!==caseHelp())solutionPreview=true;
 sequenceScope=r.sequenceScope==='mission'?'mission':'general';
 scenario=clamp(r.scenario,0,interview.length-1);hat=clamp(r.hat,0,(page==='flow'?flows.length:phrases.length)-1);
 if(page==='words'||page==='flow'){
  setup();const len=pool.length;const valid=x=>Number.isInteger(x)&&x>=0&&x<len;
  if(Array.isArray(r.pool)&&r.pool.length===len&&r.pool.every(valid)&&new Set(r.pool).size===len)pool=r.pool;
  if(Array.isArray(r.seq)&&r.seq.every(valid)&&new Set(r.seq).size===r.seq.length)seq=r.seq;
  revealed=r.revealed===true;const t=page==='flow'?flows[hat].map(v=>v[side()]):phrases[hat][en()?0:1].split(' ');
  const gap=activeGap();gapPick=gap&&[0,1,2].includes(r.gapPick)?r.gapPick:null;
  won=r.won===true&&(gap?(gapPick===0||sequenceSolved()):seq.map(i=>t[i]).join(' ')===t.join(' '));if(!coaching().wrong[sequenceKey()]&&clamp(r.misses,0,999)>0)coaching().wrong[sequenceKey()]=r.misses;misses=wrongCount(sequenceKey());
  if(!won&&learned(sequenceKey())&&r.independentPractice!==sequenceKey())solutionPreview=true;
  msg=won?L('¡Desafío resuelto!','Challenge solved!'):'';
 }
 const restoredKey=page==='quiz'?quizHelp():page==='practical'?caseHelp():page==='words'||page==='flow'?sequenceKey():'';
 if(r.independentPractice===restoredKey&&learned(restoredKey)&&(page!=='quiz'||quizMode!=='mission'))independentPractice=restoredKey;
}
function openPublicEntry(){
 const fragment=window.location?.hash;
 if(fragment!=='#ingles'&&fragment!=='#banado-la-estrella')return false;
 if(fragment==='#ingles'){page='words';sequenceScope='general';openSequence(firstSequencePending())}
 else{missionCursor(4)}
 if(window.history?.replaceState)window.history.replaceState(null,'',window.location.pathname+window.location.search);
 return true;
}
restore();
openPublicEntry();
render();
