const vm=require('node:vm'), fs=require('node:fs'),assert=require('node:assert/strict');
const cells=new Map(),events={};const cell=k=>{if(!cells.has(k))cells.set(k,{innerHTML:'',textContent:'',focus(){},setAttribute(){},getAttribute(){return ""},showModal(){this.open=true},close(){this.open=false}});return cells.get(k)};
const stored={};const c=vm.createContext({console,document:{querySelector:cell,documentElement:{},addEventListener:(k,f)=>events[k]=f},localStorage:{getItem:k=>stored[k],setItem:(k,v)=>stored[k]=v},window:{scrollTo(){}},requestAnimationFrame:f=>f(),setTimeout:()=>0,clearTimeout(){}});const run=code=>vm.runInContext(code,c);
for(const name of ['data.js','labs-a.js','labs-b.js','place-dossiers-a.js','place-dossiers-b.js','quiz-more-a.js','quiz-more-b.js','phrases-more.js','flows-more.js','app.js'])run(fs.readFileSync('public/'+name,'utf8'));
assert.match(cell('#screen').innerHTML,/Ver misiones/);
const mangoHome=cell('#screen').innerHTML;
assert.match(mangoHome,/href="https:\/\/zerojsx\.com\/republica-mango\/juego\/index\.html" target="_blank" rel="noopener noreferrer"/);
assert(mangoHome.indexOf('class="mango-link"')<mangoHome.indexOf('class="hero hero-world quiet-home"'));
run("s.lang='es';render()");
assert.match(cell('#screen').innerHTML,/A Formosa game by Zerojsx/);
run("s.lang='en';render()");

assert.deepEqual(Array.from(run('quiz.map(q=>q.length)')),[15,15,20,15,15,20]);
assert.equal(run('quiz.flat().length'),100);assert.equal(run('phrases.length'),30);assert.equal(run('flows.length'),15);
assert(run('quiz.every(q=>new Set(q.map(x=>x[0])).size===q.length&&q.every(x=>x[0]&&x[1]&&x[4]&&x[5]&&new Set(x[2].map(o=>o[0])).size===3&&new Set(x[2].map(o=>o[1])).size===3))'));
assert.deepEqual(Array.from(run('missionPhrases.map(p=>p.length)')),[15,15,20,15,15,20]);
assert(run('missionPhrases.every(p=>new Set(p).size===p.length&&p.every(i=>phrases[i]))'));
assert.equal(run('new Set(glossary.map(g=>g[0])).size'),run('glossary.length'));assert(run('quiz.flat().every(q=>q[2].length===3&&q[3]>=0&&q[3]<3&&q[6].every(t=>glossary.some(g=>g[0]===t)))'));
const click=(dataset,id='')=>events.click({target:{closest:()=>({dataset,id,focus(){}})}});
click({quiz:'0'});click({choose:'2'});assert.match(cell('#screen').innerHTML,/Probá otra vez/);assert.equal(run('xp()'),0);click({choose:'0'});assert.equal(run('xp()'),20);click({next:''});assert.equal(run('step'),1);
click({view:'words'});[0,1,2,3,4].forEach(i=>click({add:String(i)}));click({check:''});assert.equal(run('xp()'),35);assert.match(cell('#screen').innerHTML,/tu-DÉI/);
click({},'switch');assert.match(cell('#screen').innerHTML,/Say it in Spanish/);[0,1,2,3].forEach(i=>click({add:String(i)}));click({check:''});assert.equal(run('xp()'),50);
click({view:'flow'});[4,3,2,1,0].forEach(i=>click({add:String(i)}));click({check:''});assert.match(cell('#screen').innerHTML,/Check the order/);run('setup();render()');[0,1,2,3,4].forEach(i=>click({add:String(i)}));click({check:''});assert.equal(run('xp()'),75);
click({view:'dict'});events.input({target:{id:'search',value:'today'}});assert.match(cell('#results').innerHTML,/Hoy/);click({term:'0'});assert.match(cell('#term-body').innerHTML,/oy/);click({close:''});assert(!cell('#term').open);
click({view:'boss'});events.input({target:{id:'notes',value:'<test>'}});assert.equal(JSON.parse(stored['lapacho-lab-v1']).notes[0],'<test>');run('render()');assert.match(cell('#screen').innerHTML,/&lt;test&gt;/);
console.log('OK: 100 questions, 30 phrase pairs, 15 operation puzzles, '+run('glossary.length')+' terms; scoring, both routes, native event flow, glossary, saved notes and safe render.');
click({view:'places'});assert.match(cell('#screen').innerHTML,/The places behind the game/);
assert.equal(run('places.length'),6);assert(run('places.every(p=>p.story.length===2&&p.source&&p.author&&p.area.length===2)'));
for(const f of run('places.flatMap(p=>[p.art,p.photo]).concat(communityPhotos.map(p=>p[2]))'))assert(fs.statSync('public/formosa-v2/'+f).size>0);
click({place:'0'});assert.match(cell('#place-viewer-content').innerHTML,/CeElizabethMA/);assert.match(cell('#place-viewer-content').innerHTML,/CC BY-SA 4.0/);click({dossierClose:''});
click({community:'3'});assert.match(cell('#term-body').innerHTML,/cruz-aporte.jpg/);click({close:''});
click({quiz:'5'});assert.match(cell('#screen').innerHTML,/Plaza San Martín/);
console.log('OK: six scenes, real photo files and credits, intact postcards, mission hooks, bilingual field guide.');
click({quiz:'2'});click({choose:'0'});click({next:''});
const before=JSON.parse(stored['lapacho-lab-v1']);
assert.equal(before.resume.page,'quiz');assert.equal(before.resume.world,2);assert.equal(before.resume.step,1);
assert(Object.values(before.activity).reduce((a,b)=>a+b,0)>=5);
run("page='home';world=0;step=0;s=JSON.parse(localStorage.getItem('lapacho-lab-v1'));restore();render()");
assert.equal(run('page'), 'quiz');assert.equal(run('world'),2);assert.equal(run('step'),1);
click({view:'words'});click({add:'0'});click({add:'1'});
run("s=JSON.parse(localStorage.getItem('lapacho-lab-v1'));restore();render()");
assert.equal(run('seq.join()'),'0,1');
console.log('OK: localStorage keeps score, exact mission, partially built phrase and daily activity.');
assert(run("quiz[0][0][0].includes('Kiboo') && quiz[3][0][4].includes('Lambda')"));
assert(run("roleLab.length===7"));
click({quiz:'0'});run('step=quiz[world].length;render()');assert.match(cell('#screen').innerHTML,/Share this mission/);
console.log('OK: technical syllabus, deeper question bank, and access to sharing from the mission result.');

assert.equal(run('practicalLabs.length'),6);
assert(run(`practicalLabs.every(l=>l.rules.length===3&&l.rules.every(r=>r.cases.length>=2&&r.options.filter((_,option)=>r.cases.every(([input,expected])=>r.run(option,input)===expected)).length===1))`));
const chooseLab=(i,value)=>events.change({target:{dataset:{labChoice:String(i)},value:String(value)}});
assert.match(cell('#screen').innerHTML,/Practice lab/);
click({practical:'0'});
assert.match(cell('#screen').innerHTML,/A booking that does not lie/);
assert.match(cell('#screen').innerHTML,/data-test-lab disabled/);
chooseLab(0,1);chooseLab(1,0);chooseLab(2,0);
run("s=JSON.parse(localStorage.getItem('lapacho-lab-v1'));page='home';restore();render()");
assert.equal(run('page'),'practical');assert.equal(run('practicalRecord(0).picks.join()'),'1,0,0');
click({testLab:''});assert.match(cell('#screen').innerHTML,/2\/3 requirements met/);assert.match(cell('#screen').innerHTML,/Schedule rejected the slot → Confirmation sent · Does not meet requirement/);
click({},'switch');assert.match(cell('#screen').innerHTML,/2\/3 requisitos cumplidos/);
chooseLab(1,2);click({testLab:''});assert.match(cell('#screen').innerHTML,/3\/3 requisitos cumplidos/);
assert.equal(run('practicalRecord(0).attempts'),2);assert.equal(run('practicalRecord(0).passed'),true);
const activityAfterLab=run('Object.values(s.activity).reduce((a,b)=>a+b,0)');
click({testLab:''});assert.equal(run('Object.values(s.activity).reduce((a,b)=>a+b,0)'),activityAfterLab);
click({clearLab:''});assert.equal(run('practicalRecord(0).picks.length'),0);assert.equal(run('practicalRecord(0).passed'),true);
click({resumeQuiz:''});assert.match(cell('#screen').innerHTML,/Compartir esta misión/);
assert.match(cell('#screen').innerHTML,/Casos prácticos · 1\/[0-9]+/);
for(let i=1;i<6;i++){
 click({quiz:String(i)});assert.match(cell('#screen').innerHTML,/Casos prácticos/);
 click({practical:String(i)});assert.match(cell('#screen').innerHTML,/Requisitos del negocio/);
 let picks=run(`practicalLabs[${i}].rules.map(r=>r.options.findIndex((_,n)=>r.cases.every(([input,wanted])=>r.run(n,input)===wanted)))`);
 picks.forEach((n,k)=>chooseLab(k,n));click({testLab:''});assert.match(cell('#screen').innerHTML,/3\/3 requisitos cumplidos/);
}
console.log('OK: six bilingual practical labs, outcome-based edge cases, feedback, retry, draft restoration and non-duplicated completion.');
{
  const CSS=fs.readFileSync('app/fieldbook.css','utf8');
  const shell=fs.readFileSync('app/shell.tsx','utf8');
  assert.match(CSS,/prefers-reduced-motion:reduce/);
  assert.match(shell,/src=\{["']\/motion\.js/);
  assert.match(run('home()'),/class="home-place"/);
  assert(run('home().indexOf("mango-link") < home().indexOf("hero hero-world quiet-home")'));
  const motion=fs.readFileSync('public/motion.js','utf8');
  for (const reduced of [true,false]) {
    let animated=0,observed=0,handlers={};
    const target={dataset:{},matches:()=>false,animate(){animated++;return {cancel(){},addEventListener(){}}}};
    const hero={classList:{remove(){}},addEventListener(name,fn){handlers[name]=fn},querySelectorAll(){return [target]}};
    const root={querySelector(q){return q==='.hero-world'?hero:null},querySelectorAll(){return [target]}};
    const window={matchMedia(q){return {matches:q.includes('reduce')?reduced:true,addEventListener(){}}},addEventListener(){},IntersectionObserver:true};
    const IntersectionObserver=class{constructor(cb){this.cb=cb} observe(t){observed++;this.cb([{target:t,isIntersecting:true}])} unobserve(){} disconnect(){}};
    vm.runInNewContext(motion,{window,document:{querySelector:()=>root},IntersectionObserver});
    assert.equal(animated,reduced?0:2);
    assert.equal(observed,reduced?0:1);
    assert.equal(typeof handlers.pointermove,'function');
    window.LapachoMotion.sync(root,'home');
    assert.equal(animated,reduced?0:2);
  }
  console.log('OK: hero remains below República Mango, stage only on view change, and no motion with reduced motion.');
}

assert.match(run("home()"),/Iro Bosero · CC BY-SA 4.0/);

// Explanations are not submissions: the stored attempt survives the preview.
const noRewardExpected=()=>run('JSON.stringify({xp:xp(),p:s.practical,activity:s.activity,attempts:s.attempts,good:s.good,first:s.first,answers:s.answered,flow:s.flow,phrased:s.phrased,review:s.review})');
const revealAndClose=(explanation)=>{
 const beforeReveal=noRewardExpected();
 click({showSolution:''});assert.equal(cell('#term').open,true);
 assert.match(cell('#term-body').innerHTML,/Solución explicada|Solution explained/);
 assert.match(cell('#term-body').innerHTML,explanation);
 if(run("page==='words'")){
  const markup=cell('#term-body').innerHTML;
  const [english,spanish]=run('phrases[hat]');
  const safeEnglish=run('safe(phrases[hat][0])'),safeSpanish=run('safe(phrases[hat][1])');
  assert.notEqual(english,spanish);
  assert(markup.includes('<dd lang="en">'+safeEnglish+'</dd>'));
  assert(markup.includes('<dd lang="es">'+safeSpanish+'</dd>'));
  assert.match(markup,/phrase-solution-pair.*(?:Inglés|English).*lang="en".*(?:Español|Spanish).*lang="es".*(?:Explicación|Explanation).*(?:Otro ejemplo|Another example)/);
 }

 assert.equal(noRewardExpected(),beforeReveal);
 click({close:''});assert.equal(cell('#term').open,false);
 assert.match(cell('#screen').innerHTML,/data-retry-solution/);
 return beforeReveal;
};
const solveSequenceAfterReveal=(view,flowIndex,explain,expected)=>{
 click({view});if(view==='flow')click({flow:String(flowIndex)});
 if(view==='words')run('openSequence(0,{practice:true});render()');
 run("delete coaching().wrong[sequenceKey()];delete coaching().viewed[sequenceKey()];if(page==='flow')delete s.flow['flow-'+hat];else delete s.phrased[keyP()];setup();render()");
 assert.doesNotMatch(cell('#screen').innerHTML,/data-show-solution/);
 const tokens=run("page==='flow'?flows[hat].map(v=>v[side()]):phrases[hat][side()].split(' ')");
 tokens.map((_,i)=>i).reverse().forEach(i=>click({add:String(i)}));
 for(let n=1;n<=3;n++){
  click({check:''});assert.equal(run('wrongCount(sequenceKey())'),n);
  if(n<3){assert.doesNotMatch(cell('#screen').innerHTML,/data-show-solution/);click({showSolution:''});assert.equal(run('learned(sequenceKey())'),false)}
 }
 const original=run('seq.join()');
 assert.match(cell('#screen').innerHTML,/data-show-solution/);
 const evidence=revealAndClose(explain);
 assert.match(cell('#screen').innerHTML,/puzzle-solution/);
 assert.equal(run('learned(sequenceKey())'),true);assert.match(cell('#screen').innerHTML,/data-next-assistance/);
 assert.deepEqual([...cell('#screen').innerHTML.matchAll(/class="word solution-piece">([^<]*)<\/span>/g)].map(x=>x[1]),Array.from(tokens));
 assert.equal(run('seq.join()'),original);
 assert.equal(JSON.parse(stored['lapacho-lab-v1']).resume.seq.join(),original);
 click({check:''});assert.equal(noRewardExpected(),evidence);
 click({retrySolution:''});assert.doesNotMatch(cell('#screen').innerHTML,/puzzle-solution/);
 assert.equal(run('seq.join()'),original);
 tokens.map((_,i)=>i).forEach(i=>click({drop:String(i)}));tokens.map((_,i)=>i).forEach(i=>click({add:String(i)}));click({check:''});
 assert.equal(run('won'),true);assert.match(cell('#screen').innerHTML,expected);
 assert.equal(run('sequenceSolved()'),false);assert.equal(run('learned(sequenceKey())'),true);

};
solveSequenceAfterReveal('words',0,/Today significa hoy/,/¡Bien!/);
click({},'switch');
solveSequenceAfterReveal('words',0,/Spanish can drop yo/,/Nice!/);
solveSequenceAfterReveal('flow',0,/deduplicate before touching the calendar/,/saved/);
solveSequenceAfterReveal('flow',1,/repeatable test case/,/Verify the fix/);
click({},'switch');
click({quiz:'0'});const right=run('currentQuiz()[3]');
for(let n=1;n<=3;n++){
 click({choose:String((right+1)%3)});assert.equal(run('wrongCount(quizHelp())'),n);
 if(n<3){assert.doesNotMatch(cell('#screen').innerHTML,/data-show-solution/);click({next:''});assert.equal(run('step'),1)}
}
const quizGrade=revealAndClose(/No suma puntos/);
assert.match(cell('#screen').innerHTML,new RegExp('class="opt ok" data-choose="'+right+'" disabled'));
assert.match(cell('#screen').innerHTML,/data-next data-next-assistance/);assert.equal(run('assistedQuiz(0)'),1);
click({choose:String(right)});assert.equal(noRewardExpected(),quizGrade);
click({retrySolution:''});click({choose:String(right)});assert.match(cell('#screen').innerHTML,/data-next/);assert.equal(run("!!s.answered['0-'+step]"),false);assert.match(cell('#screen').innerHTML,/Aprendido con ayuda/);
click({quiz:'0'});click({practical:'0'});chooseLab(0,0);chooseLab(1,0);chooseLab(2,0);
run('delete coaching().wrong[caseHelp()];practicalRecord(world).passed=false;render()');
for(let n=1;n<=3;n++){
 click({testLab:''});assert.equal(run('wrongCount(caseHelp())'),n);
 if(n<3)assert.doesNotMatch(cell('#screen').innerHTML,/data-show-solution/);
}
assert.match(cell('#screen').innerHTML,/1\/3 requisitos cumplidos/);
const labGrade=revealAndClose(/La agenda rechazó el turno → Sin confirmación/);
assert.match(cell('#screen').innerHTML,/data-lab-choice="1" disabled.*value="2" selected/);
assert.doesNotMatch(cell('#screen').innerHTML,/data-test-lab/);
click({testLab:''});assert.equal(noRewardExpected(),labGrade);
click({retrySolution:''});assert.equal(run('practicalRecord(0).picks.join()'),'0,0,0');
chooseLab(0,1);chooseLab(1,2);click({testLab:''});assert.match(cell('#screen').innerHTML,/3\/3 requisitos cumplidos/);assert.equal(run('practicalRecord(0).passed'),false);
console.log('OK: solution preview and explained dialog in both phrase directions, both operation sequences, technical quiz, and practical cases; unchanged grades/XP and retryable original drafts.');
{
  run("window.history={replaceState(_s,_t,url){window.entryPath=url}};window.location={hash:'#ingles',pathname:'/',search:''}");
  assert(run("openPublicEntry()"));assert.equal(run("page"),'words');assert.equal(run("hat"),1);
  run("window.location.hash='#banado-la-estrella'");
  assert(run("openPublicEntry()"));assert.equal(run("page"),'quiz');assert.equal(run("world"),4);
  assert.equal(run("window.entryPath"),'/');
  run("window.location.hash='#not-a-public-entry'");
  assert(!run("openPublicEntry()"));
  console.log('OK: public lesson links open the intended puzzle without changing earned scores.');
}

// The existing local answer ledger drives mission cursor across screens and sessions.
{
 const xpBefore=run('xp()');
 run("for(let n=0;n<4;n++)delete s.answered['4-'+n]");
 click({quiz:'4'});
 assert.equal(run('step'),0);
 click({choose:String(run('currentQuiz()[3]'))});
 // Leave right after a correct answer, without touching Next.
 click({view:'home'});
 click({quiz:'4'});
 assert.equal(run('step'),1);
 assert.equal(run("s.answered['4-0']"),1);
 click({choose:String(run('currentQuiz()[3]'))});
 // A question solved early via review is never forced later.
 run("s.answered['4-3']=1");
 click({next:''});
 assert.equal(run('step'),2);
 click({view:'home'});
 run("s=JSON.parse(localStorage.getItem('lapacho-lab-v1'));restore();render()");
 click({quiz:'4'});
 assert.equal(run('step'),2);
 click({choose:String(run('currentQuiz()[3]'))});click({next:''});
 assert.equal(run('step'),4);
 click({view:'home'});click({quiz:'4'});
 assert.equal(run('step'),4);
 assert.match(cell('#screen').innerHTML,/5 \/ 15/);
 assert.equal(run("s.answered['4-0']"),1);
 run("for(let n=4;n<quiz[4].length;n++)s.answered['4-'+n]=1;persist()");
 click({view:'home'});click({quiz:'4'});
 assert.match(cell('#screen').innerHTML,/Misión recorrida/);
 assert.match(cell('#screen').innerHTML,/Continuar con idiomas/);
 const completedXp=run('xp()');
 click({replayQuiz:'4'});
 assert.equal(run('step'),0);
 click({choose:String(run('currentQuiz()[3]'))});click({next:''});
 assert.equal(run('step'),1);
 assert.equal(run('xp()'),completedXp);
 click({view:'home'});click({quiz:'4'});
 assert.equal(run('step'),run('quiz[4].length'));
 assert(run('xp()')>=xpBefore);
 // Purposeful review still opens its requested solved question.
 click({reviewQuiz:'4-0'});
 assert.equal(run('step'),0);
 // Returning to a passed lab displays the existing report without a new run.
 click({practical:'4'});assert.match(cell('#screen').innerHTML,/Caso aprobado/);
 const checkCount=run('practicalRecord(4).attempts');
 click({view:'home'});click({quiz:'4'});click({practical:'4'});
 assert.match(cell('#screen').innerHTML,/Caso aprobado/);
 assert.equal(run('practicalRecord(4).attempts'),checkCount);
 // A solved mission phrase remains complete in its chosen language.
 run("s.phrased[s.lang+'-0']=1");click({missionPhrase:'0'});
 assert.equal(run('won'),true);assert.match(cell('#screen').innerHTML,/Ya resolviste esta frase/);
 console.log('OK: unfinished missions resume, filled missions show results, checks stay passed, and replay remains explicit with no duplicate XP.');
}
{
 const w=5;click({replayQuiz:String(w)});
 assert.match(cell('#screen').innerHTML,/quiz-progress/);
 assert.match(cell('#screen').innerHTML,/quiz-options/);
 assert.match(cell('#screen').innerHTML,/quiz-gloss/);
 const correct=run('currentQuiz()[3]');
 click({choose:String((correct+1)%3)});
 assert.match(cell('#screen').innerHTML,/quiz-try.*1 \/ 3/);
 assert.doesNotMatch(cell('#screen').innerHTML,/data-show-solution/);
 click({choose:String((correct+2)%3)});assert.doesNotMatch(cell('#screen').innerHTML,/data-show-solution/);
 click({choose:String((correct+1)%3)});assert.match(cell('#screen').innerHTML,/quiz-try.*data-show-solution/);
 click({choose:String(correct)});
 const markup=cell('#screen').innerHTML;
 assert.match(markup,/quiz-outcome.*quiz-confirmed-answer.*quiz-why.*data-next/);
 assert.doesNotMatch(markup,/quiz-options/);
 assert.doesNotMatch(markup,/class="explain"/);
 console.log('OK: feedback replaces choices, fronts the next action, and preserves solution after errors.');
}

// An assisted question advances only when the explanation is opened, survives navigation,
// contributes to mission traversal (not scored answers), and cannot inflate XP in replay.
{
 click({quiz:'1'});const n=run('step'),w=run('world'), key=run('quizHelp()'), right=run('currentQuiz()[3]');
 const oldXp=run('xp()'),oldSolved=run('count(world)'),oldTraversed=run('traversed(world)');
 for(let i=1;i<=2;i++){click({choose:String((right+i)%3)});assert.equal(run('wrongCount(quizHelp())'),i)}
 click({view:'home'});run("s=JSON.parse(localStorage.getItem('lapacho-lab-v1'));restore();render()");
 click({quiz:'1'});assert.equal(run('step'),n);assert.equal(run('wrongCount(quizHelp())'),2);
 click({choose:String((right+1)%3)});assert.match(cell('#screen').innerHTML,/data-show-solution/);
 assert.equal(run('traversed(world)'),oldTraversed);assert.equal(run('learned(quizHelp())'),false);
 click({next:''});assert.equal(run('step'),n);
 revealAndClose(/Solución explicada/);
 assert.equal(run('xp()'),oldXp);assert.equal(run('count(world)'),oldSolved);
 assert.equal(run('traversed(world)'),oldTraversed+1);
 assert.equal(JSON.parse(stored['lapacho-lab-v1']).coaching.viewed[key],true);
 click({next:'',nextAssistance:''});assert.notEqual(run('step'),n);
 click({view:'home'});run("s=JSON.parse(localStorage.getItem('lapacho-lab-v1'));restore();render()");
 click({quiz:String(w)});assert.notEqual(run('step'),n);
 click({replayQuiz:String(w)});assert.equal(run('step'),0);
 click({choose:String(right)});assert.equal(run('xp()'),oldXp+20);assert.equal(run('count(world)'),oldSolved+1);
 assert.equal(JSON.parse(stored['lapacho-lab-v1']).coaching.viewed[key],true);
 assert.equal(run("s.first['1-0']"),false);
 console.log('OK: assisted traversal and three failed turns persist without false scoring, including explicit practice.');
}

assert.equal(JSON.parse(fs.readFileSync("public/formosa-realism/credits.json")).length,6);
for(const p of run('places.map(x=>x.art)'))assert(fs.statSync('public/formosa-realism/'+p).size>10000);
assert.match(run('home()'),/mission-preview.*data-mission-open/);
assert.match(fs.readFileSync('app/fieldbook.css','utf8'),/height:100dvh/);
assert.match(cell('#nav').innerHTML,/data-view="home"[^>]*>.*<svg[^>]*>.*Inicio|data-view="home"[^>]*>.*<svg[^>]*>.*Home/);
click({quiz:'2'});assert.match(cell('#screen').innerHTML,/← Volver al inicio|← Back home/);
click({view:'home'});assert.match(cell('#screen').innerHTML,/mission-preview/);
{
 click({view:'home'});assert.match(cell('#screen').innerHTML,/data-mode="hero"/);
 assert.doesNotMatch(cell('#screen').innerHTML,/data-mission-track/);
 click({missionOpen:''});
 assert.match(cell('#screen').innerHTML,/data-mode="selector"/);
 assert.doesNotMatch(cell('#screen').innerHTML,/class="hero hero-world/);
 assert.equal((cell('#screen').innerHTML.match(/data-mission-slide=/g)||[]).length,3);
 const first=run("selectedMission");
 click({missionStep:'1'});assert.equal(run("selectedMission"),(first+1)%6);
 click({missionStep:'-1'});assert.equal(run("selectedMission"),first);
 click({missionIndex:'4'});assert.match(cell('#screen').innerHTML,/data-mission-slide="active" data-quiz="4"/);
 const e={isPrimary:true,target:{closest:()=>true},pointerType:'touch',pointerId:17,clientX:200,clientY:90};
 events.pointerdown(e);events.pointerup({...e,clientX:125,clientY:96});
 assert.equal(run("selectedMission"),5);
 events.pointerdown(e);events.pointerup({...e,clientX:202,clientY:14});
 assert.equal(run("selectedMission"),5);
 click({missionClose:''});assert.match(cell('#screen').innerHTML,/data-mode="hero"/);
 click({missionOpen:''});click({quiz:'4',missionSlide:'active'});assert.equal(run('page'),'home'); // ignore synthetic click immediately after swipe projection
 run('muteMissionTap=0');click({quiz:'4',missionSlide:'active'});assert.equal(run('page'),'quiz');
 assert.equal(run('world'),4);
 console.log('OK: mission preview, three-card selector, swipe vs vertical gesture, pop-back and direct mission routing.');
}
{
 assert.equal(run("practicalBank.length"),6);
 assert.equal(run("practicalBank.map(a=>a.length).join(',')"),"10,10,10,10,10,10");
 assert.equal(run("new Set(practicalBank.flat().map(a=>a.title[0])).size"),60);
 assert(run("practicalBank.flat().every(l=>l.title.length===2&&l.brief.length===2&&l.rules.length>=2&&l.rules.every(r=>r.options.length===3&&r.options.every(p=>p.length===2&&p.every(Boolean))&&r.cases.length>=2&&r.cases.every(([input,expect,es,en])=>r.out[expect]&&es&&en&&r.options.every((_,i)=>r.out[r.run(i,input)]))&&r.options.filter((_,i)=>r.cases.every(([input,expected])=>r.run(i,input)===expected)).length===1))"));
 for(let w=0;w<6;w++){
  click({quiz:String(w)});click({practicalList:String(w)});
  assert.equal((cell('#screen').innerHTML.match(/data-case="[0-9]"/g)||[]).length,10);
  assert.equal(run("world"),w);
 }
 click({quiz:'0'});click({practicalList:'0'});
 click({practical:'0',case:'1'});
 const xpOld=run('xp()'),attemptsOriginal=run('practicalRecord(0,0).attempts'),labsInitially=run('practicalSolved(0)'),helpInitially=run('practicalHelped(0)');
 const correct=Array.from(run('activeCase().rules.map(labAnswer)'));
 correct.forEach((n,i)=>chooseLab(i,n));click({testLab:''});
 assert.equal(run('xp()'),xpOld+15);click({testLab:''});assert.equal(run('xp()'),xpOld+15);
 assert.equal(run('practicalRecord(0,0).attempts'),attemptsOriginal);
 assert.equal(run('practicalRecord(0,1).passed'),true);
 run("s=JSON.parse(localStorage.getItem('lapacho-lab-v1'));restore();render()");
 assert.equal(run('caseCursor'),1);assert.equal(run('xp()'),xpOld+15);
 click({caseNext:''});assert.equal(run('caseCursor'),2);
 const solved=Array.from(run('activeCase().rules.map(labAnswer)'));
 solved.map(n=>(n+1)%3).forEach((n,i)=>chooseLab(i,n));
 for(let k=0;k<3;k++){click({testLab:''});assert.equal(cell('#screen').innerHTML.includes('data-show-solution'),k===2)}
 click({showSolution:''});click({close:''});
 assert.equal(run('xp()'),xpOld+15);
 assert.equal(run('learned(caseHelp())'),true);
 click({caseNext:''});assert.equal(run('caseCursor'),3);
 click({practicalList:'0'});assert.match(cell('#screen').innerHTML,/resueltos/);
 assert.equal(run('practicalHelped(0)'),helpInitially+1);
 assert.equal(run('practicalSolved(0)'),labsInitially+1);
 console.log('OK: 60 bilingual operational cases with unique viable policies, route progress, isolated attempts, resume, 15 XP once and zero XP on assisted completion.');
}

for(let i=0;i<6;i++){
 assert(run('dossierPhotos('+i+').length')>=3);
 assert(run('placeExtra('+i+').facts.length')>=3);
 assert(run('placeExtra('+i+').sources.length')>=1);
 click({place:String(i)});assert.equal(cell('#place-viewer').open,true);
 const first=cell('#place-viewer-content').innerHTML;
 assert.match(first,/place-credit/);assert.match(first,/place-facts/);
 click({dossierStep:'1'});assert.notEqual(cell('#place-viewer-content').innerHTML,first);
 assert.match(cell('#place-viewer-content').innerHTML,/Archivo original|Original file/);
 click({dossierPhoto:'0'});assert.equal(cell('#place-viewer-content').innerHTML,first);
 click({dossierClose:''});assert.equal(cell('#place-viewer').open,false);
}
console.log('OK: six source-backed place dossiers with credited photo galleries, navigation, and close controls.');
{
 // Validate that new fill-the-gap puzzles keep their draft and reward rules in both directions.
 for(const lang of ['en','es']){
  run("s.lang='"+lang+"';page='words';sequenceScope='general';openSequence(12,{practice:true});render()");
  assert(run('Boolean(activeGap())'));
  assert.match(cell('#screen').innerHTML,/gap-sentence.*gap-slot.*gap-choices/);
  const beforeXp=run('xp()');
  click({gapPick:'1'});
  run("s=JSON.parse(localStorage.getItem('lapacho-lab-v1'));restore();render()");
  assert.equal(run('gapPick'),1);
  for(let r=0;r<3;r++)click({check:''});
  assert.match(cell('#screen').innerHTML,/data-show-solution/);
  click({showSolution:''});assert.match(cell('#term-body').innerHTML,/dd lang="en".+dd lang="es"/);
  assert.equal(run('xp()'),beforeXp);
  click({close:''});
  click({repeatSequence:''});
  click({gapPick:'0'});click({check:''});
  assert.equal(run('xp()'),beforeXp+15);
  assert.equal(run('won'),true);
 }
 assert.deepEqual(Array.from(run("nextPieceOrder([3,2],1,'board',2)")),[3,1,2]);
 assert.deepEqual(Array.from(run("nextPieceOrder([3,1,2],2,'board',3)")),[2,3,1]);
 assert.deepEqual(Array.from(run("nextPieceOrder([3,1,2],2,'bank',null)")),[3,1]);
 assert.deepEqual(Array.from(run("nextPieceOrder([3,1,2],2,'',null)")),[3,1,2]);
 assert(run("flowsMore.every(f=>f.title.length===2&&f.reasons.length>=2&&f.steps.length>=4)"));
 run("page='flow';openSequence(14,{practice:true});render()");
 assert.match(cell('#screen').innerHTML,/15 \/ 15/);
 console.log('OK: bilingual gap help, persisted selections, XP rules, drag placement/reordering and final operation puzzle.');
}
