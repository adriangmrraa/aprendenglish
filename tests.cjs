const vm=require('node:vm'), fs=require('node:fs'),assert=require('node:assert/strict');
const cells=new Map(),events={};const cell=k=>{if(!cells.has(k))cells.set(k,{innerHTML:'',textContent:'',focus(){},setAttribute(){},getAttribute(){return ""},showModal(){this.open=true},close(){this.open=false}});return cells.get(k)};
const stored={};const c=vm.createContext({console,document:{querySelector:cell,documentElement:{},addEventListener:(k,f)=>events[k]=f},localStorage:{getItem:k=>stored[k],setItem:(k,v)=>stored[k]=v},window:{scrollTo(){}},requestAnimationFrame:f=>f(),setTimeout:()=>0,clearTimeout(){}});const run=code=>vm.runInContext(code,c);
for(const name of ['data.js','app.js'])run(fs.readFileSync('public/'+name,'utf8'));
assert.match(cell('#screen').innerHTML,/Mapa de entrenamiento/);
const mangoHome=cell('#screen').innerHTML;
assert.match(mangoHome,/href="https:\/\/zerojsx\.com\/republica-mango\/juego\/index\.html" target="_blank" rel="noopener noreferrer"/);
assert(mangoHome.indexOf('class="mango-link"')<mangoHome.indexOf('class="hero hero-world"'));
run("s.lang='es';render()");
assert.match(cell('#screen').innerHTML,/A Formosa game by Zerojsx/);
run("s.lang='en';render()");

assert.equal(run('quiz.flat().length'),24);assert.equal(run('phrases.length'),10);assert.equal(run('new Set(glossary.map(g=>g[0])).size'),run('glossary.length'));assert(run('quiz.flat().every(q=>q[2].length===3&&q[3]>=0&&q[3]<3&&q[6].every(t=>glossary.some(g=>g[0]===t)))'));
const click=(dataset,id='')=>events.click({target:{closest:()=>({dataset,id,focus(){}})}});
click({quiz:'0'});click({choose:'2'});assert.match(cell('#screen').innerHTML,/Probá otra vez/);assert.equal(run('xp()'),0);click({choose:'0'});assert.equal(run('xp()'),20);click({next:''});assert.equal(run('step'),1);
click({view:'words'});[0,1,2,3,4].forEach(i=>click({add:String(i)}));click({check:''});assert.equal(run('xp()'),35);assert.match(cell('#screen').innerHTML,/tu-DÉI/);
click({},'switch');assert.match(cell('#screen').innerHTML,/Say it in Spanish/);[0,1,2,3].forEach(i=>click({add:String(i)}));click({check:''});assert.equal(run('xp()'),50);
click({view:'flow'});[4,3,2,1,0].forEach(i=>click({add:String(i)}));click({check:''});assert.match(cell('#screen').innerHTML,/Check the order/);run('setup();render()');[0,1,2,3,4].forEach(i=>click({add:String(i)}));click({check:''});assert.equal(run('xp()'),75);
click({view:'dict'});events.input({target:{id:'search',value:'today'}});assert.match(cell('#results').innerHTML,/Hoy/);click({term:'0'});assert.match(cell('#term-body').innerHTML,/oy/);click({close:''});assert(!cell('#term').open);
click({view:'boss'});events.input({target:{id:'notes',value:'<test>'}});assert.equal(JSON.parse(stored['lapacho-lab-v1']).notes[0],'<test>');run('render()');assert.match(cell('#screen').innerHTML,/&lt;test&gt;/);
console.log('OK: 24 questions, 10 phrase pairs, '+run('glossary.length')+' terms; scoring, both routes, native event flow, glossary, saved notes and safe render.');
click({view:'places'});assert.match(cell('#screen').innerHTML,/The places behind the game/);
assert.equal(run('places.length'),6);assert(run('places.every(p=>p.story.length===2&&p.source&&p.author&&p.area.length===2)'));
for(const f of run('places.flatMap(p=>[p.art,p.photo]).concat(communityPhotos.map(p=>p[2]))'))assert(fs.statSync('public/formosa-v2/'+f).size>0);
click({place:'0'});assert.match(cell('#term-body').innerHTML,/CeElizabethMA/);assert.match(cell('#term-body').innerHTML,/CC BY-SA 4.0/);click({close:''});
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
assert.match(cell('#screen').innerHTML,/Caso práctico ✓/);
for(let i=1;i<6;i++){
 click({quiz:String(i)});assert.match(cell('#screen').innerHTML,/Caso práctico/);
 click({practical:String(i)});assert.match(cell('#screen').innerHTML,/Requisitos del negocio/);
 let picks=run(`practicalLabs[${i}].rules.map(r=>r.options.findIndex((_,n)=>r.cases.every(([input,wanted])=>r.run(n,input)===wanted)))`);
 picks.forEach((n,k)=>chooseLab(k,n));click({testLab:''});assert.match(cell('#screen').innerHTML,/3\/3 requisitos cumplidos/);
}
console.log('OK: six bilingual practical labs, outcome-based edge cases, feedback, retry, draft restoration and non-duplicated completion.');
{
  const CSS=fs.readFileSync('app/fieldbook.css','utf8');
  const shell=fs.readFileSync('app/shell.tsx','utf8');
  assert.match(CSS,/prefers-reduced-motion:reduce/);
  assert.match(shell,/src="\/motion.js"/);
  assert.match(run('home()'),/class="hero-art field-coordinates"/);
  assert(run('home().indexOf("mango-link") < home().indexOf("hero hero-world")'));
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
