/* Lapacho Lab achievement card — no remote storage or implicit publications. */
(() => {
  'use strict';
  if (window.LapachoAchievement) return;
  const STORE='lapacho-achievement-v1', GAME='lapacho-lab-v1';
  const puzzleTotals=()=>window.LapachoPuzzleTotals??{quiz:100,phrases:60,flows:15};
  const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key)||'null')??fallback}catch{return fallback}};
  const written=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{}};
  const keyOf=(d)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const size=o=>Object.keys(o||{}).length;
  const num=(n,max=99999)=>Math.min(max,Math.max(0,Number.isFinite(+n)?Math.floor(+n):0));
  const clean=(n,max)=>String(n??'').replace(/[\p{Cc}\p{Cf}]/gu,' ').trim().slice(0,max);
  let ledger=read(STORE,{high:null,dates:{}}), initial=read(GAME,{}), dialog, session, logo, foxArt, shore, epicWide, epicTall, design=read('lapacho-card-style','costanera'), renderToken=0, cachedBlob=null, pinned=null;
  const count=s=>num(Math.max(num(s.good),size(s.answered))+size(s.phrased)+size(s.flow));
  const totals=(s)=>{const max=puzzleTotals();return {solved:num(size(s.answered),max.quiz),total:max.quiz,phrases:num(size(s.phrased),max.phrases),phraseTotal:max.phrases,flows:num(size(s.flow),max.flows),flowTotal:max.flows}};
  const alpha=()=>initial.lang!=='es';
  const lang=(es,en)=>alpha()?es:en;
  function observe(progress, now=new Date()){
    if(!progress||typeof progress!=='object')return;
    initial=progress; const n=count(progress);
    if(ledger.high==null){ledger.high=n}
    else if(n>ledger.high){const d=keyOf(now);ledger.dates[d]=num((ledger.dates[d]||0)+n-ledger.high,500);ledger.high=n}
    const oldest=new Date(now);oldest.setDate(now.getDate()-95);const limit=keyOf(oldest);
    Object.keys(ledger.dates).forEach(k=>{if(k<limit)delete ledger.dates[k]});
    written(STORE,ledger);
    const trigger=document.querySelector('#lapacho-achievement-trigger');
    if(trigger){const label=lang('Logro','Achievement');trigger.setAttribute('aria-label',lang('Crear tarjeta de logro','Create an achievement card'));trigger.querySelector('span').textContent=label}
  }
  function days(now=new Date()) {
    const anchor=new Date(now.getFullYear(),now.getMonth(),now.getDate(),12,0), mondayOffset=(anchor.getDay()+6)%7;
    const start=new Date(anchor);start.setDate(anchor.getDate()-mondayOffset-77);
    return Array.from({length:84},(_,i)=>{
      const d=new Date(start);d.setDate(start.getDate()+i);const key=keyOf(d);
      return {key,value:d>anchor?null:num((initial.activity??ledger.dates)[key]),date:d};
    });
  }
  const esc=(x)=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function hasProof(user){return !!user&&/^[a-z0-9](?:[a-z0-9-]{0,38})$/i.test(String(user.login||''))}
  function getIdentity(){
    const name=dialog.querySelector('#lapacho-share-name').value;
    const handle=dialog.querySelector('#lapacho-share-login').value;
    return {name:clean(name,54)||lang('Aprendiz de Lapacho','Lapacho learner'),login:clean(session?.login||handle.replace(/^@/,''),39),verified:hasProof(session)};
  }
  function mission(raw){
    if(!raw||typeof raw.title!=='string'||!clean(raw.title,112))return null;
    const result=(score)=>{const total=num(score?.total,999);return total&&typeof score.correct==='number'&&Number.isFinite(score.correct)?{total,correct:num(score.correct,total)}:null};
    return {title:clean(raw.title,112),technical:result(raw.technical),language:result(raw.language?.correct===0&&raw.language?.attempted!==true?null:raw.language),
      languageName:clean(raw.language?.name,48),subtitle:clean(raw.subtitle,130),campaign:result(raw.campaign)};
  }
  function getData(){
    const x=totals(initial);
    const activity=days();
    return {...getIdentity(),...x,mission:pinned,design,activity,active:activity.filter(d=>d.value>0).length,locale:alpha()?'es-AR':'en-US',orientation:dialog.querySelector('input[name="lapacho-orientation"]:checked').value};
  }
  const ONE=['#202538','#0f432e','#176e43','#219857','#64ef9c'];
  const level=n=>n===null?null:n>6?4:n>3?3:n>1?2:n>0?1:0;
  function round(ctx,x,y,w,h,r,fill,stroke){
    const t=Math.min(Math.abs(w)/2,Math.abs(h)/2,Math.max(0,r));
    ctx.beginPath();ctx.moveTo(x+t,y);ctx.arcTo(x+w,y,x+w,y+h,t);ctx.arcTo(x+w,y+h,x,y+h,t);ctx.arcTo(x,y+h,x,y,t);ctx.arcTo(x,y,x+w,y,t);ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.4;ctx.stroke()}
  }
  function line(ctx,s,x,y,px=30,color='#fff7ec',weight=700,max=Infinity){
    ctx.font=weight+' '+px+'px system-ui,-apple-system,"Segoe UI",sans-serif';ctx.fillStyle=color;
    const chars=Array.from(s);if(ctx.measureText(s).width>max){while(chars.length>1&&ctx.measureText(chars.join('')+'…').width>max)chars.pop();s=chars.join('')+'…'}
    ctx.fillText(s,x,y);
  }
  function fit(ctx,src,x,y,w,h) {
    if(!src?.complete||!src.naturalWidth)return false;
    const k=Math.min(w/src.naturalWidth,h/src.naturalHeight);
    const sw=src.naturalWidth*k,sh=src.naturalHeight*k;
    ctx.drawImage(src,x+(w-sw)/2,y+(h-sh)/2,sw,sh);return true;
  }
  function wrapped(ctx, text, x, y, px, max, dy, color, weight) {
    ctx.font=weight+' '+px+'px system-ui,-apple-system,"Segoe UI",sans-serif';
    if(ctx.measureText(text).width<=max){line(ctx,text,x,y,px,color,weight,max);return}
    const words=String(text).split(' ');let first=words.shift()||'';
    while(words.length&&ctx.measureText(first+' '+words[0]).width<=max){first+=' '+words.shift()}
    line(ctx,first,x,y,px,color,weight,max);if(words.length)line(ctx,words.join(' '),x,y+dy,px,color,weight,max);
  }
  function draw(canvas,d){
    const v=d.orientation==='vertical',W=v?1080:1280,H=v?1920:720;
    canvas.width=W;canvas.height=H;canvas.setAttribute('aria-label',lang('Vista previa de Insignia de Formosa','Formosa Badge preview'));
    const ctx=canvas.getContext('2d');if(!ctx)return;
    if(d.design==='banado'){drawWetland(ctx,d,W,H,v);return}
    const dark='#21172d',soft='#754365',green='#275b42',cream='#fff6e6',m=d.mission;
    ctx.fillStyle='#19132b';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#ffcc32';ctx.fillRect(0,0,W*.7,8);ctx.fillStyle='#ff2b8a';ctx.fillRect(W*.7,0,W*.3,8);
    const imgX=v?58:34,imgY=v?177:173,imgW=v?964:526,imgH=v?449:340;
    round(ctx,imgX,imgY,imgW,imgH,22,'#25213a','#655071');
    const logoX=v?64:42,logoY=v?36:33;
    if(!fit(ctx,logo,logoX,logoY,v?315:242,v?105:73))line(ctx,'formosa.dev',logoX,logoY+39,v?44:36,'#ffe553',900);
    if(!fit(ctx,shore,imgX+5,imgY+5,imgW-10,imgH-10))line(ctx,lang('Costanera de Formosa','Formosa waterfront'),imgX+25,imgY+60,v?28:24,'#ffe8f3',760,imgW-50);
    line(ctx,'Costanera de Formosa · CeElizabethMA · CC BY-SA 4.0',logoX,v?648:534,v?18:14,'#e0d3e6',650,imgW-12);
    const x=v?64:581,y=v?688:35,w=v?952:660,h=v?1156:647;
    round(ctx,x,y,w,h,v?40:25,cream);
    const pad=v?42:33,tx=x+pad,max=w-pad*2;
    
    const title=m?.title||'Lapacho Lab';
    wrapped(ctx,title,tx,y+(v?94:65),v?73:50,max,v?67:47,dark,950);
    const sub=m?.subtitle||lang('Agentes, despliegue e idiomas · resultado general','Agents, deployment, and languages · overall result');
    wrapped(ctx,sub,tx,y+(v?231:158),v?29:21,max,v?31:23,soft,720);
    line(ctx,d.name,tx,y+(v?330:222),v?43:30,dark,900,max);
    const shown=d.login?'@'+d.login+(d.verified?lang(' · GitHub conectado',' · GitHub connected'):lang(' · usuario indicado',' · self-reported handle')):lang('Sin perfil conectado','No GitHub profile connected');
    line(ctx,shown,tx,y+(v?378:250),v?25:17,soft,700,max);
    const cy=y+(v?423:275),col=max/3,T=m?.technical,Lg=m?.language,C=m?.campaign;
    ctx.strokeStyle='#dfd2c4';ctx.beginPath();ctx.moveTo(tx,cy);ctx.lineTo(tx+max,cy);ctx.stroke();
    const pending=lang('Pendiente','Pending'), score=(z)=>z?z.correct+' / '+z.total:pending;
    const labels=m?[lang('TÉCNICA · PRIMER INTENTO','TECH · FIRST TRY'),(m.languageName||lang('IDIOMA','LANGUAGE')).toUpperCase(),lang('MISIONES COMPLETADAS','MISSIONS COMPLETED')]:[lang('RETOS TÉCNICOS','TECH CHALLENGES'),lang('FRASES ARMADAS','PHRASES BUILT'),lang('FLUJOS COMPLETADOS','WORKFLOWS COMPLETED')];
    const values=m?[score(T),score(Lg),score(C)]:[d.solved+' / '+d.total,d.phrases+' / '+(d.phraseTotal??puzzleTotals().phrases),d.flows+' / '+(d.flowTotal??puzzleTotals().flows)];
    for(let i=0;i<3;i++){
      line(ctx,labels[i],tx+i*col,cy+(v?43:29),v?21:13,soft,870,col-8);
      const value=values[i];const base=i===0?(m?T:{correct:d.solved,total:d.total}):i===1?(m?Lg:{correct:d.phrases,total:d.phraseTotal??puzzleTotals().phrases}):null;
      const pct=base&&base.total?Math.round(base.correct/base.total*100)+'%':null;
      line(ctx,pct||value,tx+i*col,cy+(v?103:66),v?50:32,i===1?'#97275e':dark,950,col-8);
      if(pct)line(ctx,value,tx+i*col,cy+(v?140:88),v?21:14,soft,700,col-8);
    }
    const gy=y+(v?659:415), gap=v?9:5, box=v?45:21, gwidth=12*box+11*gap;
    round(ctx,tx-13,gy-(v?62:36),max+26,(box+gap)*7+(v?75:49),v?18:12,'#fff9ee','#d9cabc');
    line(ctx,lang('ACTIVIDAD EN LAPACHO','LAPACHO PRACTICE'),tx,gy-(v?25:15),v?23:15,green,900,max);
    d.activity.forEach((p,i)=>{const levelValue=level(p.value);const pX=tx+Math.floor(i/7)*(box+gap),pY=gy+i%7*(box+gap);if(levelValue===null){round(ctx,pX,pY,box,box,v?7:4,null,'#eae0cd');return}round(ctx,pX,pY,box,box,v?7:4,['#e3ebdf','#afd9b1','#69b985','#258452','#095b38'][levelValue],null)});
    line(ctx,lang('Días activos: ','Active days: ')+d.active,tx+gwidth+(v?30:27),gy+(v?21:18),v?26:17,green,840,max-gwidth-26);
    line(ctx,lang('12 semanas','12 weeks'),tx+gwidth+(v?30:27),gy+(v?61:43),v?22:15,soft,720,max-gwidth-26);
    line(ctx,lang('Registro local · no es una certificación','Local practice · not a certification'),tx,gy+(box+gap)*7+(v?37:26),v?21:14,soft,720,max);
  }
  function drawWetland(ctx,d,W,H,v){
    const tint='#24172b',gold='#ffd454',wet=['#293144','#15432f','#1e6946','#2ba66d','#84e9ab'];
    const m=d.mission,pad=v?58:44,y=v?36:25,hero=v?650:365;
    ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);
    const bg=v?epicTall:epicWide;
    if(bg?.complete&&bg.naturalWidth){const k=Math.max(W/bg.naturalWidth,H/bg.naturalHeight),w=bg.naturalWidth*k,h=bg.naturalHeight*k;ctx.drawImage(bg,(W-w)/2,(H-h)/2,w,h)}
    ctx.fillStyle='rgba(25,15,31,.54)';ctx.fillRect(0,0,W,H);
    round(ctx,pad,y,W-pad*2,hero,v?30:24,'#5a4c58');
    if(epicWide?.complete&&epicWide.naturalWidth)fit(ctx,epicWide,pad,y,W-pad*2,hero);
    const titleBand=y+(v?163:103), titleWidth=v?810:680;
    round(ctx,pad+18,titleBand,titleWidth,v?234:172,v?22:15,'#1c1429e8','#ffcc46');
    fit(ctx,logo,pad+22,y+9,v?270:194,v?105:74);

    wrapped(ctx,m?.title||'Lapacho Lab',pad+38,titleBand+(v?79:60),v?72:52,titleWidth-42,v?69:48,'#fff8ed',950);
    wrapped(ctx,m?.subtitle||lang('Agentes, despliegue e idiomas','Agents, deployment, and languages'),pad+38,titleBand+(v?195:147),v?25:18,titleWidth-43,v?27:19,'#ffdc9c',700);
    const by=v?728:412,bh=v?1071:266;
    round(ctx,pad,by,W-pad*2,bh,v?24:18,'#19132bf0','#f7ab69');
    const ix=pad+24, split=v?0:W*.55, panelW=v?W-pad*2-48:W*.46;
    line(ctx,d.name,ix,by+(v?91:46),v?47:32,'#fff5df',950,panelW);
    line(ctx,d.login?'@'+d.login+(d.verified?lang(' · GitHub conectado',' · GitHub connected'):lang(' · usuario indicado',' · self-reported handle')):lang('Sin perfil conectado','No GitHub profile connected'),ix,by+(v?136:72),v?24:15,'#f2cedc',650,panelW);
    const lx=v?ix:ix+split,gy=by+(v?499:57),cs=v?48:17,gap=v?8:4;
    const score=(z)=>z?z.correct+' / '+z.total:lang('Pendiente','Pending');
    let labels=m?[lang('Técnica · primer intento','Tech · first try'),m.languageName||lang('Idioma','Language'),lang('Misiones completadas','Missions completed')]:[lang('Retos técnicos','Tech challenges'),lang('Frases','Phrases'),lang('Flujos','Workflows')];
    let nums=m?[score(m.technical),score(m.language),score(m.campaign)]:[d.solved+' / '+d.total,d.phrases+' / '+(d.phraseTotal??puzzleTotals().phrases),d.flows+' / '+(d.flowTotal??puzzleTotals().flows)];
    const col=panelW/3;
    for(let i=0;i<3;i++){
      line(ctx,labels[i],ix+i*col,by+(v?224:123),v?22:14,'#f2cedc',800,col-9);
      const base=i===0?(m?m.technical:{correct:d.solved,total:d.total}):i===1?(m?m.language:{correct:d.phrases,total:d.phraseTotal??puzzleTotals().phrases}):null;
      const pct=base?.total?Math.round(base.correct/base.total*100)+'%':null;
      line(ctx,pct||nums[i],ix+i*col,by+(v?292:170),v?49:30,i===1?'#ff78c7':gold,950,col-9);
      if(pct)line(ctx,nums[i],ix+i*col,by+(v?337:195),v?22:14,'#f2cedc',720,col-9);
    }
    round(ctx,lx-11,gy-(v?72:38),v?panelW:W-lx-pad-4,7*(cs+gap)+(v?142:65),v?20:11,'#21192f','#66496a');
    line(ctx,lang('ACTIVIDAD EN LAPACHO · 12 SEMANAS','LAPACHO PRACTICE · 12 WEEKS'),lx,gy-(v?34:18),v?25:15,gold,900,v?panelW:W-lx-pad-12);
    d.activity.forEach((p,i)=>{const z=level(p.value);if(z!==null)round(ctx,lx+Math.floor(i/7)*(cs+gap),gy+i%7*(cs+gap),cs,cs,v?6:3,wet[z])});
    line(ctx,lang('Días activos: ','Active days: ')+d.active,lx,gy+7*(cs+gap)+(v?48:18),v?28:17,'#f2cedc',700);
    line(ctx,lang('Registro local · imagen artística del Bañado','Local practice · artistic impression of Bañado'),ix,by+bh-(v?38:22),v?23:15,'#f2cedc',700,W-pad*2-48);
  }
  function refresh(){
    if(!dialog?.open)return;const token=++renderToken;
    cachedBlob=null;requestAnimationFrame(()=>{if(token!==renderToken)return;const canvas=dialog.querySelector('canvas');draw(canvas,getData());canvas.toBlob(blob=>{if(token===renderToken&&blob)cachedBlob=blob},'image/png')});
  }
  function status(msg,error=false){
    const o=dialog.querySelector('[data-ach-status]');o.textContent=msg;o.toggleAttribute('data-error',error);
  }
  function blobFrom(data) {
    const el=document.createElement('canvas');draw(el,data);
    return new Promise((resolve,reject)=>el.toBlob(b=>b?resolve(b):reject(Error('PNG')),'image/png'));
  }
  function saveLocal(blob,name){
    const href=URL.createObjectURL(blob), a=document.createElement('a');a.href=href;a.download=name;
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(href),1200);
  }
  function openLinkedIn(){
    const target=new URL('https://www.linkedin.com/feed/?shareActive=true');
    window.open(target.href,'_blank','noopener,noreferrer');
  }
  async function exportAction(what){
    const x=getData();
    const name='lapacho-lab-'+(x.orientation==='vertical'?'story':'wide')+'.png';
    if(what==='linkedin'){
      // New tabs must open directly from the user gesture.
      openLinkedIn();
      status(lang('Abrí LinkedIn. La imagen se descarga para que la adjuntes a tu publicación.','LinkedIn opened. The image is downloading so you can attach it.'));
    }
    let blob;try{blob=cachedBlob||await blobFrom(x)}catch{status(lang('No se pudo generar el PNG. Probá actualizando el navegador.','Could not create the PNG. Try updating your browser.'),true);return}
    if(what==='native'){
      const file=new File([blob],name,{type:'image/png'});
      try{
        if(navigator.share&&navigator.canShare?.({files:[file]})){
          await navigator.share({files:[file],title:'Lapacho Lab · Formosa.dev'});
          status(lang('Imagen enviada a la app que elegiste.','Image sent to the app you selected.'));return;
        }
      }catch(e){if(e?.name==='AbortError')return;}
      saveLocal(blob,name);status(lang('Guardé el PNG. Abrilo desde Instagram, Facebook u otra app para adjuntarlo.','PNG saved. Open Instagram, Facebook, or another app and attach it.'));return;
    }
    saveLocal(blob,name);if(what!=='linkedin')status(lang('PNG descargado.','PNG downloaded.'));
  }
  function template(){
    return '<form method="dialog" class="achievement-close"><button value="cancel" aria-label="'+esc(lang('Cerrar','Close'))+'">×</button></form>'+
    '<div class="achievement-kicker">FORMOSA.DEV / LAPACHO LAB</div><h2 id="lapacho-ach-title">'+lang('Tu logro, en una imagen','Your achievement, in one image')+'</h2>'+
    '<p>'+lang('Mostrá tu avance en el juego. La tarjeta no publica nada por vos.','Share your game progress. Nothing is posted automatically.')+'</p>'+
    '<div class="achievement-columns"><div class="achievement-choices"><div data-ach-auth class="achievement-auth"><b>GitHub</b><span>'+lang('Conexión opcional','Optional connection')+'</span>'+
    '<a href="/api/github/start" data-ach-connect hidden>'+lang('Conectar','Connect')+'</a></div>'+
    '<label for="lapacho-share-name">'+lang('Nombre','Name')+'</label><input id="lapacho-share-name" autocomplete="nickname" maxlength="54" placeholder="'+lang('Tu nombre','Your name')+'">'+
    '<label for="lapacho-share-login">'+lang('Usuario de GitHub (opcional)','GitHub username (optional)')+'</label><input id="lapacho-share-login" autocomplete="off" maxlength="40" placeholder="@usuario">'+
    '<fieldset><legend>'+lang('Diseño','Design')+'</legend><label><input type="radio" name="lapacho-design" value="costanera" '+(design!=='banado'?'checked':'')+'><span>'+lang('Insignia Costanera','Costanera Badge')+'</span></label><label><input type="radio" name="lapacho-design" value="banado" '+(design==='banado'?'checked':'')+'><span>'+lang('Bañado Épico','Epic Bañado')+'</span></label></fieldset>'+
    '<fieldset><legend>'+lang('Formato','Format')+'</legend><label><input type="radio" name="lapacho-orientation" value="horizontal" checked><span>'+lang('Horizontal','Landscape')+' 16:9</span></label><label><input type="radio" name="lapacho-orientation" value="vertical"><span>'+lang('Vertical','Portrait')+' 9:16</span></label></fieldset>'+
    '<div class="achievement-actions"><button type="button" data-ach-export="download">'+lang('Descargar PNG','Download PNG')+'</button><button type="button" data-ach-export="native">'+lang('Compartir imagen','Share image')+'</button><button type="button" data-ach-export="linkedin">'+lang('Descargar y abrir LinkedIn','Download and open LinkedIn')+'</button></div>'+
    '<div class="achievement-profile"><button type="button" data-ach-badge>'+lang('Copiar insignia para GitHub','Copy badge for GitHub')+'</button><a data-ach-profile target="_blank" rel="noopener" href="https://docs.github.com/en/account-and-profile/how-tos/profile-customization/managing-your-profile-readme">'+lang('Cómo ponerla en tu perfil','How to add it to your profile')+'</a></div>'+
    '<p class="achievement-help">'+lang('Adjuntá el PNG descargado en LinkedIn. En celular, Compartir abre Instagram, Facebook u otras apps si el dispositivo las ofrece.','Attach the downloaded PNG in LinkedIn. On mobile, Share opens Instagram, Facebook, or other apps when available on your device.')+'</p>'+
    '<div class="achievement-status" data-ach-status role="status" aria-live="polite"></div></div>'+
    '<figure class="achievement-preview"><canvas width="1280" height="720"></canvas><figcaption>'+lang('Los cuadritos cuentan práctica de Lapacho, no contribuciones de GitHub. Solo hay registro desde que se habilitó esta tarjeta. Foto: CeElizabethMA, Wikimedia Commons, CC BY-SA 4.0.','Squares track Lapacho practice, not GitHub contributions. Recording starts when this card is enabled. Photo: CeElizabethMA, Wikimedia Commons, CC BY-SA 4.0.')+'</figcaption></figure></div>';
  }
  async function copyBadge(){
    const value='[![Practico con Lapacho Lab](https://aprendenglish.vercel.app/kit/badge.svg)](https://aprendenglish.vercel.app/)';
    try{await navigator.clipboard.writeText(value);status(lang('Insignia copiada: pegala en el README de tu perfil.','Badge copied: paste it into your profile README.'));}
    catch{let area=dialog.querySelector('[data-ach-markdown]');if(!area){area=document.createElement('textarea');area.dataset.achMarkdown='';area.readOnly=true;dialog.querySelector('.achievement-profile').appendChild(area);}area.value=value;area.focus();area.select();status(lang('Copiá el texto seleccionado.','Copy the selected text.'));}
  }
  function currentSession(){
    return fetch('/api/github/session',{credentials:'same-origin',cache:'no-store',headers:{accept:'application/json'}}).then(r=>r.ok?r.json():null).catch(()=>null);
  }
  async function open(raw){
    if(dialog?.open)return;
    pinned=mission(raw);
    if(!dialog){dialog=document.createElement('dialog');dialog.className='achievement-dialog';dialog.setAttribute('aria-labelledby','lapacho-ach-title');dialog.addEventListener('input',(ev)=>{if(ev.target.name==='lapacho-design'){design=ev.target.value;written('lapacho-card-style',design);}refresh();});dialog.addEventListener('click',(e)=>{const button=e.target.closest('[data-ach-export]');if(button){void exportAction(button.dataset.achExport)}
      if(e.target.closest('[data-ach-badge]'))void copyBadge();});document.body.appendChild(dialog);}
    session=null;dialog.innerHTML=template();dialog.showModal();refresh();
    const who=await currentSession();if(!dialog.open)return;
    const user=who?.user;if(hasProof(user)){
      session=user;
      dialog.querySelector('[data-ach-auth] span').textContent='@'+user.login;
      const profile=dialog.querySelector('[data-ach-profile]');
      profile.href='https://github.com/'+encodeURIComponent(user.login)+'/'+encodeURIComponent(user.login);
      profile.textContent=lang('Abrir el repositorio de tu perfil','Open your profile repository');
      dialog.querySelector('[data-ach-connect]').hidden=true;
      const logout=document.createElement('button');logout.type='button';logout.textContent=lang('Desconectar','Disconnect');
      logout.addEventListener('click',async()=>{try{const r=await fetch('/api/github/logout',{method:'POST',credentials:'same-origin',headers:{accept:'application/json'}});if(!r.ok)throw Error('signout');dialog.close();void open(pinned?{...pinned,language:pinned.language?{...pinned.language,name:pinned.languageName}:null}:null)}catch{status(lang('No pude desconectar la sesión. Probá de nuevo.','Could not disconnect the session. Please try again.'),true)}});dialog.querySelector('[data-ach-auth]').appendChild(logout);
      dialog.querySelector('#lapacho-share-login').value=user.login;dialog.querySelector('#lapacho-share-login').readOnly=true;
      const n=dialog.querySelector('#lapacho-share-name');if(!n.value)n.value=clean(user.name||user.login,54);
    } else if(who?.configured===true){dialog.querySelector('[data-ach-connect]').hidden=false;}else{dialog.querySelector('[data-ach-auth] span').textContent=lang('Conexión no configurada','Connection not configured');}
    refresh();
  }
  function mount(){
    const el=document.querySelector('[data-achievement-trigger]');
    if(el){el.addEventListener('click',open);return}
    const parent=document.querySelector('.topright');if(!parent)return;
    const button=document.createElement('button');button.type='button';button.id='lapacho-achievement-trigger';button.className='achievement-trigger';
    button.innerHTML='<span></span>';button.addEventListener('click',open);
    parent.insertBefore(button,document.querySelector('#switch')||null);
    observe(initial);
    const url=new URL(window.location.href),result=url.searchParams.get('github');
    if(result==='ok'||result==='error'){
      url.searchParams.delete('github');window.history.replaceState(null,'',url);
      void open().then(()=>{if(result==='error')status(lang('No se pudo conectar GitHub. Probá iniciar sesión otra vez.','GitHub connection failed. Please try signing in again.'),true)});
    }
  }
  window.LapachoAchievement=Object.freeze({observe,open,days,totals,draw,level,mission});
  // The shell may emit once on load and after each practice state change.
  window.addEventListener('lapacho:progress',e=>observe(e.detail));
  logo=new Image();logo.onload=refresh;logo.src='/brand-wide.webp';
  shore=new Image();shore.onload=refresh;shore.src='/formosa-v2/costanera-foto.jpg';
  foxArt=new Image();foxArt.onload=refresh;foxArt.src='/fox.webp';
  epicWide=new Image();epicWide.onload=refresh;epicWide.src='/formosa-v2/banado-epico-panoramico.webp';
  epicTall=new Image();epicTall.onload=refresh;epicTall.src='/formosa-v2/banado-epico-vertical.webp';
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
