'use strict';
const $=s=>document.querySelector(s), root=$('#screen'), term=$('#term');
const safe=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let s={lang:'en',answered:{},phrased:{},flow:{},review:{},notes:{},activity:{},practical:{},resume:{},first:{},attempts:0,good:0};
try{Object.assign(s,JSON.parse(localStorage.getItem('lapacho-lab-v1'))||{})}catch{}
if(s.bank!=='technical-2026-12'){
 const history=s.history||{};if(Object.keys(s.answered).length)history.intro={answered:{...s.answered},first:{...s.first}};
 s.history=history;s.answered={};s.first={};s.review=Object.fromEntries(Object.entries(s.review).filter(([k])=>!k.startsWith('q:')));
 if(s.resume?.page==='quiz')s.resume={...s.resume,picked:null};s.bank='technical-2026-12';
}
if(!s.practical||typeof s.practical!=='object'||Array.isArray(s.practical))s.practical={};
const oldSolved=()=>Object.keys(s.history?.intro?.answered||{}).length;
function persist(){try{localStorage.setItem('lapacho-lab-v1',JSON.stringify(s))}catch{}}
function activity(){const now=new Date(),day=[now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');s.activity[day]=(s.activity[day]||0)+1;}
function clamp(n,low,high){return Number.isInteger(n)&&n>=low&&n<=high?n:low;}
const en=()=>s.lang==='en', L=(a,b)=>en()?a:b, side=()=>en()?0:1;
let page='home',world=0,step=0,picked=null,quizMode='mission',hat=0,seq=[],pool=[],revealed=false,won=false,misses=0,msg='',filter='',savedTimer,listen=false;
const pct=(a,b)=>Math.round(a*100/b);
const xp=()=>(Object.keys(s.answered).length+oldSolved())*20+Object.keys(s.phrased).length*15+Object.keys(s.flow).length*25;
const count=w=>quiz[w].filter((_,i)=>s.answered[w+'-'+i]).length;
function nextPending(w){const i=quiz[w].findIndex((_,n)=>!s.answered[w+'-'+n]);return i<0?quiz[w].length:i}
function missionCursor(w){world=w;step=nextPending(w);picked=null;quizMode='mission';solutionPreview=false;page='quiz'}
const keyP=()=>s.lang+'-'+hat;
const bar=(v)=>'<div class="bar" role="progressbar" aria-label="'+L('Progreso','Progress')+'" aria-valuenow="'+v+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+v+'%"></i></div>';
const B=(text,attr,css='secondary')=>'<button type="button" class="'+css+'" '+attr+'>'+text+'</button>';
const badge=t=>'<div class="eyebrow">'+t+'</div>';
const pill=(t,i)=>B(safe(t),'data-term="'+i+'"','micro');
const shuffle=a=>{let b=[...a];for(let i=b.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b.length>1&&b.every((x,i)=>x===a[i])?[...b.slice(1),b[0]]:b};
function clockToast(t){$('#toast').textContent=t;clearTimeout(savedTimer);savedTimer=setTimeout(()=>$('#toast').textContent='',2600)}
function speak(text,slow=false){if(!('speechSynthesis' in window)){clockToast(L('El audio no está disponible en este navegador. Usá la guía escrita.','Audio is not available in this browser. Use the written guide.'));return} speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=en()?'en-US':'es-AR';const voices=speechSynthesis.getVoices();const v=voices.find(x=>x.lang.replace('_','-')===u.lang)||voices.find(x=>x.lang.startsWith(u.lang.slice(0,2)));if(v)u.voice=v;u.rate=slow?.72:.96;u.onerror=ev=>{if(!['interrupted','canceled'].includes(ev.error))clockToast(L('No se pudo reproducir. La guía fonética sigue disponible.','Audio could not play. Use the phonetic guide.'))};speechSynthesis.speak(u)}
function mark(k,ok){const r=s.review[k]||{n:0,d:0};if(ok){const days=[1,3,7,14];r.d=Date.now()+86400000*days[Math.min(r.n,3)];r.n++}else{r.d=0;r.n=0}s.review[k]=r}
function labelHead(){document.documentElement.lang=en()?'es-AR':'en';$('#score').textContent=xp()+' XP';const toggle=$('#switch');toggle.innerHTML=en()?'EN <span aria-hidden="true">⇄</span> <b>ES</b>':'ES <span aria-hidden="true">⇄</span> <b>EN</b>';toggle.setAttribute('aria-label',L('Cambiar a ruta para aprender español','Switch to the English-learning route'));toggle.title=toggle.getAttribute('aria-label');$('#skip').textContent=L('Saltar al juego','Skip to the game');$('#nav').setAttribute('aria-label',L('Navegación','Navigation'));$('#close-term').textContent=L('Cerrar','Close');const tabs=[['home','◎',L('Mapa','Map')],['words','◐',L('Idiomas','Languages')],['flow','⌘',L('Operación','Operations')],['dict','▤',L('Glosario','Glossary')],['boss','✦',L('Entrevista','Interview')]];$('#nav').innerHTML=tabs.map(([id,icon,title])=>B('<span aria-hidden="true">'+icon+'</span>'+title,'data-view="'+id+'"'+((page===id||(page==='quiz'&&id==='home'))?' aria-current="page"':''),'navbtn')).join('')}
function render(focus=false){labelHead();if(root.dataset)root.dataset.view=page;root.innerHTML=({home,quiz:game,words,flow,dict,boss,review,places:fieldGuide,practical:practicalScreen})[page]();if(page==='dict'){const input=$('#search');input.value=filter;dictList();}s.resume={page,world,step,picked,quizMode,hat,seq,pool,revealed,won,misses,msg,scenario};persist();window.LapachoAchievement?.observe(s);window.LapachoMotion?.sync(root,page);if(focus){window.scrollTo(0,0);root.focus({preventScroll:true})}}
function go(p){solutionPreview=false;page=p;filter='';if(p==='words'||p==='flow')setup();render(true)}
function shot(p){return '/formosa-v2/'+p.art}
function license(p){return 'https://creativecommons.org/licenses/by-sa/'+p.cc+'/'}
function placeSource(p){return 'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(p.source)}
function placeLink(i){return B(L('Ver el lugar real','See the real place'),'data-place="'+i+'"','micro')}
function sceneBanner(i){const p=places[i];return '<section class="env"><img src="'+shot(p)+'" alt="" width="928" height="580" decoding="async"><div class="env-copy">'+badge(p.area[side()])+'<h3>'+p.title+'</h3><p>'+p.story[side()]+'</p>'+placeLink(i)+'</div></section>'}
function fieldGuide(){return '<section>'+badge(L('Pasaporte formoseño','Formosa field guide'))+'<h2>'+L('Los lugares detrás del juego','The places behind the game')+'</h2><p class="muted">'+L('Las escenas en 3D son interpretaciones jugables. Las fotos documentales son una capa aparte: sin recortes visuales, filtros ni elementos encima.','The 3D scenes are playable interpretations. Documentary photos are separate: no visible crops, filters, or overlays.')+'</p><div class="grid place-grid">'+places.map((p,i)=>'<article class="card"><img src="'+shot(p)+'" alt="" width="928" height="580" loading="lazy" decoding="async"><div class="card-inner">'+badge(p.area[side()])+'<h3>'+p.title+'</h3>'+placeLink(i)+'</div></article>').join('')+'</div><div class="panel"><h2>'+L('Postales de la comunidad','Community postcards')+'</h2><p>'+L('Archivos compartidos por la comunidad, mostrados tal como llegaron.','Community submissions, shown as received.')+'</p><div class="postcards">'+communityPhotos.map((c,i)=>B(safe(c[side()]),'data-community="'+i+'"','micro')).join('')+'</div></div></section>'}
function openPhoto(i,user=false){const p=places[i],c=communityPhotos[i];if(user&&!c||!user&&!p)return;
 const title=user?c[side()]:p.title;
 const src='/formosa-v2/'+(user?c[2]:p.photo);
 $('#term-body').innerHTML=badge(user?L('Postal de la comunidad','Community postcard'):L('Foto del lugar real','Photo of the real place'))+'<h2 id="term-title">'+safe(title)+'</h2><img class="real-photo" alt="'+safe(title)+'" src="'+src+'" decoding="async">'+(user?'<p>'+L('Archivo presentado por la comunidad; sin modificación en el laboratorio.','Community-submitted file; unmodified by the lab.')+'</p>':'<p><a href="'+placeSource(p)+'" target="_blank" rel="noopener">'+safe(p.author)+' · Wikimedia Commons</a> · <a href="'+license(p)+'" target="_blank" rel="noopener">CC BY-SA '+p.cc+'</a></p>');
 if(!term.open){if(term.showModal)term.showModal();else term.setAttribute('open','')}}
function mangoLink(){return '<a class="mango-link" href="https://zerojsx.com/republica-mango/juego/index.html" target="_blank" rel="noopener noreferrer" aria-label="'+L('Jugar República Mango, de Zerojsx (abre en otra pestaña)','Play República Mango by Zerojsx (opens in a new tab)')+'"><span class="mango-icon" aria-hidden="true">✦</span><span class="mango-label"><strong>República Mango</strong><small>'+L('Juego formoseño de Zerojsx','A Formosa game by Zerojsx')+'</small></span><span class="mango-cta" aria-hidden="true">'+L('Jugar','Play')+' ↗</span></a>'}
function home(){const clear=Object.keys(s.answered).length,due=Object.values(s.review).filter(r=>r.d<=Date.now()).length;const next=worlds.findIndex((_,i)=>count(i)<4);return mangoLink()+'<section class="hero hero-world"><div class="hero-copy">'+badge(L('Laboratorio bilingüe · Formosa.dev','Bilingual lab · Formosa.dev'))+'<h1>'+L('Entrená como<br><span class="accent">agente.</span>','Train like<br><span class="accent">an agent.</span>')+'</h1><p>'+L('Jugá con escenarios reales de IA, armá flujos y aprendé a explicar lo que hacés. En dos idiomas.','Play through realistic AI scenarios, build workflows, and learn to explain your work. In two languages.')+'</p><div class="actions">'+B(clear>=24?L('Ver tus resultados','See your results'):L('Entrar al laboratorio','Enter the lab'),'data-quiz="'+Math.max(0,next)+'"','primary')+B(L('Ver el mapa real','Explore Formosa'),'data-view="places"')+'</div></div><div class="hero-art field-coordinates"><small>FORMOSA · ARG</small><b>BAÑADO LA ESTRELLA</b><a href="'+placeSource(places[4])+'" target="_blank" rel="noopener noreferrer">Iro Bosero · CC BY-SA 4.0</a></div></section><div class="stats"><div class="stat"><b>'+clear+'/24</b><span>'+L('Desafíos técnicos','Tech challenges')+'</span></div><div class="stat"><b>'+Object.keys(s.phrased).length+'/20</b><span>'+L('Frases armadas','Phrases built')+'</span></div><div class="stat"><b>'+Math.floor(xp()/100+1)+'</b><span>'+L('Nivel actual','Current level')+'</span></div></div><div class="headrow"><div>'+badge(L('Elegí una misión','Choose a mission'))+'<h2>'+L('Mapa de entrenamiento','Training map')+'</h2></div>'+B(L('Repasar','Review')+' · '+due,'data-view="review"','micro')+'</div><div class="grid scene-grid">'+worlds.map(([id,ic,a,b,d,e],i)=>'<button class="card scene-card" data-quiz="'+i+'"><img class="scene-thumb" src="'+shot(places[i])+'" alt="" width="928" height="580" loading="lazy" decoding="async"><div class="card-inner"><div class="line"><span class="glyph" aria-hidden="true">'+ic+'</span><span class="tag">'+(count(i)===4?L('COMPLETA','COMPLETE'):L('MISIÓN','MISSION')+' '+id)+'</span></div><h3>'+L(a,b)+'</h3><span class="place-name">'+places[i].title+'</span><p class="muted">'+L(d,e)+'</p>'+bar(count(i)*25)+'</div></button>').join('')+'</div>'+(oldSolved()?'<p class="footer">'+L('Tu práctica anterior sigue guardada: ','Your earlier practice is saved: ')+oldSolved()+' '+L('retos de la edición inicial. Las preguntas nuevas tienen un resultado separado.','introductory challenges. The new technical bank has a separate score.')+'</p>':'')+'<div class="footer">'+L('Sin cuenta. El avance queda en este navegador.','No account. Progress stays in this browser.')+' · <a href="/sobre-lapacho">'+L('Qué es Lapacho Lab','About Lapacho Lab')+'</a> · <a href="https://formosa.dev.ar/" target="_blank" rel="noopener"><img class="footer-logo" src="/brand-wide.webp" alt="Formosa.dev" width="138" height="41"></a></div>'}
function practicalRecord(w){
 const r=s.practical[w];if(r&&typeof r==='object'&&Array.isArray(r.picks)&&Number.isInteger(r.attempts)&&r.attempts>=0)return r;
 return (s.practical[w]={picks:[],attempts:0,tested:false,passed:false});
}
function practicalReport(w,picks){
 return practicalLabs[w].rules.map(({options,cases,run},i)=>{
  const choice=picks[i];if(!Number.isInteger(choice)||!options[choice])return {state:'missing',results:[]};
  const results=cases.map(([input,expect,es,english])=>{const actual=run(choice,input);return {actual,ok:actual===expect,name:L(es,english)}});
  return {state:results.every(x=>x.ok)?'passed':'failed',results};
 });
}
function practicalEntry(w){
 return B(L('Caso práctico','Practice lab')+(practicalRecord(w).passed?' ✓':''),'data-practical="'+w+'"','micro');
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
 if(page==='words'&&!won&&misses>0){
  const f=phrases[hat];
  return '<p class="text" lang="'+(en()?'en':'es')+'">'+safe(f[side()])+'</p><p>'+safe(f[en()?4:5])+'</p><p>'+L('Otro ejemplo: ','Another example: ')+safe(f[en()?6:7])+'</p>';
 }
 if(page==='flow'&&!won&&misses>0){
  return '<ol class="outline">'+flows[hat].map(pair=>'<li>'+safe(pair[side()])+'</li>').join('')+'</ol>'+flowReasons[hat].map(pair=>'<p>'+safe(pair[side()])+'</p>').join('');
 }
 if(page==='quiz'){
  const q=currentQuiz();
  if(q&&picked!==null&&picked!==q[3])return '<p class="text">'+safe(q[2][q[3]][side()])+'</p><p>'+safe(q[en()?4:5])+'</p>';
 }
 if(page==='practical'){
  const lab=practicalLabs[world],r=practicalRecord(world),report=practicalReport(world,r.picks);
  if(r.tested&&report.some(x=>x.state==='failed'))return '<ol class="outline">'+lab.rules.map(rule=>'<li><strong>'+safe(rule.options[labAnswer(rule)][side()])+'</strong><p>'+safe(rule.req[side()])+'</p><ul>'+rule.cases.map(([,want,es,english])=>'<li>'+safe(L(es,english))+' → '+safe(rule.out[want][side()])+'</li>').join('')+'</ul></li>').join('')+'</ol>';
 }
 return '';
}
function showSolution(){
 const answer=solutionContent();if(!answer)return;
 solutionPreview=true;solutionDialog=true;render();
 $('#term-body').innerHTML=badge(L('No suma puntos','No points awarded'))+'<h2 id="term-title">'+L('Solución explicada','Solution explained')+'</h2>'+answer;
 if(!term.open){if(term.showModal)term.showModal();else term.setAttribute('open','')}
 $('#close-term')?.focus();
}
function closeSolution(){
 if(!solutionDialog)return;
 solutionDialog=false;
 $('[data-retry-solution]')?.focus({preventScroll:true});
}
term.addEventListener?.('close',closeSolution);
function practicalScreen(){
 const lab=practicalLabs[world],r=practicalRecord(world),report=practicalReport(world,r.picks);
 const shown=solutionPreview?lab.rules.map(labAnswer):r.picks;
 const passed=report.filter(x=>x.state==='passed').length;
 return '<section class="play lab">'+badge(L('Caso práctico · Misión ','Practice lab · Mission ')+worlds[world][0])+'<h2>'+safe(lab.title[side()])+'</h2><p class="muted">'+safe(lab.brief[side()])+'</p><div class="panel"><h3>'+L('Requisitos del negocio','Business requirements')+'</h3><ol class="outline">'+lab.rules.map(rule=>'<li>'+safe(rule.req[side()])+'</li>').join('')+'</ol><p class="muted">'+L('Configurá tu solución y probala con datos de ejemplo. No se hacen operaciones reales. Podés ajustar y volver a probar.','Configure your solution and test it on sample data. No live actions are performed. You can adjust it and try again.')+'</p><div class="lab-fields">'+lab.rules.map((rule,i)=>'<label><span>'+safe(rule.label[side()])+'</span><select data-lab-choice="'+i+'"'+(solutionPreview?' disabled':'')+'><option value="">'+L('Elegí una regla','Choose a rule')+'</option>'+rule.options.map((pair,n)=>'<option value="'+n+'"'+(shown[i]===n?' selected':'')+'>'+safe(pair[side()])+'</option>').join('')+'</select></label>').join('')+'</div>'+(solutionPreview?solutionLabel():'')+'<div class="actions">'+(solutionPreview?retrySolution()+' '+solutionButton():(B(L('Probar mi solución','Run my solution'),'data-test-lab'+(report.some(x=>x.state==='missing')?' disabled':''),'primary')+B(L('Limpiar decisiones','Clear decisions'),'data-clear-lab','micro')))+'</div><p class="lab-meta">'+L('Intentos: ','Attempts: ')+r.attempts+(r.passed?' · '+L('Caso aprobado ✓','Lab passed ✓'):'')+'</p></div>'+
 (r.tested&&!solutionPreview?'<section class="panel lab-report" id="lab-report" tabindex="-1" aria-labelledby="lab-report-title"><div class="lab-result-summary"><div><span class="lab-kicker">'+L('Resultado de la prueba','Test result')+'</span><h3 id="lab-report-title">'+passed+'/'+lab.rules.length+' '+L('requisitos cumplidos','requirements met')+'</h3></div>'+(passed<lab.rules.length?solutionButton():'<span class="lab-check-seal" aria-hidden="true">✓</span>')+'</div>'+report.map((part,i)=>'<details class="lab-result" data-state="'+part.state+'"'+(part.state==='failed'?' open':'')+'><summary><span class="lab-result-icon" aria-hidden="true">'+(part.state==='passed'?'✓':'!')+'</span><span><strong class="'+(part.state==='passed'?'lab-pass':'lab-fail')+'">'+(part.state==='passed'?L('Cumple','Passed'):L('Revisá','Needs work'))+'</strong><span class="lab-requirement">'+safe(lab.rules[i].req[side()])+'</span></span></summary><ul>'+part.results.map(x=>'<li><span aria-hidden="true">'+(x.ok?'✓':'!')+'</span> '+safe(x.name)+' → '+safe(lab.rules[i].out[x.actual][side()])+(x.ok?'':' · '+L('No cumple','Does not meet requirement'))+'</li>').join('')+'</ul></details>').join('')+'</section>':'')+
 '<div class="actions">'+B(L('Volver al cuestionario','Back to quiz'),'data-resume-quiz')+B(L('Volver al mapa','Back to map'),'data-view="home"')+'</div></section>';
}
function missionResult(){
 const title=worlds[world][en()?2:3], ids=missionPhrases[world], grades=quiz[world].map((_,i)=>s.first[world+'-'+i]).filter(x=>typeof x==='boolean');
 const t={correct:grades.filter(Boolean).length,total:grades.length,completed:count(world),available:quiz[world].length};
 const passed=ids.filter(i=>s.phrased[s.lang+'-'+i]).length;
 const l={correct:passed,total:ids.length,attempted:passed>0||ids.some(i=>('p:'+s.lang+'-'+i) in s.review),name:L('Inglés','Spanish')};
 return {title,subtitle:worlds[world][en()?4:5],technical:t,language:l,campaign:{correct:worlds.filter((_,w)=>count(w)===quiz[w].length).length,total:worlds.length}};
}
function missionFinish(a,b){
 const m=missionResult(),T=m.technical,J=m.language;
 return '<section class="panel play">'+badge(L('Misión recorrida','Mission run finished'))+'<h2>'+L(a,b)+'</h2>'+sceneBanner(world)+'<div class="stats"><div class="stat"><b>'+T.completed+'/'+T.available+'</b><span>'+L('Desafíos resueltos','Challenges solved')+'</span></div><div class="stat"><b>'+(T.total?T.correct+'/'+T.total:L('Sin dato','No data'))+'</b><span>'+L('Acertados de entrada','First-try correct')+'</span></div><div class="stat"><b>'+J.correct+'/'+J.total+'</b><span>'+J.name+' · '+L('frases de esta misión','phrases in this mission')+'</span></div></div><p class="muted">'+L('Resolvé las frases de esta misión para sumar tu resultado de idioma.','Complete this mission’s phrases to add your language result.')+'</p><div class="actions toolbar">'+missionPhrases[world].map((i,n)=>B(L('Frase','Phrase')+' '+(n+1)+(s.phrased[s.lang+'-'+i]?' ✓':''),'data-mission-phrase="'+i+'"','micro')).join('')+'</div><div class="actions">'+practicalEntry(world)+B(L('Compartir esta misión','Share this mission'),'data-share-mission','secondary')+B(L('Volver al mapa','Back to map'),'data-view="home"')+B(L('Practicar otra vez','Practice again'),'data-replay-quiz="'+world+'"')+'</div></section>';
}
function game(){
 const [id,,a,b]=worlds[world],q=quiz[world][step];
 if(!q)return missionFinish(a,b);
 const [pEs,pEn,choices,correct,d,e,t]=q,good=picked===correct,shown=solutionPreview?correct:picked;
 const progress='<div class="quiz-progress">'+badge(L('Misión','Mission')+' '+id+' · '+L(a,b))+'<strong>'+(step+1)+' / '+quiz[world].length+'</strong>'+bar(count(world)*100/quiz[world].length)+'</div>';
 const question='<h2 id="quiz-question">'+L(pEs,pEn)+'</h2>';
 const glossaryLinks='<details class="quiz-gloss"><summary>'+L('Términos de este desafío','Terms in this challenge')+'</summary><div class="terms">'+t.map(x=>pill(x,glossary.findIndex(g=>g[0]===x))).join('')+'</div></details>';
 const nav='<div class="quiz-nav">'+B(L('Volver al mapa','Back to map'),'data-view="home"','micro')+practicalEntry(world)+'</div>';
 const options='<div class="opts quiz-options">'+choices.map((c,i)=>'<button class="opt '+(shown===i?(good||solutionPreview?'ok':'bad'):'')+'" data-choose="'+i+'" '+(good||solutionPreview?'disabled':'')+'><b aria-hidden="true">'+String.fromCharCode(65+i)+'</b><span>'+c[side()]+'</span><span class="quiz-option-mark" aria-hidden="true">'+(shown===i?(solutionPreview?'✓':'↺'):'›')+'</span></button>').join('')+'</div>';
 const wrong=picked!==null&&!good&&!solutionPreview;
 const wrongState=wrong?'<div class="quiz-try" role="status"><span class="quiz-try-icon" aria-hidden="true">↺</span><div><strong>'+L('Probá otra vez','Try again')+'</strong><p>'+L('Buscá la opción que deja el resultado verificable y no inventa información.','Look for the option that keeps the outcome verifiable and does not make up facts.')+'</p></div>'+solutionButton()+'</div>':'';
 const success='<section class="quiz-outcome" aria-labelledby="quiz-outcome-title"><div class="quiz-outcome-copy"><div class="quiz-outcome-tag"><span aria-hidden="true">✓</span><strong id="quiz-outcome-title">'+L('¡Correcto!','Correct!')+'</strong></div><p class="quiz-confirmed-answer">'+choices[correct][side()]+'</p><p class="quiz-why-label">'+L('Por qué funciona','Why it works')+'</p><p class="quiz-why">'+L(d,e)+'</p></div><div class="quiz-outcome-action">'+B(step+1===quiz[world].length?L('Ver resultado','See results'):L('Siguiente desafío','Next challenge'),'data-next','primary')+'</div></section>';
 return '<section class="play quiz-stage">'+progress+sceneBanner(world)+'<div class="quiz-sheet" aria-labelledby="quiz-question">'+question+(good?success:wrongState+options+(solutionPreview?solutionLabel()+'<div class="actions">'+retrySolution()+' '+solutionButton()+'</div>':''))+glossaryLinks+nav+'</div></section>';
}
function setup(){solutionPreview=false;seq=[];revealed=false;won=false;misses=0;msg='';listen=false;const src=page==='flow'?flows[hat].map(v=>v[side()]):phrases[hat][en()?0:1].split(' ');pool=shuffle(src.map((_,i)=>i))}
function audio(t){return '<div class="toolbar">'+B('♪ '+L('Escuchar','Listen'),'data-say="'+safe(t)+'"','micro')+B(L('Audio lento','Slow audio'),'data-say="'+safe(t)+'" data-slow','micro')+'</div>'}
function build(tokens){const shown=solutionPreview?tokens.map((_,i)=>i):seq;return '<div class="words puzzle-board'+(solutionPreview?' puzzle-solution':'')+'" aria-label="'+(solutionPreview?L('Orden correcto','Correct order'):L('Orden elegido','Chosen order'))+'">'+(shown.length?shown.map(i=>solutionPreview?'<span class="word solution-piece">'+safe(tokens[i])+'</span>':B(safe(tokens[i]),'data-drop="'+i+'"'+(won?' disabled':''),'word')).join(''):'<span class="muted">'+L('Tocá las piezas en el orden correcto.','Tap the pieces in the correct order.')+'</span>')+'</div><div class="words bank" aria-label="'+L('Piezas disponibles','Available pieces')+'">'+pool.filter(i=>!shown.includes(i)).map(i=>B(safe(tokens[i]),'data-add="'+i+'"','word')).join('')+'</div>'+(solutionPreview?solutionLabel():'')+'<div class="actions">'+(solutionPreview?retrySolution()+' '+solutionButton():B(L('Comprobar','Check'),'data-check'+(seq.length!==tokens.length||won?' disabled':''),'primary')+B(L('Deshacer','Undo'),'data-undo'+(!seq.length||won?' disabled':''))+(misses>0&&!won?solutionButton():''))+'</div><div aria-live="polite">'+(msg&&!solutionPreview?'<div class="explain '+(won?'':'warn')+'">'+msg+'</div>':'')+'</div>'}
function words(){const f=phrases[hat], target=f[en()?0:1], source=f[en()?1:0], gram=f[en()?4:5];return '<section class="play">'+badge(L('Laboratorio de idiomas · nivel inicial','Language lab · beginner level'))+'<h2>'+L('Decilo en inglés','Say it in Spanish')+'</h2>'+sceneBanner(5)+'<p class="muted">'+L('Entendé la idea, armá la frase y después usala para hablar de un caso.','Understand the idea, build the sentence, then use it to explain a scenario.')+'</p><div class="panel"><div class="topline"><span class="tag">'+L('FRASE','PHRASE')+' '+(hat+1)+' / '+phrases.length+'</span>'+audio(target)+'</div><p class="text" lang="'+(en()?'es':'en')+'">'+safe(source)+'</p><p>'+L('Armá la versión en inglés.','Build the Spanish version.')+'</p>'+build(target.split(' '))+'<div class="toolbar">'+B(revealed?L('Ocultar guía','Hide guide'):L('Ver guía','Show guide'),'data-hint','micro')+'</div>'+(revealed||won?'<div class="explain"><strong lang="'+(en()?'en':'es')+'">'+safe(target)+'</strong><p>'+L('Suena aprox.','Sounds roughly like')+': <b>'+f[en()?2:3]+'</b></p><p>'+L('Regla','Rule')+': '+gram+'</p><p>'+L('Probá otra','Try a variation')+': '+f[en()?6:7]+'</p></div>':'')+'<div class="actions">'+(step===quiz[world].length?B(L('Volver al resultado','Back to mission result'),'data-mission-back','micro'):'')+B(L('Anterior','Previous'),'data-phrase="-1"'+(hat===0?' disabled':''))+B(L('Siguiente frase','Next phrase'),'data-phrase="1"'+(hat===phrases.length-1?' disabled':''))+'</div></div><p class="muted">'+L('Las mayúsculas marcan el acento. La guía es aproximada: copiá el audio, no solo la escritura.','Uppercase marks the stressed syllable. This is an approximation: imitate the audio, not just the spelling.')+'</p></section>'}
function flow(){const tokens=flows[hat].map(v=>v[side()]);return '<section class="play">'+badge(L('Juego de secuencia','Sequence game'))+'<h2>'+L('Armá el flujo','Build the workflow')+'</h2>'+sceneBanner(hat===0?2:3)+'<p class="muted">'+L('Ordená las acciones. Acertar requiere entender qué ocurre antes de confirmar un resultado.','Order the steps. To win, understand what must happen before confirming an outcome.')+'</p><div class="panel"><div class="actions">'+B(L('Turno por chat','Chat booking'),'data-flow="0"',hat===0?'primary':'secondary')+B(L('Corrección en producción','Production fix'),'data-flow="1"',hat===1?'primary':'secondary')+'</div>'+build(tokens)+'</div></section>'}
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
function review(){let due=Object.entries(s.review).filter(([k,r])=>r.d<=Date.now()&&(k.startsWith('q:')||k.startsWith('p:'+s.lang+'-')));return '<section class="play">'+badge(L('Repaso espaciado','Spaced review'))+'<h2>'+L('Lo que conviene repetir','What to practice again')+'</h2><p class="muted">'+L('Acá aparecen los desafíos fallados y los que ya toca volver a practicar en tu ruta de idioma.','Missed challenges and items due for practice in your language route appear here.')+'</p><div class="opts">'+(due.map(([k])=>{const [typ,value]=k.split(':');const bits=value.split('-'), i=Number(bits[1]);return typ==='q'?B(safe(quiz[Number(bits[0])][i][side()]),'data-review-quiz="'+value+'"'):B(safe(phrases[i][en()?1:0]),'data-review-phrase="'+i+'"')}).join('')||'<div class="panel">'+L('Nada pendiente en esta ruta. Podés elegir una misión del mapa.','Nothing due in this route. Pick a mission from the map.')+'</div>')+'</div>'+B(L('Volver al mapa','Back to map'),'data-view="home"')+'<p class="footer sources">'+L('Método: ', 'Method: ')+'<a href="https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search" target="_blank" rel="noopener">CEFR A1</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/16507066/" target="_blank" rel="noopener">'+L('recuperación activa','retrieval practice')+'</a> · <a href="https://pubmed.ncbi.nlm.nih.gov/19439395/" target="_blank" rel="noopener">'+L('repaso espaciado','spaced practice')+'</a></p></section>'}
function begin(w,i=0,mode='mission'){
 if(!Number.isInteger(w)||!quiz[w])return;
 if(mode==='mission'){missionCursor(w)}
 else{solutionPreview=false;world=w;step=clamp(i,0,quiz[w].length-1);picked=null;quizMode=mode;page='quiz'}
 render(true)
}
function openMissionPhrase(i){
 if(!Number.isInteger(i)||!phrases[i])return;
 hat=i;page='words';setup();
 if(s.phrased[keyP()]){seq=phrases[hat][side()].split(' ').map((_,j)=>j);won=true;msg=L('Ya resolviste esta frase.','You already solved this phrase.')}
 render(true)
}
document.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;if(b.id==='switch'){solutionPreview=false;if('speechSynthesis' in window)speechSynthesis.cancel();s.lang=en()?'es':'en';persist();if(page==='words'||page==='flow')setup();if(term.open)term.close();render();b.focus();return}if('close'in d){if(term.close)term.close();else term.removeAttribute('open');closeSolution();return}
if('showSolution'in d){showSolution();return}
if('retrySolution'in d){solutionPreview=false;render();const focus={quiz:'[data-choose]',practical:'[data-lab-choice]',words:'[data-undo]',flow:'[data-undo]'};$(focus[page])?.focus({preventScroll:true});return}
if(solutionPreview&&['check','choose','testLab','clearLab','add','drop','undo','next'].some(key=>key in d))return;
if('place'in d){openPhoto(+d.place);return}if('community'in d){openPhoto(+d.community,true);return}if(d.say){speak(d.say,'slow'in d);return}if('term'in d){openTerm(+d.term);return}if(d.view){hat=0;go(d.view);return}if('quiz'in d){begin(+d.quiz);return}if('replayQuiz'in d){begin(+d.replayQuiz,0,'replay');return}
if('practical'in d){const w=Number(d.practical);if(!practicalLabs[w])return;world=w;go('practical');return}
if('testLab'in d){const r=practicalRecord(world),report=practicalReport(world,r.picks);if(report.some(x=>x.state==='missing'))return;r.attempts=Math.min(r.attempts+1,999);r.tested=true;if(report.every(x=>x.state==='passed')&&!r.passed){r.passed=true;activity()}persist();render();const section=$('#lab-report');section?.focus({preventScroll:true});const box=section?.getBoundingClientRect?.(),nav=$('#nav')?.getBoundingClientRect?.();if(box&&nav&&box.top+65>nav.top)section.scrollIntoView?.({block:'start'});return}
if('clearLab'in d){const r=practicalRecord(world);r.picks=[];r.tested=false;persist();render();$('[data-lab-choice="0"]')?.focus({preventScroll:true});return}
if('resumeQuiz'in d){solutionPreview=false;page='quiz';render(true);return}
if('shareMission'in d){window.LapachoAchievement?.open(missionResult());return}if('missionPhrase'in d){openMissionPhrase(+d.missionPhrase);return}if('missionBack'in d){solutionPreview=false;step=quiz[world].length;page='quiz';render(true);return}if(d.reviewQuiz){const [w,i]=d.reviewQuiz.split('-').map(Number);begin(w,i,'review');return}if(d.reviewPhrase){hat=+d.reviewPhrase;go('words');return}
if('choose'in d){const cur=quiz[world][step],key=world+'-'+step;picked=+d.choose;s.attempts++;if(!(key in s.first)&&!s.answered[key])s.first[key]=picked===cur[3];if(picked===cur[3]){const award=!s.answered[key];s.answered[key]=1;s.good++;mark('q:'+key,true);if(award){activity();clockToast('+20 XP')}}else mark('q:'+key,false);persist();render();requestAnimationFrame(()=>{
 const target=$(picked===cur[3]?'[data-next]':'[data-choose="'+picked+'"]');target?.focus({preventScroll:true});
 const feedback=$(picked===cur[3]?'.quiz-outcome':'.quiz-try');
 const rect=feedback?.getBoundingClientRect?.(),nav=$('#nav')?.getBoundingClientRect?.();
 if(rect&&nav&&(rect.bottom>nav.top||rect.top<75))feedback.scrollIntoView?.({block:'nearest'});
 });return}
if('next'in d){if(picked!==quiz[world][step]?.[3])return;step=quizMode==='mission'?nextPending(world):Math.min(step+1,quiz[world].length);picked=null;render(true);return}
if('phrase'in d){hat+=+d.phrase;setup();render(true);return}
if('flow'in d){hat=+d.flow;setup();render();root.focus({preventScroll:true});return}
if('scenario'in d){scenario=(scenario+1)%interview.length;render(true);return}
if('hint'in d){revealed=!revealed;render();$('[data-hint]')?.focus({preventScroll:true});return}
if('add'in d){seq.push(+d.add);msg='';render();($( '.bank button')||$('[data-check]'))?.focus({preventScroll:true});return}
if('drop'in d){seq=seq.filter(i=>i!==+d.drop);msg='';render();$('[data-add="'+d.drop+'"]')?.focus({preventScroll:true});return}
if('undo'in d){const i=seq.pop();msg='';render();$('[data-add="'+i+'"]')?.focus({preventScroll:true});return}
if('check'in d){const key=keyP();const tokens=page==='flow'?flows[hat].map(v=>v[side()]):phrases[hat][en()?0:1].split(' ');won=seq.map(i=>tokens[i]).join(' ')===tokens.join(' ');misses+=won?0:1;
if(won){const db=page==='flow'?s.flow:s.phrased,k=page==='flow'?'flow-'+hat:key;if(!db[k]){db[k]=1;activity();clockToast(page==='flow'?'+25 XP':'+15 XP')}if(page==='words')mark('p:'+key,true);msg=page==='flow'?(hat===0?L('¡Flujo correcto! Solo confirmás cuando la agenda guardó el turno.','Correct! Confirm only after the appointment was saved.'):L('¡Flujo correcto! La corrección se prueba antes de publicarla.','Correct! Verify the fix before releasing it.')):L('¡Bien! Escuchá la frase y repetila cambiando una parte.','Nice! Listen and repeat with one detail changed.')}
else{if(page==='words')mark('p:'+key,false);msg=page==='flow'?L('Revisá el orden. ¿Qué se debe verificar antes de ejecutar o confirmar?','Check the order. What must be verified before acting or confirming?'):(misses===1?L('Probá otra vez. Empezá por «'+safe(tokens[0])+'».','Try again. Start with “'+safe(tokens[0])+'”.'):L('Usá la guía si necesitás una pista y volvé a intentarlo.','Use the guide for a hint, then try again.'))}persist();render();(won?($('[data-phrase="1"]:not(:disabled)')||$('[data-flow="'+(1-hat)+'"]')):$('[data-undo]'))?.focus({preventScroll:true})}});
document.addEventListener('input',e=>{if(e.target.id==='search'){filter=e.target.value;dictList()}if(e.target.id==='notes'){s.notes[scenario]=e.target.value;persist()}});
document.addEventListener('change',e=>{const field=e.target,i=Number(field.dataset?.labChoice),v=field.value===''?null:Number(field.value);if(solutionPreview||page!=='practical'||!Number.isInteger(i)||!practicalLabs[world].rules[i]||v!==null&&(!Number.isInteger(v)||v<0||v>=practicalLabs[world].rules[i].options.length))return;const r=practicalRecord(world);r.picks[i]=v;r.tested=false;persist();render();$('[data-lab-choice="'+i+'"]')?.focus({preventScroll:true})});
function restore(){
 solutionPreview=false;const r=s.resume;if(!r||!['home','quiz','words','flow','dict','boss','review','places','practical'].includes(r.page))return;
 page=r.page;world=clamp(r.world,0,worlds.length-1);quizMode=['replay','review'].includes(r.quizMode)?r.quizMode:'mission';step=clamp(r.step,0,quiz[world].length);picked=Number.isInteger(r.picked)&&r.picked>=0&&r.picked<=2?r.picked:null;
 scenario=clamp(r.scenario,0,interview.length-1);hat=clamp(r.hat,0,(page==='flow'?flows.length:phrases.length)-1);
 if(page==='words'||page==='flow'){
  setup();const len=pool.length;const valid=x=>Number.isInteger(x)&&x>=0&&x<len;
  if(Array.isArray(r.pool)&&r.pool.length===len&&r.pool.every(valid)&&new Set(r.pool).size===len)pool=r.pool;
  if(Array.isArray(r.seq)&&r.seq.every(valid)&&new Set(r.seq).size===r.seq.length)seq=r.seq;
  revealed=r.revealed===true;const t=page==='flow'?flows[hat].map(v=>v[side()]):phrases[hat][en()?0:1].split(' ');
  won=r.won===true&&seq.map(i=>t[i]).join(' ')===t.join(' ');misses=clamp(r.misses,0,1000);
  msg=won?L('¡Desafío resuelto!','Challenge solved!'):'';
 }
}
function openPublicEntry(){
 const fragment=window.location?.hash;
 if(fragment!=='#ingles'&&fragment!=='#banado-la-estrella')return false;
 if(fragment==='#ingles'){page='words';hat=0;setup()}
 else{missionCursor(4)}
 if(window.history?.replaceState)window.history.replaceState(null,'',window.location.pathname+window.location.search);
 return true;
}
restore();
openPublicEntry();
render();
