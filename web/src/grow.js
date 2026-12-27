/* Smart review (spaced repetition), daily mission + XP, real-life situations,
   reading stories (tap a word for its meaning), speaking practice and daily reminders. */
const SRI=[1,3,7,21,60];/* days until next review for stage 0..4; after stage 4 the word is mastered */
function srsInit(){S.srs=S.srs||{};const d=dayNo();let k=0;
  S.lw.forEach(id=>{if(!S.srs[id]){S.srs[id]=[1,d+1+(k++%7)]}});}
function srsLearn(id,on){S.srs=S.srs||{};if(on)S.srs[id]=[0,dayNo()+SRI[0]];else delete S.srs[id]}
const srsDue=()=>{const d=dayNo(),s=S.srs||{};return Object.keys(s).filter(id=>s[id][0]<SRI.length&&s[id][1]<=d&&S.lw.includes(id)).sort((a,b)=>s[a][1]-s[b][1])};
const srsMastered=()=>Object.values(S.srs||{}).filter(x=>x[0]>=SRI.length).length;
/* ---------- XP ---------- */
function addXP(n){S.xp=S.xp||{t:0,d:{}};const d=dayNo();S.xp.t+=n;S.xp.d[d]=(S.xp.d[d]||0)+n;
  const ks=Object.keys(S.xp.d);if(ks.length>40)ks.sort().slice(0,ks.length-40).forEach(k=>delete S.xp.d[k])}
const xpToday=()=>((S.xp||{}).d||{})[dayNo()]||0;
function xpGoal(){const v=S.cfg.xpg;if(v&&v!=='auto')return +v;return ({5:30,10:50,15:100,20:150})[+S.cfg.goal||10]||50}
function missionCard(){const XPGOAL=xpGoal();const goal=+S.cfg.goal||10,t=curSet('today'),wDone=Math.max(0,goal-t.length),due=srsDue().length,x=xpToday(),rv=(S.rvd||{})[dayNo()]||0,tot=(S.xp||{}).t||0;
  const items=[['📘','Words',wDone/goal,`${wDone}/${goal}`,'data-vcat="today"'],['🔁','Review',due?rv/(rv+due):1,due?`${due} due`:'done','data-gr="review"'],['⚡','XP',x/XPGOAL,`${Math.min(x,XPGOAL)}/${XPGOAL}`,'']];
  const done=items.filter(i=>i[2]>=1).length;
  if(done===3)return `<section class="card mission mfin"><span class="mtro">🏆</span><div><b>Mission complete</b><small>${x} XP today · see you tomorrow</small></div></section>`;
  return `<section class="card mission"><div class="mhd"><b>Today's mission</b><span class="xpb">⚡ ${x} XP · ${done}/3</span></div><div class="mgrid">
    ${items.map(([ic,l,f,v,a])=>{const ok=f>=1,pc=Math.round(Math.min(1,f)*100);return `<button class="mt${ok?' ok':''}" ${ok||!a?'disabled':a}><span class="mring" style="--p:${pc}"><i>${ic}</i>${ok?'<em>✓</em>':''}</span><span class="ml">${l}</span><span class="mv">${v}</span></button>`}).join('')}</div></section>`}
/* ---------- smart review ---------- */
let rv=null;
let rvFrom='';function reviewStart(){rvFrom=view;const ids=srsDue().slice(0,20);if(!ids.length){toast('Nothing to review right now ✓');return}rv={ids,i:0,ok:0,show:false};reviewShow()}
function reviewShow(){view='review';head('REVIEW',true,false);const n=rv.ids.length;
  if(rv.i>=n){$('#view').innerHTML=`<div class="prog"><span style="width:100%"></span></div><main class="res"><div class="ring" style="--p:${Math.round(rv.ok/n*100)}"><b>${rv.ok}/${n}</b></div><h2>Review done!</h2><p class="mut">Words you knew come back later; words you forgot come back tomorrow. ${srsMastered()} words mastered so far.</p><button class="pill" data-nav="home">BACK HOME</button></main>`;
    sfx('complete');if(rv.ok>=n/2)confetti();return}
  const w=wById(rv.ids[rv.i]),st=(S.srs[w.id]||[0])[0];
  $('#view').innerHTML=`<div class="prog"><span style="width:${rv.i/n*100}%"></span></div><main class="rv"><p class="pqn">${rv.i+1} / ${n} · stage ${Math.min(st+1,5)} of 5</p>
    <section class="card rvc"><h2>${esc(w.w)} ${spk(w.w)}</h2>${rv.show?`<p class="ro">${esc(w.ro)}</p>${S.cfg.urdu?`<p class="ur" lang="ur" dir="rtl">${esc(w.ur)}</p>`:''}${w.ex?`<p class="wex">${esc(w.ex)}</p>`:''}`:'<p class="mut">Do you remember the meaning? Say it in your head, then check.</p>'}</section>
    ${rv.show?'<div class="two"><button class="pill badb" data-gr="forgot">I FORGOT</button><button class="pill okb" data-gr="knew">I KNEW IT</button></div>':'<button class="pill" data-gr="showmean">SHOW MEANING</button>'}</main>`}
function reviewGrade(knew){const id=rv.ids[rv.i],s=S.srs[id]||[0,0],d=dayNo();
  if(knew){const st=s[0]+1;S.srs[id]=[st,st<SRI.length?d+SRI[st]:d+9999];rv.ok++;addXP(3);sfx('ok')}else{S.srs[id]=[0,d+1];addXP(1);sfx('bad')}
  S.rvd=S.rvd||{};S.rvd[d]=(S.rvd[d]||0)+1;markDay();save();rv.i++;rv.show=false;reviewShow()}
/* ---------- situations ---------- */
let sit=null;
function sitList(){view='sitlist';head('REAL-LIFE ENGLISH',true,false);const dn=S.sitd||{};
  $('#view').innerHTML='<main><p class="lead">Short conversations for everyday situations. Listen, learn the key phrases, then check your understanding.</p>'+
    SIT.map((s,i)=>hCard(`data-gr="sit:${i}"`,s.i,esc(s.t),`${s.l} · ${s.p.length} key phrases`,dn[i]!=null?`Best: ${dn[i]}/${s.q.length}`:'',dn[i]!=null?dn[i]:0,s.q.length)).join('')+'</main>'}
function sitShow(i){const s=SIT[i];sit={i,step:0,qi:0,ok:0};view='sit';head(s.t.toUpperCase(),true,false);
  $('#view').innerHTML=`<main class="sit"><p class="kick">${s.l} · Step 1: listen</p>${audBox()}
    <section class="card dlg">${s.d.map(([v,t])=>`<p class="dl ${v}"><b>${v==='W'?'👩':'👨'}</b><span>${esc(t)}</span>${spk(t)}</p>`).join('')}</section>
    <h2 class="hsec">Step 2: key phrases</h2><section class="card">${s.p.map(([e,r])=>`<div class="kp"><div><b>${esc(e)}</b><small>${esc(r)}</small></div>${spk(e.replace(/…/g,''))}</div>`).join('')}</section>
    <button class="pill" data-gr="sitq">STEP 3: CHECK UNDERSTANDING</button>${SIT_TALK[i]!=null?`<button class="pill mix" data-tk="open:${TALK.findIndex(c=>c.id===SIT_TALK[i])}">Now you: talk 🗣️<span class="sub">Play this conversation yourself</span></button>`:''}${typeof hasMic==='function'&&hasMic()?`<button class="pill mix" data-gr="sitspeak">SAY THE PHRASES 🎤</button>`:''}</main>`}
let sitSlow=false;function sitPlay(){const s=SIT[sit.i];if(ttsSeq){stopSay();return}say(s.d.map(([v,t])=>({t,v})),sitSlow)}
function sitQ(){const s=SIT[sit.i];view='sitq';head(s.t.toUpperCase(),true,false);
  if(sit.qi>=s.q.length){S.sitd=S.sitd||{};S.sitd[sit.i]=Math.max(S.sitd[sit.i]||0,sit.ok);addXP(10+sit.ok*5);markDay();save();
    $('#view').innerHTML=`<main class="res"><div class="ring" style="--p:${Math.round(sit.ok/s.q.length*100)}"><b>${sit.ok}/${s.q.length}</b></div><h2>${sit.ok===s.q.length?'Perfect!':'Good practice!'}</h2><p class="mut">+${10+sit.ok*5} XP</p><button class="pill" data-gr="sit:${sit.i}">BACK TO THE CONVERSATION</button><button class="pill mix" data-gr="sits">MORE SITUATIONS</button></main>`;sfx('complete');return}
  const [q,o]=s.q[sit.qi];sit.opts=shuf(o.map((t,j)=>({t,ok:j===0})));
  $('#view').innerHTML=`<div class="prog"><span style="width:${sit.qi/s.q.length*100}%"></span></div><main class="pq"><p class="pqn">${sit.qi+1} / ${s.q.length}</p><p class="pqi">${esc(q)}</p><div class="opts">${sit.opts.map((x,j)=>`<button class="opt" data-sq="${j}">${esc(x.t)}</button>`).join('')}</div><div id="sqf"></div></main>`}
function sitAns(j){const ok=sit.opts[j].ok;document.querySelectorAll('.opt').forEach((b,x)=>{b.disabled=true;if(sit.opts[x].ok)b.classList.add('ok');else if(x===j)b.classList.add('bad')});
  if(ok){sit.ok++;misDel('t:'+sit.i+':'+sit.qi)}else misAdd('t:'+sit.i+':'+sit.qi);sfx(ok?'ok':'bad');$('#sqf').innerHTML=`<button class="pill ${ok?'okb':'badb'}" data-gr="sqnext">${ok?'CORRECT · CONTINUE':'CONTINUE'}</button>`}
/* ---------- reading stories ---------- */
let sto=null;
function stoList(){view='stolist';head('Reading stories',true,false);const dn=S.stod||{};
  $('#view').innerHTML='<main><p class="lead">Short stories from A2 to C1. Tap any word to see its meaning, then answer three questions.</p>'+
    STO.map((s,i)=>hCard(`data-gr="sto:${i}"`,['📗','📘','📙','📕','📓','📔','📒','📃'][i%8],esc(s.t),`${s.l} · ${s.x.split(/\s+/).length} words`,dn[i]!=null?`Best: ${dn[i]}/${s.q.length}`:'',dn[i]!=null?dn[i]:0,s.q.length)).join('')+'</main>'}
function stoShow(i){const s=STO[i];sto={i,qi:0,ok:0};view='sto';head(s.t.toUpperCase(),true,false);
  const tok=p=>p.split(/(\s+)/).map(t=>{const m=t.match(/^([^A-Za-z']*)([A-Za-z'’-]+)([^A-Za-z']*)$/);return m?`${esc(m[1])}<span class="tw" data-tw="${esc(m[2])}">${esc(m[2])}</span>${esc(m[3])}`:esc(t)}).join('');
  $('#view').innerHTML=`<main class="sto"><p class="kick">${s.l} · tap a word for its meaning</p><div class="two"><button class="ubtn" data-gr="stoplay">🔊 Listen</button><button class="ubtn" data-gr="storu">Roman Urdu summary</button></div>
    <p class="pru" id="storu" hidden><span>Roman Urdu</span>${esc(s.ru)}</p>
    <section class="card story">${s.x.split('\n').map(p=>`<p>${tok(p)}</p>`).join('')}</section><div id="twbox"></div>
    ${s.v&&s.v.length?'<p class="tiny">Tip: tap a verb to see which tense it is and why.</p>':''}
    <button class="pill" data-gr="stoq">ANSWER 3 QUESTIONS</button>
    ${(()=>{const ws=stoWords(i);return ws.length?`<h2 class="hsec">Words in this story</h2><section class="card"><p>${ws.map(w=>`<b>${esc(w.w)}</b>${SOME()?'':' · '+esc(w.ro)}`).join('<br>')}</p><button class="pill mix" data-start="vs:${i}">Quiz these ${ws.length} words</button></section>`:''})()}
    ${(()=>{const k=s.k||STO_TALK[i],c=k?TALK.findIndex(x=>x.id===k):-1;return c>=0?`<button class="pill mix" data-tk="open:${c}">Now you: act it out 🗣️<span class="sub">${esc(TALK[c].title)}</span></button>`:''})()}</main>`}
function twShow(el,w){document.querySelectorAll('.tw.on').forEach(x=>x.classList.remove('on'));el.classList.add('on');say([{t:w,v:'N'}]);
  const lw=w.toLowerCase().replace(/[’]/g,"'").replace(/'s$/,''),app=W.find(x=>x.w.toLowerCase()===lw);
  let box=document.getElementById('twpop');if(!box){box=document.createElement('div');box.id='twpop';box.className='twpop';document.body.appendChild(box)}
  const vn=view==='sto'&&sto?stoVerbNote(sto.i,w):null;
  box.innerHTML=`<div class="twin"><div class="twh"><b>${esc(lw)}</b><button class="ib x" data-gr="twclose" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${vn?`<p class="tvn"><b>${esc(vn[0])}</b> = ${esc(vn[1])}, because ${esc(vn[2])}.</p>`:''}${app?`<p class="ro">${esc(app.ro)}</p>`:''}<div id="twdef" class="mut small">Looking up…</div></div>`;box.hidden=false;
  edLoad(lw[0]).then(d=>{const al=!d.w[lw]&&d.a[lw];return al?edLoad(al[0]).then(d2=>[al,d2.w[al]]):[lw,d.w[lw]]}).then(([k,e])=>{const t=document.getElementById('twdef');if(!t)return;
    t.innerHTML=e?`${k!==lw?`<p>from “${esc(k)}”</p>`:''}${e.slice(0,2).map(s=>`<p><i>${PNAME[s[0]]}</i> ${esc(s[1])}</p>`).join('')}`:(app?'':'No definition found.')}).catch(()=>{const t=document.getElementById('twdef');if(t)t.textContent=app?'':'Meaning not available offline in this version.'})}
function stoQ(){const s=STO[sto.i];view='stoq';head(s.t.toUpperCase(),true,false);const pop=document.getElementById('twpop');if(pop)pop.hidden=true;
  if(sto.qi>=s.q.length){S.stod=S.stod||{};S.stod[sto.i]=Math.max(S.stod[sto.i]||0,sto.ok);addXP(10+sto.ok*5);markDay();save();
    $('#view').innerHTML=`<main class="res"><div class="ring" style="--p:${Math.round(sto.ok/s.q.length*100)}"><b>${sto.ok}/${s.q.length}</b></div><h2>${sto.ok===s.q.length?'Perfect!':'Well read!'}</h2><p class="mut">+${10+sto.ok*5} XP</p><button class="pill" data-gr="sto:${sto.i}">READ AGAIN</button><button class="pill mix" data-gr="stos">MORE STORIES</button></main>`;sfx('complete');return}
  const [q,o]=s.q[sto.qi];sto.opts=shuf(o.map((t,j)=>({t,ok:j===0})));
  $('#view').innerHTML=`<div class="prog"><span style="width:${sto.qi/s.q.length*100}%"></span></div><main class="pq"><p class="pqn">${sto.qi+1} / ${s.q.length}</p><p class="pqi">${esc(q)}</p><div class="opts">${sto.opts.map((x,j)=>`<button class="opt" data-stq="${j}">${esc(x.t)}</button>`).join('')}</div><div id="sqf"></div></main>`}
function stoAns(j){const ok=sto.opts[j].ok;document.querySelectorAll('.opt').forEach((b,x)=>{b.disabled=true;if(sto.opts[x].ok)b.classList.add('ok');else if(x===j)b.classList.add('bad')});
  if(ok){sto.ok++;misDel('s:'+sto.i+':'+sto.qi)}else misAdd('s:'+sto.i+':'+sto.qi);sfx(ok?'ok':'bad');$('#sqf').innerHTML=`<button class="pill ${ok?'okb':'badb'}" data-gr="stnext">${ok?'CORRECT · CONTINUE':'CONTINUE'}</button>`}
/* ---------- speaking practice ---------- */
const nativeMic=()=>{try{return !!(window.AndroidApp&&window.AndroidApp.listen)}catch(e){return false}};
const hasMic=()=>nativeMic()||!!(window.webkitSpeechRecognition||window.SpeechRecognition);
let spk1=null,webRec=null;
function speakHome(){view='speak';head('SPEAKING',true,false);const lv=S.cfg.slv||'A2';
  $('#view').innerHTML=`<main><p class="lead">Read a sentence aloud. The app listens and shows which words it understood. Find a quiet place and speak clearly.</p>
    ${hasMic()?'':'<section class="card note2"><b>Update needed</b><p>Speaking practice needs the latest version of the app (2.7 or newer).</p></section>'}
    <div class="seg plvseg s4">${['A2','B1','B2','C1'].map(v=>`<button data-slv="${v}" aria-pressed="${lv===v}">${v}</button>`).join('')}</div>
    ${hCard('data-gr="spk:sit"','💬','Everyday phrases','Phrases from the real-life situations','',null,null)}
    ${hCard('data-gr="spk:sen"','🗣️','Sentences · '+lv,'Sentences at your chosen level','',null,null)}
    <p class="note">Best score so far: ${(S.spk||{}).best||0}% · ${(S.spk||{}).n||0} sentences spoken</p></main>`}
function speakStart(src){let list;if(src==='sit'){list=[];SIT.forEach(s=>s.p.forEach(([e])=>{if(!/…/.test(e)&&e.split(' ').length>2)list.push(e)}))}
  else list=PRO.dict.filter(x=>x[0]===(S.cfg.slv||'A2')).map(x=>x[1]);
  spk1={list:shuf(list).slice(0,8),i:0,sum:0,res:null};speakShow()}
function speakShow(){view='speakq';head('SPEAKING',true,false);const n=spk1.list.length;
  if(spk1.i>=n){const avg=Math.round((spk1.best||[]).reduce((a,b)=>a+(b||0),0)/n);S.spk=S.spk||{n:0,best:0};S.spk.best=Math.max(S.spk.best,avg);save();
    $('#view').innerHTML=`<main class="res"><div class="ring" style="--p:${avg}"><b>${avg}%</b></div><h2>${avg>=80?'Clear speaking!':avg>=50?'Good, keep practising.':'Keep going, it gets easier.'}</h2><button class="pill" data-gr="speak">PRACTISE AGAIN</button></main>`;sfx('complete');return}
  const s=spk1.list[spk1.i],r=spk1.res;
  $('#view').innerHTML=`<div class="prog"><span style="width:${spk1.i/n*100}%"></span></div><main class="pq"><p class="pqn">${spk1.i+1} / ${n}</p><p class="pqi">Say this sentence:</p>
    <section class="card spkc"><p class="spks">${r?r.html:esc(s)}</p>${spk(s,'big')}</section>
    ${r?`<p class="spkr ${r.pc>=80?'g':'r'}">${r.pc}% · you said: “${esc(r.said)}”</p>`:''}
    <button class="mic${spk1.on?' on':''}" data-gr="mic" aria-label="Speak"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg></button>
    <p class="mut small" style="text-align:center">${spk1.on?'Listening… speak now':r?'Tap the mic to try again':'Tap the mic and read the sentence'}</p>
    ${r?`<button class="pill ${r.pc>=80?'okb':''}" data-gr="spnext">${spk1.i+1>=n?'SEE RESULT':'NEXT SENTENCE'}</button>`:''}</main>`}
function speakScore(said){const s=spk1.list[spk1.i],exp=s.split(/\s+/),got=normT(said).split(' ');const pool=got.slice();let hit=0;
  const html=exp.map(w=>{const k=normT(w);const j=pool.indexOf(k);if(k&&j>=0){pool.splice(j,1);hit++;return `<span class="sg">${esc(w)}</span>`}return k?`<span class="sb">${esc(w)}</span>`:esc(w)}).join(' ');
  const tot=exp.filter(w=>normT(w)).length,pc=Math.round(hit/tot*100);return{html,pc,said}}
function micStart(){if(spk1.on)return;stopSay();spk1.on=true;speakShow();
  if(nativeMic()){try{window.AndroidApp.listen()}catch(e){spk1.on=false;speakShow()}return}
  const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){spk1.on=false;toast('Speaking needs app version 2.7');speakShow();return}
  webRec=new R();webRec.lang='en-US';webRec.maxAlternatives=3;webRec.onresult=e=>window.onSpeech(JSON.stringify([...e.results[0]].map(a=>a.transcript)));webRec.onerror=e=>window.onSpeechErr(e.error);webRec.onend=()=>{if(spk1&&spk1.on){spk1.on=false;speakShow()}};webRec.start()}
window.onSpeech=j=>{if(!spk1||view!=='speakq')return;let alts=[];try{alts=JSON.parse(j)}catch(e){alts=[String(j)]}
  let best=null;alts.forEach(a=>{const r=speakScore(a);if(!best||r.pc>best.pc)best=r});spk1.on=false;
  if(best){spk1.res=best;spk1.best=spk1.best||[];spk1.best[spk1.i]=Math.max(spk1.best[spk1.i]||0,best.pc);
    S.spk=S.spk||{n:0,best:0};S.spk.n++;if(best.pc>=80)addXP(5);markDay();save();sfx(best.pc>=80?'ok':'meh')}
  speakShow()};
window.onSpeechErr=m=>{if(!spk1)return;spk1.on=false;if(m==='perm'||m==='9')toast('Please allow the microphone to practise speaking.');else if(m==='unavailable')toast('Speech recognition is not available on this phone. Install or update the Google app.');else if(m==='2'||m==='1'||m==='4')toast('Speech recognition needs internet on this phone. Check your connection.');else if(m==='6'||m==='7'||m==='no-speech')toast('I didn\'t catch that. Tap the mic and speak clearly.');else toast('The microphone was busy. Please tap the mic again.');speakShow()};
function speakNext(){spk1.i++;spk1.res=null;speakShow()}
/* ---------- daily reminder ---------- */
const hasReminder=()=>{try{return !!(window.AndroidApp&&window.AndroidApp.setReminder)}catch(e){return false}};
function reminderApply(){if(!hasReminder())return;const v=S.cfg.rem||'off';try{window.AndroidApp.setReminder(v==='off'?-1:+v,0)}catch(e){}}
function remSettings(){if(!hasReminder())return '';const opts=[['off','Off'],['8','8:00'],['13','13:00'],['18','18:00'],['21','21:00']];
  return `<h2 class="sh">Daily reminder</h2><section class="card scard"><div class="sblock"><b>Remind me to practise</b><div class="seg" role="radiogroup">${opts.map(([v,l])=>`<button role="radio" aria-checked="${String(S.cfg.rem||'off')===v}" data-rem="${v}">${l}</button>`).join('')}</div></div><p class="segnote">A short notification once a day to keep your streak going.</p></section>`}
/* ---------- home sections ---------- */
function homeExtra(){const due=srsDue().length;
  return `<h2 class="hsec">Practice</h2>`+
    hCard('data-gr="review"','🔁','Smart review',due?`<b>${due} words due</b> · ${srsMastered()} mastered`:`Nothing due · ${srsMastered()} mastered`,'Words come back after 1, 3, 7, 21 and 60 days',null,null,due?'due':'')+
    hCard('data-gr="sits"','💬','Real-life English',`${SIT.length} situations · ${Object.keys(S.sitd||{}).length} done`,'Interview · doctor · bank · airport…',Object.keys(S.sitd||{}).length,SIT.length)+
    hCard('data-gr="stos"','📖','Reading stories',`${STO.length} stories · ${Object.keys(S.stod||{}).length} read`,'Tap any word to see its meaning',Object.keys(S.stod||{}).length,STO.length)+
    hCard('data-gr="speak"','🎤','Speaking practice',hasMic()?`Read aloud and get instant feedback`:'Needs app version 2.7','',null,null)}
function growClick(b){const a=b.dataset.gr;
  if(a==='review')reviewStart();else if(a==='showmean'){rv.show=true;reviewShow()}else if(a==='knew')reviewGrade(true);else if(a==='forgot')reviewGrade(false);
  else if(a==='sits')sitList();else if(a.indexOf('sit:')===0){sitShow(+a.slice(4));scrollTo(0,0)}else if(a==='sitq'){sit.qi=0;sit.ok=0;sitQ()}else if(a==='sqnext'){sit.qi++;sitQ()}
  else if(a==='sitspeak'){spk1={list:SIT[sit.i].p.map(x=>x[0]).filter(e=>!/…/.test(e)),i:0,sum:0};speakShow()}
  else if(a==='stos')stoList();else if(a.indexOf('sto:')===0){stoShow(+a.slice(4));scrollTo(0,0)}else if(a==='stoq'){sto.qi=0;sto.ok=0;stoQ()}else if(a==='stnext'){sto.qi++;stoQ()}
  else if(a==='stoplay'){if(ttsSeq){stopSay();return}say(STO[sto.i].x.split(/(?<=[.!?])\s+/).map(t=>({t,v:'N'})))}
  else if(a==='storu'){const e=document.getElementById('storu');if(e)e.hidden=!e.hidden}
  else if(a==='twclose'){const p=document.getElementById('twpop');if(p)p.hidden=true;document.querySelectorAll('.tw.on').forEach(x=>x.classList.remove('on'))}
  else if(a==='speak'){speakHome();scrollTo(0,0)}else if(a==='spk:sit'||a==='spk:sen')speakStart(a.slice(4));else if(a==='mic')micStart();else if(a==='spnext')speakNext()}
function growBack(){const p=document.getElementById('twpop');if(p&&!p.hidden){p.hidden=true;return true}
  if(view==='review'||view==='sitlist'||view==='stolist'||view==='speak'){if(rvFrom==='practice'&&view==='review')practice();else upHub();return true}
  if(view==='sit'||view==='sitq'){stopSay();sitList();return true}
  if(view==='sto'||view==='stoq'){stopSay();stoList();return true}
  if(view==='speakq'){speakHome();return true}return false}
