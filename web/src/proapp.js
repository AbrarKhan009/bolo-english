/* English Pro section: level test, weekly challenge + leaderboard, practice.
   Always English only. Audio uses the phone's text-to-speech (native bridge) or the browser's speechSynthesis. */
let pq=null,ttsSeq=null,PI=null,plbData=null;
const PLV=['A2','B1','B2','C1'],PLD={A1:'Beginner',A2:'Elementary',B1:'Intermediate',B2:'Upper intermediate',C1:'Advanced'};
const LSW=new Set([7,8,12,20,22,25,27,29,33,36,38,41,44,51,54,56,57,58]);/* dialogues where B is the woman */
const PSK={fill:'Grammar & vocabulary',listen:'Listening',dict:'Listen & type'};
function proItems(){if(PI)return PI;const a=[];
  PRO.fill.forEach((x,i)=>{const X=(typeof PROX!=='undefined'&&PROX[i])||[];a.push({t:'fill',id:'f'+i,l:x[0],s:x[1],a:x[2],d:x[3],e:x[4],ru:X[0],why:X[1]})});
  PRO.listen.forEach((x,i)=>a.push({t:'listen',id:'l'+i,l:x[0],sc:x[1],q:x[2],o:x[3],e:x[4],sw:LSW.has(i)}));
  PRO.dict.forEach((x,i)=>a.push({t:'dict',id:'d'+i,l:x[0],s:x[1],ru:x[2]}));return PI=a}
const proS=()=>S.pro||(S.pro={});

/* ---------- text to speech ---------- */
const nativeTTS=()=>{try{return !!(window.AndroidApp&&window.AndroidApp.speak)}catch(e){return false}};
const hasTTS=()=>nativeTTS()||('speechSynthesis' in window&&typeof SpeechSynthesisUtterance!=='undefined');
const ttsState=()=>{try{return nativeTTS()&&window.AndroidApp.ttsState?window.AndroidApp.ttsState():'ok'}catch(e){return 'ok'}};
function scriptLines(sc,sw){return sc.split('\n').map(l=>{const m=l.match(/^([AB]):\s*(.*)$/);if(!m)return{t:l,v:'N'};const w=(m[1]==='A')!==!!sw;return{t:m[2],v:w?'W':'M'}})}
const VP={W:1.15,M:0.78,N:1};
function webVoice(v){try{const vs=speechSynthesis.getVoices().filter(x=>/^en/i.test(x.lang));if(!vs.length)return null;const fem=x=>/female|woman|zira|samantha|susan|hazel|serena|karen|moira|tessa|fiona/i.test(x.name),mal=x=>/(^|[^e])male|daniel|david|george|alex|fred|ryan|guy|mark/i.test(x.name)&&!fem(x);
  return v==='W'?vs.find(fem)||null:v==='M'?vs.find(mal)||null:null}catch(e){return null}}
function say(lines,slow,done){stopSay();if(!hasTTS()){done&&done();return}
  if(ttsState()==='nolang'){toast('Please install an English voice: Settings → Text-to-speech.');done&&done();return}
  ttsSeq={id:'s'+Date.now(),lines:lines.slice(),slow:!!slow,done};audUI(true);nextLine()}
function nextLine(){const s=ttsSeq;if(!s)return;const ln=s.lines.shift();
  if(!ln){ttsSeq=null;audUI(false);s.done&&s.done();return}
  const rate=(s.slow?0.7:0.95)*({slow:.85,normal:1,fast:1.15}[S.cfg.vspd]||1),uid=s.id+'_'+s.lines.length,v=ln.v||'N',pit=ln.p||VP[v]||1;
  try{if(nativeTTS()){if(window.AndroidApp.speak2)window.AndroidApp.speak2(ln.t,rate,v,uid);else window.AndroidApp.speak(ln.t,rate,pit,uid)}
    else{const u=new SpeechSynthesisUtterance(ln.t);u.lang='en-US';u.rate=rate;const wv=webVoice(v);if(wv){u.voice=wv;u.pitch=1}else u.pitch=pit;u.onend=()=>window.ttsDone(uid);u.onerror=()=>window.ttsDone(uid);speechSynthesis.speak(u)}}
  catch(e){ttsSeq=null;audUI(false)}}
window.ttsDone=uid=>{if(ttsSeq&&String(uid).indexOf(ttsSeq.id)===0)setTimeout(nextLine,280)};
function stopSay(){const had=!!ttsSeq;ttsSeq=null;try{if(nativeTTS()&&window.AndroidApp.stopSpeak)window.AndroidApp.stopSpeak();else if(window.speechSynthesis)speechSynthesis.cancel()}catch(e){}if(had)audUI(false)}
function audUI(on){document.querySelectorAll('.aud').forEach(a=>{a.classList.toggle('on',on);const b=a.querySelector('[data-pro="play"]');if(b)b.setAttribute('aria-label',on?'Stop':'Play')})}
const spk=(t,cls)=>hasTTS()?`<button class="spk ${cls||''}" data-say="${esc(t)}" aria-label="Listen"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 8.5a5 5 0 010 7M18.5 6a8.5 8.5 0 010 12"/></svg></button>`:'';
const audBox=()=>`<div class="aud"><button class="aplay" data-pro="play" aria-label="Play"><svg class="pi" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><svg class="si" viewBox="0 0 24 24"><path d="M7 7h10v10H7z"/></svg></button><div class="awave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><button class="aslow" data-pro="slow" aria-pressed="${!!(pq&&pq.slow)}">Slow</button></div>`;

/* ---------- helpers ---------- */
function weekId(d){d=d?new Date(d):new Date();const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);
  const y=t.getUTCFullYear(),w=Math.ceil(((t-Date.UTC(y,0,1))/86400000+1)/7);return y+'-W'+String(w).padStart(2,'0')}
function seeded(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}
  return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return (h>>>0)/4294967296}}
function sshuf(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const proPick=(t,l,n,r)=>{const a=proItems().filter(x=>x.t===t&&(!l||x.l===l));if(r)return sshuf(a,r).slice(0,n);
  /* new (never answered) questions first, then the ones answered longest ago */
  const seen=proS().seen||{},fresh=shuf(a.filter(x=>!seen[x.id])),old=a.filter(x=>seen[x.id]).sort((x,y)=>seen[x.id]-seen[y.id]);
  return shuf(fresh.concat(old).slice(0,n))};
const proFresh=()=>{const seen=proS().seen||{};return proItems().filter(x=>(hasTTS()||x.t==='fill')&&!seen[x.id]).length};
const NUMW={'1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight','9':'nine','10':'ten','11':'eleven','12':'twelve','1990':'nineteen ninety'};
const normT=s=>String(s).toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z0-9' ]+/g,' ').split(/\s+/).filter(Boolean).map(w=>NUMW[w]||w).join(' ');
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function wdiff(exp,got){const E=normT(exp).split(' '),G=new Set(normT(got).split(' '));return exp.split(/\s+/).map(w=>{const k=normT(w);return k&&!G.has(k)?`<u class="miss">${esc(w)}</u>`:esc(w)}).join(' ')}
const weekEnd=()=>{const d=new Date(),n=(7-(d.getDay()||7));return n===0?'tonight':n===1?'tomorrow':'on Sunday'};

/* ---------- screens ---------- */
function proHome(){view='pro';pqStopTimer();pq=null;stopSay();head('ENGLISH PRO',true,false);
  const p=proS(),wk=weekId(),done=p.wk&&p.wk.id===wk,tts=hasTTS(),lv=S.cfg.plv||'all';
  const cnt=t=>proItems().filter(x=>x.t===t&&(lv==='all'||x.l===lv)).length;
  let h=`<main class="pro"><p class="lead">English only, for intermediate learners. Find your level, compete in the weekly challenge and train your ears.</p>`;
  h+=p.lvl?`<section class="card plv"><div><small>Your level</small><b>${esc(p.lvl)}</b><span>${esc(PLD[p.lvl]||'')}</span></div><div class="pls"><b>${p.best||0}%</b><small>best test</small></div></section>`:'';
  const fr=proFresh(),tot=proItems().filter(x=>hasTTS()||x.t==='fill').length;
  h+=`<button class="pill" data-pro="test">LEVEL TEST<span class="sub">${p.lvl?'Retake · ':''}32 questions · A2 to C1 · new questions first</span></button>`;
  h+=`<p class="note pfresh">${fr?`${fr} of ${tot} questions are still new to you. Each test and practice picks new ones first.`:`You have answered all ${tot} questions! They now repeat, oldest first. New questions are added with updates.`}</p>`;
  h+=tts?`<button class="pill" data-pro="week">WEEKLY CHALLENGE · ${wk.slice(5)}<span class="sub">${done?`Your score: ${p.wk.score} points · play again for practice`:`15 questions · same for everyone · ends ${weekEnd()}`}</span></button>`
    :`<div class="card note2"><b>Weekly challenge</b><p>Needs audio. Please update the app to the latest version.</p></div>`;
  h+=`<button class="pill mix" data-pro="lb">LEADERBOARD<span class="sub">This week's top learners</span></button>`;
  const nw=(p.wr||[]).length;h+=`<button class="pill mix" data-pro="mlist">MY MISTAKES${nw?' · '+nw:''}<span class="sub">${nw?'Review the questions you got wrong and practise them':'Questions you get wrong will appear here'}</span></button>`;
  h+=`<h2 class="grp">Practice</h2><div class="seg plvseg" role="group" aria-label="Level">${['all','A2','B1','B2','C1'].map(v=>`<button data-plv="${v}" aria-pressed="${lv===v}">${v==='all'?'All':v}</button>`).join('')}</div>`;
  h+=`<button class="pill" data-pro="prac:fill">Fill the blanks<span class="sub">${cnt('fill')} sentences · tap the right words</span></button>`;
  h+=tts?`<button class="pill" data-pro="prac:listen">Listening<span class="sub">${cnt('listen')} dialogues and announcements</span></button><button class="pill" data-pro="prac:dict">Listen and type<span class="sub">${cnt('dict')} sentences · write what you hear</span></button>`
    :`<p class="empty">Listening practice needs audio. Please update the app.</p>`;
  if(tts&&ttsState()==='nolang')h+=`<div class="card note2"><b>No English voice found</b><p>Install one in your phone settings: Text-to-speech output → English.</p><button class="ubtn" data-pro="ttsset">Open voice settings</button></div>`;
  $('#view').innerHTML=h+'</main>'}

function proStart(kind){const tts=hasTTS();let list=[];
  if(kind==='test'){PLV.forEach(l=>{list=list.concat(tts?shuf(proPick('fill',l,4).concat(proPick('listen',l,2),proPick('dict',l,2))):proPick('fill',l,8))})}
  else if(kind==='week'){const r=seeded(weekId());list=sshuf(proPick('fill',null,7,r).concat(proPick('listen',null,5,r),proPick('dict',null,3,r)),r)}
  else if(kind==='mist'){const ids=proS().wr||[];list=shuf(proItems().filter(x=>ids.includes(x.id))).slice(0,15).filter(x=>tts||x.t==='fill')}
  else{const t=kind.split(':')[1],lv=S.cfg.plv&&S.cfg.plv!=='all'?S.cfg.plv:null;list=proPick(t,lv,10)}
  if(!list.length)return;
  const first=kind==='week'&&!(proS().wk&&proS().wk.id===weekId());
  pq={kind,list,i:0,score:0,pts:0,res:[],slow:false,ranked:first};track('android/pro-'+kind.split(':')[0],'English Pro '+kind);pqShow()}

const PTIME={fill:30,listen:75,dict:75};let pqT=null;
function pqStopTimer(){if(pqT){clearInterval(pqT);pqT=null}}
function pqTimer(q){pqStopTimer();const T=PTIME[q.t]+(q.l==='C1'&&q.t==='fill'?10:0);pq.left=T;pq.tT=T;pqTick();
  pqT=setInterval(()=>{if(view!=='pq'||!pq||pq.done){pqStopTimer();return}pq.left--;pqTick();
    if(pq.left<=5&&pq.left>0)sfx(pq.left<=3?'tick2':'tick');
    if(pq.left<=0){pqStopTimer();const d=document.getElementById('dictin');pqAnswer(false,{tout:true,typed:q.t==='dict'?(d?d.value:''):null})}},1000)}
function pqTick(){const el=document.getElementById('ptm');if(!el)return;el.querySelector('b').textContent=pq.left+'s';el.querySelector('i').style.width=(pq.left/pq.tT*100)+'%';el.classList.toggle('low',pq.left<=5)}
function pqShow(){view='pq';stopSay();pqStopTimer();const q=pq.list[pq.i],n=pq.list.length;
  head(pq.kind==='test'?'LEVEL TEST':pq.kind==='week'?'WEEKLY CHALLENGE':pq.kind==='mist'?'MY MISTAKES':'PRACTICE',true,false);
  pq.done=false;pq.fill=[];pq.t0=Date.now();pq.heard=false;
  let h=`<div class="prog"><span style="width:${pq.i/n*100}%"></span></div><main class="pq"><div class="pqtop"><span class="pqn">${pq.i+1} / ${n} · ${q.l}</span><button class="idk" data-pro="idk">I don't know</button></div><div class="ptm" id="ptm"><span><i></i></span><b></b></div>`;
  if(q.t==='fill'){pq.chips=shuf(q.a.concat(q.d)).map(t=>({t,used:false}));
    h+=`<p class="pqi">Complete the sentence.</p><p class="pqs" id="pqs"></p><div class="chips" id="chips"></div>`}
  else if(q.t==='listen'){pq.opts=shuf(q.o.map((t,j)=>({t,ok:j===0})));
    h+=`<p class="pqi">${esc(q.q)}</p>${audBox()}<div class="opts">${pq.opts.map((o,j)=>`<button class="opt" data-po="${j}">${esc(o.t)}</button>`).join('')}</div>`}
  else{h+=`<p class="pqi">Listen and type what you hear.</p>${audBox()}<textarea id="dictin" rows="3" autocapitalize="sentences" autocomplete="off" spellcheck="false" placeholder="Type the sentence here"></textarea><button class="pill" data-pro="dcheck">CHECK</button>`}
  $('#view').innerHTML=h+'<div id="psh"></div></main>';
  pqTimer(q);
  if(q.t==='fill')fillDraw();else setTimeout(()=>{if(view==='pq'&&pq&&pq.list[pq.i]===q)playQ()},450)}
function playQ(){const q=pq.list[pq.i];if(ttsSeq){stopSay();return}
  say(q.t==='listen'?scriptLines(q.sc,q.sw):[{t:q.s,v:'N'}],pq.slow,()=>{if(pq&&!pq.heard){pq.heard=true;pq.t0=Date.now()}})}
function fillDraw(){const q=pq.list[pq.i],parts=q.s.split('___');let k=0;
  $('#pqs').innerHTML=parts.map((p,i)=>esc(p)+(i<parts.length-1?(()=>{const j=k++,f=pq.fill[j];return `<span role="button" tabindex="0" class="bl${f!=null?' on':''}${j===pq.fill.filter(x=>x!=null).length&&f==null?' cur':''}" data-bl="${j}">${f!=null?esc(pq.chips[f].t):'&nbsp;'.repeat(10)}</span>`})():'')).join('');
  $('#chips').innerHTML=pq.chips.map((c,j)=>`<button class="chip" data-chip="${j}"${c.used||pq.done?' disabled':''}>${c.used?'&nbsp;':esc(c.t)}</button>`).join('')}
function fillTap(j){if(pq.done)return;const q=pq.list[pq.i];const slot=[...Array(q.a.length).keys()].find(i=>pq.fill[i]==null);if(slot==null)return;
  pq.fill[slot]=j;pq.chips[j].used=true;sfx('pop');fillDraw();
  if(q.a.every((_,i)=>pq.fill[i]!=null))setTimeout(()=>pqAnswer(q.a.every((a,i)=>pq.chips[pq.fill[i]].t===a)),250)}
function blankTap(i){if(pq.done||pq.fill[i]==null)return;pq.chips[pq.fill[i]].used=false;pq.fill[i]=null;fillDraw()}

function pqAnswer(ok,extra){if(pq.done)return;pq.done=true;stopSay();pqStopTimer();const tout=!!(extra&&extra.tout);const q=pq.list[pq.i];
  const secs=(Date.now()-pq.t0)/1000,bonus=ok?Math.max(0,Math.round((20-secs)*5)):0,pts=ok?100+Math.min(100,bonus):0;
  pq.res.push({l:q.l,t:q.t,ok});if(ok&&typeof addXP==='function')addXP(5);{const p=proS();p.seen=p.seen||{};p.seen[q.id]=Date.now();const was=(p.wr||[]).includes(q.id);p.wr=(p.wr||[]).filter(x=>x!==q.id);if(!ok){p.wr.unshift(q.id);misAdd('p:'+q.id)}else if(was){misDel('p:'+q.id);S.mfx=(S.mfx||0)+1}p.wr=p.wr.slice(0,300);save()}if(ok){pq.score++;pq.pts+=pts}sfx(ok?'ok':'bad');
  document.querySelectorAll('.opt,.chip,.idk,[data-pro="dcheck"]').forEach(b=>b.disabled=true);
  if(q.t==='listen')document.querySelectorAll('.opt').forEach((b,x)=>{if(pq.opts[x].ok)b.classList.add('ok');else if(extra&&extra.j===x)b.classList.add('bad')});
  if(q.t==='fill')document.querySelectorAll('.bl').forEach((b,i)=>b.classList.add(pq.fill[i]!=null&&pq.chips[pq.fill[i]].t===q.a[i]?'good':'wrong'));
  const full=q.t==='fill'?q.s.split('___').map((p,i,a)=>esc(p)+(i<a.length-1?`<b><i>${esc(q.a[i])}</i></b>`:'')).join(''):q.t==='listen'?esc(q.o[0]):esc(q.s);
  const sayTxt=q.t==='fill'?q.s.split('___').map((p,i,a)=>p+(i<a.length-1?q.a[i]:'')).join(''):q.t==='listen'?q.o[0]:q.s;
  let x='';if(q.t==='dict'&&extra&&extra.typed!=null)x=`<p class="mut small">You wrote: ${esc(extra.typed||'(nothing)')}</p>${ok&&extra.typo?'<p class="mut small">Small typo, but counted as correct.</p>':''}${!ok?`<p class="small">Missing or wrong words are underlined: ${wdiff(q.s,extra.typed)}</p>`:''}`;
  if(q.e&&!q.why)x+=`<p class="pexp">${esc(q.e)}</p>`;
  if(q.why)x+=`<p class="pwhy"><span>Why?</span>${esc(q.why)}</p>`;
  if(q.ru)x+=`<p class="pru"><span>Roman Urdu</span>${esc(q.ru)}</p>`;
  if(q.t==='listen')x+=`<details class="tr"><summary>Show transcript</summary><p>${esc(q.sc).replace(/\n/g,'<br>')}</p></details>`;
  const last=pq.i+1>=pq.list.length;
  $('#psh').innerHTML=`<div class="psheet ${ok?'g':'r'}" role="status"><h3><span class="pic">${ok?'✓':tout?'⏱':'✕'}</span>${ok?'Correct':tout?'Time\'s up!':'Incorrect'}${pq.kind==='week'&&ok?`<small class="ppts">+${pts}</small>`:''}</h3>
    <p class="mut small">Answer:</p><div class="pans"><p>${full}</p>${spk(sayTxt,'big')}</div>${x}
    <button class="pill ${ok?'okb':'badb'}" data-pro="next">${last?'SEE RESULT':'CONTINUE'}</button></div>`;
  $('#psh').scrollIntoView({behavior:'smooth',block:'end'})}
function dictCheck(){const q=pq.list[pq.i],v=($('#dictin')||{}).value||'';if(!v.trim()){toast('Type what you heard first.');return}
  const a=normT(v),b=normT(q.s),d=lev(a,b),ok=d<=Math.max(1,Math.floor(b.length*0.04));pqAnswer(ok,{typed:v,typo:d>0})}

function pqNext(){pq.i++;if(pq.i<pq.list.length){pqShow();scrollTo(0,0)}else pqResult()}
function testLevel(res){let lv='A1';for(const l of PLV){const r=res.filter(x=>x.l===l),c=r.filter(x=>x.ok).length;if(r.length&&c/r.length>=0.6)lv=l;else break}return lv}
async function pqResult(){view='pres';stopSay();pqStopTimer();const n=pq.list.length,s=pq.score,pc=Math.round(s/n*100),k=pq.kind;
  head('RESULT',true,false);S.st.q++;S.st.sum+=pc;S.st.best=Math.max(S.st.best,pc);markDay();
  const bars=(keys,lab,f)=>keys.map(key=>{const r=pq.res.filter(x=>f(x)===key);if(!r.length)return '';const c=r.filter(x=>x.ok).length;
    return `<div class="bar"><span>${esc(lab(key))}</span><div class="bt"><i style="width:${c/r.length*100}%"></i></div><b>${c}/${r.length}</b></div>`}).join('');
  let h=`<div class="prog"><span style="width:100%"></span></div><main class="res pres">`;
  if(k==='test'){const lv=testLevel(pq.res),p=proS();p.lvl=lv;p.best=Math.max(p.best||0,pc);p.tests=(p.tests||0)+1;
    h+=`<div class="ring big" style="--p:${pc}"><b>${lv}</b></div><h2>Your level: ${lv} · ${esc(PLD[lv])}</h2><p class="mut">${s} of ${n} correct (${pc}%)</p>
      <section class="card"><h3>By level</h3>${bars(PLV,l=>l,x=>x.l)}</section><section class="card"><h3>By skill</h3>${bars(['fill','listen','dict'],t=>PSK[t],x=>x.t)}</section>
      <p class="note">${lv==='C1'?'Outstanding! You have reached the advanced level. Keep it sharp with C1 practice and the weekly challenge.':`To reach ${PLV[PLV.indexOf(lv)+1]||'A2'}, practise the levels where your bar is short, then retake the test.`}</p>`;
    track('android/pro-level-'+lv,'Level '+lv)}
  else if(k==='week'){const p=proS(),wk=weekId();
    h+=`<div class="ring big" style="--p:${pc}"><b>${pq.pts}</b></div><h2>${pq.pts} points</h2><p class="mut">${s} of ${n} correct · faster answers earn bonus points</p>`;
    if(pq.ranked){p.wk={id:wk,score:pq.pts};
      if(typeof AU!=='undefined'&&AU){h+='<p class="note" id="lbst">Saving your score to the leaderboard…</p>'}
      else h+=`<section class="card note2"><b>Want to be on the leaderboard?</b><p>Sign in (Settings → Account) before next week's challenge. This week's score is saved on your phone.</p><button class="ubtn" data-nav="settings">Go to Settings</button></section>`}
    else h+='<p class="note">Practice round: only your first try each week counts for the leaderboard.</p>';
    h+=`<button class="pill" data-pro="lb">SEE LEADERBOARD</button>`}
  else{h+=`<div class="ring" style="--p:${pc}"><b>${s}/${n}</b></div><h2>${pc>=80?'Excellent!':pc>=50?'Good, keep practising.':'Keep going, you will improve.'}</h2>`}
  h+=`${k==='mist'?`<button class="pill" data-pro="mlist">SEE MY MISTAKES (${(proS().wr||[]).length})</button>`:k!=='week'?`<button class="pill" data-pro="${k}">TRY AGAIN</button>`:''}<button class="pill mix" data-pro="home">BACK TO ENGLISH PRO</button></main>`;
  $('#view').innerHTML=h;save();setTimeout(()=>{sfx(pc>=80?'win':pc>=50?'complete':'meh');if(pc>=50)confetti()},250);
  if(k==='week'&&pq.ranked&&typeof AU!=='undefined'&&AU){const el=document.getElementById('lbst');
    if(S.cfg.lbOn===undefined){if(el)el.textContent='';setTimeout(lbAsk,900)}
    else if(!lbOn()){if(el)el.textContent='You are hidden from the leaderboard. You can change this in Settings → Account.'}
    else{const ok=await lbSave(pq.pts,s);if(el)el.textContent=ok?'Your score is on the leaderboard ✓':'Could not save to the leaderboard. Check your internet; it will be saved next time you open the leaderboard.'}}}

/* ---------- leaderboard (Firestore weekly/{week}/scores/{uid}) ---------- */
async function lbSave(score,correct){const wk=weekId();if(!lbOn())return false;try{
  const f={name:fsv(lbNameNow()),score:fsv(score),correct:fsv(correct),at:fsv(new Date())};
  await jfetch(FSB()+'weekly/'+wk+'/scores/'+AU.uid,{method:'PATCH',headers:Object.assign(hdr(),{Authorization:'Bearer '+await token()}),body:JSON.stringify({fields:f})});
  const p=proS();p.lbw=wk;save();return true}catch(e){return false}}
async function proLb(){view='plb';stopSay();head('LEADERBOARD',true,false);const wk=weekId(),p=proS(),v=$('#view');
  let h=`<main class="plb"><p class="lead">Week ${wk.slice(5)} · resets every Monday. Your first try each week counts.</p>`;
  if(typeof AU==='undefined'||!AU){v.innerHTML=h+`<section class="card note2"><b>Sign in to see and join the leaderboard</b><p>Go to Settings → Account and sign in with Google, email or a username.</p><button class="ubtn" data-nav="settings">Go to Settings</button></section></main>`;return}
  v.innerHTML=h+'<p class="empty">Loading…</p></main>';
  if(S.cfg.lbDel){try{await jfetch(FSB()+'weekly/'+wk+'/scores/'+AU.uid,{method:'DELETE',headers:Object.assign(hdr(false),{Authorization:'Bearer '+await token()})});delete S.cfg.lbDel;save()}catch(e){}}
  if(lbOn()&&p.wk&&p.wk.id===wk&&p.lbw!==wk)await lbSave(p.wk.score,0);
  let rows;try{rows=[];let pt='';do{const j=await jfetch(FSB()+'weekly/'+wk+'/scores?pageSize=300'+(pt?'&pageToken='+encodeURIComponent(pt):''),{headers:Object.assign(hdr(false),{Authorization:'Bearer '+await token()})});
    (j.documents||[]).forEach(d=>rows.push(cleanDoc(undoc(d))));pt=j.nextPageToken||''}while(pt)}
  catch(e){if(view!=='plb')return;v.innerHTML=h+`<p class="empty">Could not load the leaderboard. ${e.status===403?'The leaderboard is not switched on yet.':esc(errMsg(e))}</p><button class="pill mix" data-pro="lb">TRY AGAIN</button></main>`;return}
  if(view!=='plb')return;rows.sort((a,b)=>(b.score||0)-(a.score||0)||Date.parse(a.at||0)-Date.parse(b.at||0));
  const me=rows.findIndex(r=>r.id===AU.uid);
  h+=me>=0?`<section class="card plv"><div><small>Your rank</small><b>#${me+1}</b><span>of ${rows.length} learners</span></div><div class="pls"><b>${rows[me].score}</b><small>points</small></div></section>`
    :!lbOn()?`<section class="card note2"><b>You are hidden from the leaderboard</b><p>Join to show your weekly challenge score with a name you choose. A nickname is fine.</p><button class="ubtn" data-acct="lbask">Join the leaderboard</button></section>`
    :`<section class="card note2"><b>You are not on the board yet</b><p>Play this week's challenge to get your score here.</p><button class="ubtn" data-pro="week">Play now</button></section>`;
  h+=rows.length?`<ol class="lbl">${rows.slice(0,50).map((r,i)=>`<li class="${r.id===AU.uid?'me':''}"><span class="rk">${i<3?['🥇','🥈','🥉'][i]:i+1}</span><span class="nm">${esc(r.name||'Learner')}</span><b>${r.score||0}</b></li>`).join('')}</ol>`:'<p class="empty">No scores yet this week. Be the first!</p>';
  v.innerHTML=h+`<p class="note">${lbOn()?'Your leaderboard name and score are visible to other signed-in learners.':'Only learners who joined are shown.'}</p></main>`}

function proMist(){view='pmis';stopSay();pqStopTimer();head('MY MISTAKES',true,false);const ids=proS().wr||[],it=proItems(),byId={};it.forEach(x=>byId[x.id]=x);
  const list=ids.map(id=>byId[id]).filter(Boolean);
  let h=`<main class="pmis"><p class="lead">${list.length?`${list.length} question${list.length>1?'s':''} to review. A question leaves this list when you answer it correctly.`:'No mistakes yet. Questions you get wrong in English Pro will appear here so you can learn from them.'}</p>`;
  if(list.length)h+=`<button class="pill" data-pro="mist">PRACTISE MY MISTAKES<span class="sub">${Math.min(15,list.length)} questions · answer correctly to remove them</span></button>`;
  h+=list.map(q=>{let body='',sayT='';
    if(q.t==='fill'){body=`<p class="mq">${q.s.split('___').map((p,i,a)=>esc(p)+(i<a.length-1?`<b class="mans">${esc(q.a[i])}</b>`:'')).join('')}</p>`;sayT=q.s.split('___').map((p,i,a)=>p+(i<a.length-1?q.a[i]:'')).join('')}
    else if(q.t==='listen'){body=`<p class="mq">${esc(q.q)}</p><p class="mut small">Answer: <b class="mans">${esc(q.o[0])}</b></p><details class="tr"><summary>Show transcript</summary><p>${esc(q.sc).replace(/\n/g,'<br>')}</p></details>`}
    else{body=`<p class="mq">${esc(q.s)}</p>`;sayT=q.s}
    return `<section class="card mcard"><div class="mhd"><span class="mtag">${esc(PSK[q.t])} · ${q.l}</span>${sayT?spk(sayT):''}</div>${body}
      ${q.why?`<p class="pwhy"><span>Why?</span>${esc(q.why)}</p>`:q.e?`<p class="pexp">${esc(q.e)}</p>`:''}${q.ru?`<p class="pru"><span>Roman Urdu</span>${esc(q.ru)}</p>`:''}</section>`}).join('');
  $('#view').innerHTML=h+'</main>'}
function proClick(b){const a=b.dataset.pro;
  if(a==='home')proHome();
  else if(a==='test'||a==='week'||a.indexOf('prac:')===0)proStart(a);
  else if(a==='lb')proLb();
  else if(a==='mlist'){proMist();scrollTo(0,0)}
  else if(a==='mist')proStart('mist');
  else if(a==='play'){if(view==='sit')sitPlay();else playQ()}
  else if(a==='slow'){if(view==='sit'){sitSlow=!sitSlow;b.setAttribute('aria-pressed',sitSlow);stopSay();sitPlay();return}pq.slow=!pq.slow;b.setAttribute('aria-pressed',pq.slow);stopSay();playQ()}
  else if(a==='idk'){const q=pq.list[pq.i];pqAnswer(false,q.t==='dict'?{typed:''}:null)}
  else if(a==='dcheck')dictCheck();
  else if(a==='next')pqNext();
  else if(a==='ttsset'){try{window.AndroidApp.openTtsSettings()}catch(e){}}}
function proBack(){if(view==='pq'&&pq&&pq.kind==='mist'){proMist();return true}if(view==='pq'||view==='pres'||view==='plb'||view==='pmis'){proHome();return true}if(view==='pro'){upHub();return true}return false}
