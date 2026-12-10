const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const map=new Map();
const context=vm.createContext({
  window:{addEventListener(){}},
  document:{readyState:'complete',querySelector(){return null}},
  localStorage:{getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)},
  Image:class {constructor(){this.naturalWidth=0}},
});
vm.runInContext(fs.readFileSync('public/share-card.js','utf-8'),context);
const mod=context.window.LapachoAchievement;
const when=new Date(2026,11,10,13,39);
mod.observe({good:12,answered:{q0:1,q1:1},phrased:{p1:1},flow:{},lang:'en'},when);
assert.equal(mod.days(when).find(x=>x.key==='2026-12-10').value,0,'Old scores do not backfill activity');
mod.observe({good:13,answered:{q0:1,q1:1,q2:1},phrased:{p1:1},flow:{},lang:'en'},when);
assert.equal(mod.days(when).find(x=>x.key==='2026-12-10').value,1);
assert.equal(mod.days(when).filter(x=>x.value===null).length,3);
mod.observe({activity:{'2026-12-10':9,'2026-12-09':3},answered:{q0:1,q1:1}},when);
assert.equal(mod.days(when).find(x=>x.key==='2026-12-10').value,9,'Use host activity when supplied');
assert.equal(mod.days(when).length,84);
assert.equal(mod.totals({answered:{a:1,b:1,c:1}}).solved,3);
assert.equal(mod.totals({answered:{a:1,b:1,c:1}}).total,100);
assert.equal(mod.level(null),null);assert.equal(mod.level(0),0);assert.equal(mod.level(7),4);
const text=[];
const graphics=new Proxy({
  createRadialGradient(){return {addColorStop(){}}},
  fillText(t,x,y){text.push([t,x,y])},
  measureText(t){return {width:t.length*(Number((String(this.font).match(/(\d+)px/)||[])[1])||20)*.53}},
},{get(target,k){return target[k]??(()=>{})}});
const canvas={ownerDocument:{},setAttribute(){},getContext(){return graphics}};
const input={name:'Adrián prueba',login:'adrian-test',verified:false,solved:3,total:100,phrases:2,phraseTotal:60,flows:1,flowTotal:15,activity:mod.days(when),active:2};
mod.draw(canvas,{...input,orientation:'horizontal'});assert.equal(canvas.width,1280);assert.equal(canvas.height,720);
assert(text.some(t=>t[0].includes('usuario indicado')));assert(text.some(t=>t[0]==='3 / 100'));assert(text.some(t=>t[0]==='2 / 60'));assert(text.some(t=>t[0]==='1 / 15'));
assert(text.every(t=>t[1]>=0&&t[2]>=0&&t[1]<1280&&t[2]<720));
text.length=0;
mod.draw(canvas,{...input,orientation:'vertical',verified:true});assert.equal(canvas.width,1080);assert.equal(canvas.height,1920);
assert(text.some(t=>t[0].includes('GitHub conectado')));
assert(text.every(t=>t[1]>=0&&t[2]>=0&&t[1]<1080&&t[2]<1920));
console.log('Pass: accurate date ledger with no invented history; 84-day chart and filtering; host source; quiz count; both export dimensions; manual/verified identity label; canvas text anchor bounds.');
const pin=mod.mission({title:'Agente local',subtitle:'RAG, API y despliegue',technical:{correct:2,total:3},language:{name:'Ticket review'},campaign:{correct:4,total:9}});
for(const orientation of ['horizontal','vertical']){
  text.length=0;
  mod.draw(canvas,{...input,mission:pin,orientation});
  assert(text.some(t=>t[0]==='Agente local'));
  assert(text.some(t=>t[0]==='2 / 3'));
  assert(text.some(t=>t[0]==='TICKET REVIEW'));
  assert(text.some(t=>t[0]==='Pendiente'));
  assert(text.some(t=>t[0]==='4 / 9'));
  assert(!text.some(t=>t[0]==='0 / 0'));
}
assert.equal(mod.mission({title:'Agente local',language:{correct:0,total:5,attempted:true}}).language.correct,0);
assert.equal(mod.mission({title:'',technical:{correct:9,total:1}}),null);
console.log('Pass: pinned mission title, first-attempt technical score, explicit pending language, valid zero and separate campaign progress in both image formats.');

for(const orientation of ['horizontal','vertical']){text.length=0;mod.draw(canvas,{...input,orientation,mission:pin,design:'banado'});assert(text.some(t=>t[0].includes('ACTIVIDAD EN LAPACHO')));assert(text.some(t=>t[0]==='Agente local'));assert(text.some(t=>t[0].includes('imagen artística')));}
