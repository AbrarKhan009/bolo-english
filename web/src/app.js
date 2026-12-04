const LOGO='data:image/png;base64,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';
const K='eng-a2-proto-v3';
const FB_EMAIL='engrabrar1990@gmail.com',FB_KEY='edfc4ecd-7a95-47f4-9ed2-5d834d840854';
const CONTENT_VER=__CONTENT_VER__,CONTENT_DATE='__CONTENT_DATE__',WEB_APK='__APK_NAME__';
let NATIVE=null;try{if(window.AndroidApp&&window.AndroidApp.appInfo)NATIVE=JSON.parse(window.AndroidApp.appInfo())}catch(e){}
const APP_VER=NATIVE?NATIVE.name:WEB_APK,APP_BUILD=NATIVE?NATIVE.code:'web',APP_DATE=CONTENT_DATE;
const SET_DEF={timer:30,stats:true,theme:'light',vol:'med',vib:true,goal:10,qlen:10,exp:'both',urdu:true,size:'m',lvl:'full',xpg:'auto'};
let S={bw:[],bm:[],wr:[],lw:[],td:null,snd:true,cfg:{...SET_DEF},st:{q:0,sum:0,best:0,days:[]},pro:{}};
try{const d=JSON.parse(localStorage.getItem(K));if(d)S={bm:d.bm||[],bw:d.bw||[],wr:d.wr||[],lw:d.lw||[],td:d.td||null,snd:d.snd!==false,skipApk:d.skipApk||0,inst:d.inst||0,ping:d.ping||0,cfg:Object.assign({...SET_DEF},d.cfg||{}),st:Object.assign({q:0,sum:0,best:0,days:[]},d.st||{}),pro:d.pro||{},ld:d.ld||{}};if(d)['srs','xp','sitd','stod','spk','rvd'].forEach(k=>{if(d[k])S[k]=d[k]})}catch(e){}
if(+S.cfg.timer>30)S.cfg.timer=30;
try{const d0=JSON.parse(localStorage.getItem(K));if(d0&&d0.cfg&&!('lvl' in d0.cfg)&&d0.cfg.exp==='en')S.cfg.lvl='some'}catch(e){}
const SOME=()=>S.cfg.lvl==='some',LX=(ur,en)=>SOME()?en:ur;
const urBtn=()=>SOME()?`<button class="urbtn" data-urt="1">${document.documentElement.classList.contains('showur')?'Hide Urdu':'Urdu mein samjhein'}</button>`:'';
function applyLvl(){const r=document.documentElement;r.dataset.lvl=S.cfg.lvl==='some'?'some':'full';r.classList.remove('showur')}
const QL=()=>+S.cfg.qlen||10;
const LOWT=()=>+S.cfg.timer<=10?3:5;
let AC=null,OUT=null,OUTG=null;
function ctx(){AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
  if(!OUT){const c=AC.createDynamicsCompressor();c.threshold.value=-20;c.knee.value=10;c.ratio.value=5;c.attack.value=.002;c.release.value=.25;
    const g=AC.createGain();g.gain.value=2.2;c.connect(g);g.connect(AC.destination);OUT=c;OUTG=g}
  OUTG.gain.value=2.2*({low:.45,med:1,high:1.6}[S.cfg.vol]||1)}
function tone(f,t,d,type,v,f2,lp){const o=AC.createOscillator(),g=AC.createGain(),s=AC.currentTime+t;o.type=type;o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d*.8);
  g.gain.setValueAtTime(0.0001,s);g.gain.exponentialRampToValueAtTime(v,s+0.01);g.gain.exponentialRampToValueAtTime(0.0001,s+d);
  let n=o;if(lp){const fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=lp;o.connect(fl);n=fl}
  n.connect(g);g.connect(OUT);o.start(s);o.stop(s+d+0.05)}
function bell(f,t,d,v){tone(f,t,d,'sine',v);tone(f*2,t,d*.7,'sine',v*.35);tone(f*3,t,d*.45,'sine',v*.15);tone(f*4.2,t,d*.25,'sine',v*.07)}
function sfx(k){
  if(!S.snd)return;
  try{ctx();
    if(k==='ok'){bell(880,0,.35,.5);bell(1318.5,.11,.7,.6);tone(2637,.11,.12,'triangle',.08)}
    else if(k==='bad'){tone(185,0,.2,'square',.32,160,900);tone(123,.17,.5,'square',.36,92,700);tone(62,.17,.5,'sine',.5,46);if(S.cfg.vib)try{navigator.vibrate&&navigator.vibrate(150)}catch(e){}}
    else if(k==='tick'){tone(1250,0,.035,'square',.07,0,3000)}
    else if(k==='tick2'){tone(1600,0,.06,'square',.16,0,3500);tone(800,.0,.06,'sine',.12)}
    else if(k==='pop'){tone(520,0,.14,'sine',.6,1500);tone(1560,.05,.08,'triangle',.18)}
    else if(k==='complete'||k==='win'){
      const P=(f,t,d,v)=>{tone(f,t,d,'triangle',v);tone(f*2,t,d*.5,'sine',v*.4);tone(f*4,t,d*.15,'sine',v*.12)};
      [[392,0],[523.25,.09],[659.25,.18],[783.99,.27],[659.25,.40],[783.99,.49]].forEach(([f,t])=>P(f,t,.22,.42));
      [523.25,659.25,783.99,1046.5].forEach(f=>P(f,.62,1.2,.26));tone(130.8,.62,1.2,'sine',.5);tone(65.4,.62,1,'sine',.35);
      tone(400,.55,.35,'sine',.12,3200);
      [2093,2637,3136,4186].forEach((f,i)=>tone(f,.75+i*.07,.25,'sine',.09));
      if(k==='win')[1046.5,1318.5,1568,2093].forEach((f,i)=>bell(f,1.25+i*.06,.4,.18))}
    else if(k==='meh'){bell(523.25,0,.45,.45);bell(392,.24,.8,.45)}
  }catch(e){}
}
function markDay(){const d=dayNo();if(!S.st.days.includes(d)){S.st.days.push(d);S.st.days=S.st.days.slice(-400)}}
function streak(){let d=dayNo(),n=0;if(!S.st.days.includes(d))d--;while(S.st.days.includes(d)){n++;d--}return n}
let sysDark=false;try{const mq=matchMedia('(prefers-color-scheme: dark)');sysDark=mq.matches;mq.addEventListener&&mq.addEventListener('change',e=>{sysDark=e.matches;applyTheme()})}catch(e){}
function applyTheme(){const m=S.cfg.theme||'system',vt=document.documentElement.getAttribute('data-theme');
  const dark=m==='dark'||(m==='system'&&(sysDark||vt==='dark'));document.documentElement.setAttribute('data-mode',dark?'dark':'light');
  try{window.AndroidApp&&window.AndroidApp.setDark(dark)}catch(e){}}
window.setSysDark=v=>{sysDark=!!v;applyTheme()};
function applySize(){const el=document.querySelector('.app');if(el)el.style.zoom={s:.9,m:1,l:1.15}[S.cfg.size]||1}
let updPending={apk:null,content:0},lastCheck=0;
function updShow(){
  let m=document.getElementById('updm');
  const apk=updPending.apk,cv=updPending.content;
  if(!apk&&!cv){m&&m.remove();return}
  if(!m){m=document.createElement('div');m.id='updm';m.className='modal center';document.body.appendChild(m)}
  const icon='<div class="uico"><svg viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg></div>';
  m.innerHTML=apk?`<div class="udlg" role="alertdialog" aria-modal="true" aria-labelledby="updt">${icon}
      <h2 id="updt">Update available</h2><p class="ur2 urx">Naya version aa gaya hai. Please app update karein.</p>
      <p>Bolo English <b>${esc(apk.name)}</b> is available${NATIVE&&NATIVE.name?` (you have ${esc(NATIVE.name)})`:''}. ${esc(apk.notes||'')}</p>
      <button class="pill" data-ota="apk" data-url="${esc(apk.url)}">DOWNLOAD UPDATE</button>
      <button class="lnk" data-ota="later">Later</button>
      <p class="tiny">After the download, open the file and tap <b>Update</b>. Your progress is kept.</p></div>`
    :`<div class="udlg" role="alertdialog" aria-modal="true" aria-labelledby="updt">${icon}
      <h2 id="updt">Update available</h2><p class="ur2 urx">Naya update aa gaya hai. Please update karein.</p>
      <p>New lessons, words and fixes are ready (content ${esc(cv)}). It takes one second and your progress is kept.</p>
      <button class="pill" data-ota="restart">UPDATE NOW</button>
      <button class="lnk" data-ota="later">Later</button></div>`;
}
window.otaReady=v=>{updPending.content=+v||1;updShow()};
window.apkUpdate=info=>{try{if(typeof info==='string')info=JSON.parse(info);if(!info||!info.code)return;if(NATIVE&&+info.code<=+NATIVE.code)return;updPending.apk=info;updShow()}catch(e){}};
function autoCheck(){if(!NATIVE||!window.AndroidApp.checkUpdates)return;if(Date.now()-lastCheck<5*60000)return;lastCheck=Date.now();try{window.AndroidApp.checkUpdates()}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)autoCheck()});
window.otaStatus=msg=>{const el=document.getElementById('otas');if(el)el.textContent=msg};
const GC='https://boloenglish.goatcounter.com/count';
function track(path,title){
  if(!S.cfg.stats)return;
  try{if(!/^https?:|^file:/.test(location.protocol)&&!NATIVE)return;
    const plat=NATIVE?'android':'web';
    const q='p='+encodeURIComponent('/'+plat+'/'+path)+'&t='+encodeURIComponent(title+' ('+plat+')')+'&e=true&rnd='+Math.random().toString(36).slice(2);
    const img=new Image();img.referrerPolicy='no-referrer';img.src=GC+'?'+q;
  }catch(e){}
}
function trackStart(){
  const d=dayNo();
  if(!S.inst){S.inst=d;track('install','New install');}
  if(S.ping!==d){S.ping=d;track('daily-open','Daily active');track('content-v'+CONTENT_VER,'Content version '+CONTENT_VER)}
  save();
}
function setNav(){
  const n=document.getElementById('bnav');if(!n)return;
  const hide=view==='quiz'||view==='result'||view==='pq'||view==='pres';n.hidden=hide;document.body.classList.toggle('hasnav',!hide);
  const act=view==='home'?(tab==='quiz'?'quiz':'home'):view==='tquiz'?'quiz':(view==='vocab'||view==='vcat'||view==='vlearn')?'words':(view==='group'&&curG==='tense')||(view==='lesson'&&T[cur]&&T[cur].g==='tense')?'tenses':(view==='settings'||view==='family')?'settings':'home';
  n.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.nav===act?'page':'false'));
}
function confetti(){
  try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return}catch(e){}
  const box=document.createElement('div');box.className='cf';const C=['#2f66f6','#ffb020','#12a150','#e5484d','#8b5cf6','#06b6d4'];
  for(let i=0;i<70;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'%';p.style.background=C[i%C.length];p.style.animationDelay=Math.random()*.4+'s';p.style.animationDuration=1.6+Math.random()*1.2+'s';p.style.setProperty('--x',(Math.random()*160-80)+'px');p.style.setProperty('--r',(Math.random()*720-360)+'deg');if(i%3===0)p.style.borderRadius='50%';box.appendChild(p)}
  document.body.appendChild(box);setTimeout(()=>box.remove(),3200);
}
const sndBtn=()=>{const b=$('#sp');if(!b)return;b.style.visibility='hidden';b.setAttribute('aria-label','Settings');b.innerHTML='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>'};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}syncSoon()};
const all=[];T.forEach((t,i)=>t.q.forEach((q,j)=>all.push({id:i+'-'+j,t:i,tag:t.n,s:q[0],o:q[1],a:q[2],e:q[3],en:q[4]})));
const W=[];V.forEach((c,ci)=>c.w.forEach((x,i)=>W.push({id:'w'+ci+'-'+i,c:ci,w:x[0],ro:x[1],ur:x[2],sy:x[3],op:x[4],ex:x[5]})));
const rr=a=>a[Math.floor(Math.random()*a.length)];
function vQ(w,ty){
  const tag=V[w.c].n,seen=new Set([w.ro,w.w]),pool=shuf(W.filter(x=>x.c===w.c&&x!==w)).filter(x=>{if(seen.has(x.ro)||seen.has(x.w))return false;seen.add(x.ro);seen.add(x.w);return true});
  if(ty==='o'){const ds=[...new Set(shuf(W.filter(x=>x.op&&x.op!==w.op&&x.w!==w.op)).map(x=>x.op))].slice(0,3);
    return {id:'v:'+w.id+':o',tag,s:LX(`"${w.w}" ka opposite kya hai?`,`What is the opposite of "${w.w}"?`),o:[w.op,...ds],a:0,e:`${w.w} (${w.ro}) ka opposite "${w.op}" hai.`,en:`The opposite of "${w.w}" is "${w.op}". Example: ${w.ex}`}}
  if(ty==='u')return {id:'v:'+w.id+':u',tag,s:LX(`"${w.ro}" ko English mein kya kehte hain?`,`What is "${w.ro}" in English?`),o:[w.w,...pool.slice(0,3).map(x=>x.w)],a:0,e:`"${w.ro}" ko English mein "${w.w}" kehte hain.`,en:`"${w.ro}" in English is "${w.w}". Example: ${w.ex}`};
  return {id:'v:'+w.id+':m',tag,s:LX(`"${w.w}" ka matlab kya hai?`,`What does "${w.w}" mean?`),o:[w.ro,...pool.slice(0,3).map(x=>x.ro)],a:0,e:`${w.w} ka matlab "${w.ro}" (${w.ur}) hai.`,en:`"${w.w}" means "${w.ro}" in Urdu. Example: ${w.ex}`};
}
const vGen=(ws,n)=>shuf(ws).slice(0,n).map(w=>vQ(w,rr(w.op?['m','u','o']:['m','u'])));
const byId=id=>{if(id.startsWith('v:')){const[,wid,ty]=id.split(':');const w=WM.get(wid);return w?vQ(w,ty):null}return all.find(x=>x.id===id)};
const WM=new Map(W.map(w=>[w.id,w])),maxLen=Math.max(...V.map(c=>c.w.length)),order=[];for(let i=0;i<maxLen;i++)V.forEach((c,ci)=>{const w=WM.get('w'+ci+'-'+i);if(w)order.push(w)});
const wById=id=>WM.get(id);
const dayNo=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
function pickNew(n,excl){const s=(dayNo()*10)%order.length,r=[];for(let k=0;k<order.length&&r.length<n;k++){const w=order[(s+k)%order.length];if(!S.lw.includes(w.id)&&!excl.includes(w.id))r.push(w.id)}return r}
const today=()=>{const d=dayNo();if(!S.td||S.td.day!==d){S.td={day:d,ids:pickNew(+S.cfg.goal||10,[])};save()}return S.td.ids.map(wById).filter(Boolean)};
const catW=c=>W.filter(w=>w.c===+c);
const curSet=c=>c==='today'?today().filter(w=>!S.lw.includes(w.id)):catW(c).filter(w=>!S.lw.includes(w.id)).slice(0,10);
let lCat=null;
let curCat=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const blank=(s,fill)=>esc(s).replace('___',fill?'<u>'+esc(fill)+'</u>':'<span class="bl"></span>');
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const tenses=T.map((t,i)=>i).filter(i=>T[i].g==='tense');
const GR={tense:{title:'TENSES',name:'Tenses',ids:tenses,groups:['Present','Past','Future'],unit:'Tense',lead:'Kaunsa tense seekhna hai? Har tense mein pehle samjhein, phir quiz karein.',leadEn:'Which tense do you want to learn? Read each lesson first, then take the quiz.',qlead:'Kis tense ka quiz karna hai? Ya saare tenses mila kar quiz karein.',qleadEn:'Which tense quiz do you want? Or mix all tenses.',mix:'tmix'},
  pos:{title:'PARTS OF SPEECH',name:'Parts of Speech',ids:T.map((t,i)=>i).filter(i=>T[i].g==='pos'),groups:['Naming words','Action & describing words','Joining words'],unit:'Part',lead:'English ke 8 Parts of Speech. Har lafz in mein se kisi ek group mein aata hai. Pehle samjhein, phir quiz karein.',leadEn:'The 8 parts of speech in English. Every word belongs to one of these groups. Learn first, then take the quiz.',qlead:'Kis part of speech ka quiz karna hai? Ya saare mila kar quiz karein.',qleadEn:'Which part of speech quiz do you want? Or mix them all.',mix:'pmix'}};
let curG='tense';
let tab='topic',quiz=null,view='home',cur=null;

function head(title,back,star){
  if(view!=='quiz')stopTimer();if(view!=='pq'&&typeof stopSay==='function')stopSay();document.documentElement.classList.remove('showur');
  if(title==='HOME')$('#title').innerHTML='<span class="brand"><img src="'+LOGO+'" alt="" width="34" height="34">Bolo English</span>';else $('#title').textContent=title;
  $('#back').style.visibility=back?'visible':'hidden';
  $('#star').hidden=!star;$('#sp').hidden=star;sndBtn();setNav();
}
function home(){
  view='home';quiz=null;head('HOME',false,false);
  const tabs='<div class="tabs t4" role="tablist">'+[['topic','Learn'],['quiz','Quiz'],['bm','Saved',S.bm.length+S.bw.length],['wr','Wrong',S.wr.length]].map(([k,l,n])=>
    `<button role="tab" aria-selected="${tab===k}" data-tab="${k}">${l}${n!==undefined?`<small>(${n})</small>`:''}</button>`).join('')+'</div>';
  let body;
  const others=T.map((t,i)=>i).filter(i=>!T[i].g);
  if(tab==='topic'){
    body=homeLearn(others);
  }else if(tab==='quiz'){
    body=`<p class="lead">${LX('Jo seekha hai us ka test dein. Choose a quiz:','Test what you have learned. Choose a quiz:')}</p>`+
      `<button class="pill mix" data-start="mix">MIXED QUIZ<span class="sub">${QL()} random questions from everything</span></button>`+
      `<button class="pill" data-start="vmix">Vocabulary Quiz<span class="sub">${QL()} random words from all categories</span></button>`+
      '<button class="pill" data-go="tquiz">Tenses Quiz<span class="sub">Choose one tense or mix all 12</span></button>'+
      '<button class="pill" data-go="pquiz">Parts of Speech Quiz<span class="sub">Choose one part or mix all 8</span></button>'+
      others.map(i=>`<button class="pill" data-start="${i}">${esc(T[i].n)} Quiz<span class="sub">${T[i].q.length} questions</span></button>`).join('');
  }else if(tab==='bm'){
    const ws=S.bw.map(wById).filter(Boolean),qs=S.bm.map(byId).filter(Boolean);
    body=(!ws.length&&!qs.length)?'<p class="empty">Nothing saved yet. Tap the ⭐ on any word card, or on a quiz question, to save it here.</p>':
      (ws.length?`<h2 class="grp">Saved words (${ws.length})</h2><button class="pill mix" data-start="vsw">QUIZ MY SAVED WORDS</button>`+ws.map(wCard).join(''):'')+
      (qs.length?`<h2 class="grp">Saved questions (${qs.length})</h2><button class="pill mix" data-start="bm">PRACTICE ALL (${qs.length})</button>`+
        qs.map(q=>`<div class="item"><span class="tag">${esc(q.tag)}</span><p>${blank(q.s,q.o[q.a])}</p>${q.s.includes('___')?'':`<p><u>${esc(q.o[q.a])}</u></p>`}</div>`).join(''):'');
  }else{
    const qs=S[tab].map(byId).filter(Boolean);
    body=qs.length?`<button class="pill mix" data-start="${tab}">PRACTICE ALL (${qs.length})</button>`+
      qs.map(q=>`<div class="item"><span class="tag">${esc(q.tag)}</span><p>${blank(q.s,q.o[q.a])}</p>${q.s.includes('___')?'':`<p><u>${esc(q.o[q.a])}</u></p>`}</div>`).join('')
      :`<p class="empty">${tab==='bm'?'No saved questions yet. Tap the star during a quiz to save a question here.':'No wrong answers yet. Questions you get wrong will show up here so you can practice them again.'}</p>`;
  }
  $('#view').innerHTML=tabs+'<main>'+body+'</main>';
}
const tBtn=(i,attr)=>`<button class="pill" ${attr}="${i}">${esc(T[i].n)}${SOME()?`<span class="sub tx">"${esc(T[i].L.ex[0][0])}"</span>`:`<span class="sub">${esc(T[i].u)}</span><span class="sub tx">"${esc(T[i].x)}"</span>`}</button>`;
function nudge(){if(SOME()||S.cfg.nudged)return '';const avg=S.st.q?S.st.sum/S.st.q:0;if(!(S.lw.length>=300||(S.st.q>=10&&avg>=80)))return '';
  return `<section class="card nudge"><h3>Ready for less Urdu?</h3><p>You are doing great! Try <b>Some</b> Urdu help: lessons and explanations in English, with Urdu one tap away. You can switch back any time in Settings.</p><div class="two"><button class="pill" data-lvlset="some">TRY IT</button><button class="pill mix" data-nudge="no">NO THANKS</button></div></section>`}
function groupList(g){
  g=g||'tense';curG=g;const G=GR[g];
  view='group';quiz=null;head(G.title,true,false);
  let html=`<main><p class="lead">${LX(G.lead,G.leadEn)}</p>`;
  G.groups.forEach(n=>{html+=`<h2 class="grp">${n}</h2>`+G.ids.filter(i=>T[i].grp===n).map(i=>tBtn(i,'data-lesson')).join('')});
  $('#view').innerHTML=html+'</main>';
}
function tenseList(){groupList('tense')}
function tQuiz(g){
  g=g||curG||'tense';curG=g;const G=GR[g];
  view='tquiz';quiz=null;head(G.title+' QUIZ',true,false);
  let html=`<main><p class="lead">${LX(G.qlead,G.qleadEn)}</p><button class="pill mix" data-start="${G.mix}">ALL ${G.name.toUpperCase()} MIXED<span class="sub">${QL()} random questions from all ${G.ids.length}</span></button>`;
  G.groups.forEach(n=>{html+=`<h2 class="grp">${n}</h2>`+G.ids.filter(i=>T[i].grp===n).map(i=>tBtn(i,'data-start')).join('')});
  $('#view').innerHTML=html+'</main>';
}
const learned=id=>S.lw.includes(id);
const wCard=w=>`<section class="card word"><div class="wh"><h3>${esc(w.w)}</h3><div class="whr">${S.cfg.urdu||SOME()?`<span class="ur mean" lang="ur" dir="rtl">${esc(w.ur)}</span>`:''}<button class="wstar" data-bw="${w.id}" aria-pressed="${S.bw.includes(w.id)}" aria-label="Save word"><svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg></button></div></div><p class="ro mean">${esc(w.ro)}</p>${SOME()?'<button class="mbtn" data-mean="1">Show meaning</button>':''}${w.sy?`<div class="frow"><span class="fk">Synonym</span><span class="fv">${esc(w.sy)}</span></div>`:''}${w.op?`<div class="frow"><span class="fk">Opposite</span><span class="fv">${esc(w.op)}</span></div>`:''}<p class="wex">${esc(w.ex)}${spk(w.w+'. '+w.ex)}</p><button class="lbtn" data-learn="${w.id}" aria-pressed="${learned(w.id)}">${learned(w.id)?'Learned ✓ · tap to undo':'Mark as learned'}</button></section>`;
function vocab(){
  view='vocab';quiz=null;head('VOCABULARY',true,false);
  const t=curSet('today'),n=S.lw.length;
  let h=`<main><section class="card today"><p class="kick">Today's words · ${t.length} left</p><p class="tw">${t.length?t.map(w=>esc(w.w)).join(' · '):'All done for today ✓'}</p>
    <div class="two">${t.length?'<button class="pill" data-vcat="today">LEARN</button>':`<button class="pill" data-more="1">${S.cfg.goal} MORE WORDS</button>`}<button class="pill mix" data-start="vt">QUIZ</button></div></section>
    <div class="vp"><div class="vpt"><b>${n}</b> of ${W.length} words learned</div><div class="prog"><span style="width:${n/W.length*100}%"></span></div></div>
    <label class="srch"><span class="sr">Search a word</span><input id="vs" type="search" placeholder="Search a word (English or Roman Urdu)" autocomplete="off"></label>
    <div id="vres"></div>
    <button class="pill mix" data-start="vmix">VOCABULARY QUIZ<span class="sub">${QL()} random words from all categories</span></button>
    ${n?`<button class="pill mix" data-vlearned="all">MY LEARNED WORDS (${n})<span class="sub">Review or quiz yourself</span></button>`:''}
    <h2 class="grp">Categories</h2>`;
  h+=vocabCats();
  $('#view').innerHTML=h+'</main>';
}
function vSearch(q){
  q=q.trim().toLowerCase();const box=$('#vres');if(!box)return;
  if(q.length<2){box.innerHTML='';return}
  const r=W.filter(w=>w.w.toLowerCase().includes(q)||w.ro.toLowerCase().includes(q)).slice(0,20);
  box.innerHTML=r.length?r.map(wCard).join(''):'<p class="empty">No word found.</p>';
}
function vCat(c){
  view='vcat';curCat=c;quiz=null;
  const isT=c==='today',allW=isT?today():catW(c),left=allW.filter(w=>!learned(w.id)),show=curSet(c),done=allW.length-left.length;
  head(isT?"TODAY'S WORDS":'VOCABULARY',true,false);
  let h=`<main class="lesson"><p class="kick">${isT?'New words every day':`Set of 10 · ${left.length} words left`}</p><h2 class="lt">${isT?"Today's words":esc(V[+c].n)}</h2>
    <p class="urd">${isT?LX('Har din naye words','New words every day'):SOME()?'':esc(V[+c].u)+' · '}${isT?' · ':''}<b>${done} of ${allW.length} learned</b></p><div class="prog cp"><span style="width:${done/allW.length*100}%"></span></div>
    <p class="hint">${LX('Jo word yaad ho jaye, "Mark as learned" dabayein. Woh list se hat jayega aur agla word aa jayega.','When you know a word, tap "Mark as learned". It leaves the list and a new word takes its place.')}${SOME()?' Tap "Show meaning" to see the Urdu meaning.':''}</p>`;
  if(show.length)h+=show.map(wCard).join('');
  else h+=`<section class="card done"><h3>${LX('Shabash! / Well done!','Well done!')}</h3><p>${isT?LX("Aaj ke saare words seekh liye. You learned all of today's words.","You learned all of today's words."):LX('Is category ke saare words seekh liye. You learned every word in this category.','You learned every word in this category.')}</p></section>
    ${isT?`<button class="pill" data-more="1">${S.cfg.goal} MORE WORDS</button>`:''}`;
  if(done)h+=`<button class="pill mix" data-vlearned="${c}">LEARNED WORDS (${done})<span class="sub">Review or quiz yourself</span></button>`;
  h+=show.length?`<div class="go"><button class="pill" data-start="${isT?'vt':'vc:'+c}">START QUIZ<span class="sub">On these ${show.length} words</span></button></div>`:'';
  $('#view').innerHTML=h+'</main>';
}
function vLearned(c){
  view='vlearn';lCat=c;quiz=null;
  const src=c==='all'?W:c==='today'?today():catW(c),ws=src.filter(w=>learned(w.id));
  head('LEARNED WORDS',true,false);
  let h=`<main class="lesson"><p class="kick">Review</p><h2 class="lt">${c==='all'?'All learned words':c==='today'?"Today's learned words":esc(V[+c].n)}</h2><p class="urd"><b>${ws.length} words learned</b></p>
    <p class="hint">${LX('Agar koi word bhool jayein, "tap to undo" dabayein. Woh wapas seekhne wali list mein chala jayega.','If you forget a word, tap "tap to undo". It goes back to the list of words to learn.')}</p>`;
  h+=ws.length?ws.map(wCard).join(''):'<p class="empty">No learned words yet.</p>';
  if(ws.length)h+=`<div class="go"><button class="pill" data-start="vl:${c==='today'?'all':c}">REVIEW QUIZ<span class="sub">${QL()} questions from learned words</span></button></div>`;
  $('#view').innerHTML=h+'</main>';
}
function settings(state){
  view='settings';quiz=null;head('SETTINGS',true,false);$('#sp').hidden=true;
  const sw=(k,label,sub,on)=>`<div class="srow"><div class="stx"><b>${label}</b>${sub?`<small>${sub}</small>`:''}</div><button class="sw" role="switch" aria-checked="${on}" aria-label="${label}" data-sw="${k}"><span></span></button></div>`;
  const seg=(k,label,opts)=>`<div class="sblock"><b>${label}</b><div class="seg${opts.length>5?' many':''}" role="radiogroup" aria-label="${label}">${opts.map(([v,l])=>`<button role="radio" aria-checked="${String(S.cfg[k])===String(v)}" data-seg="${k}" data-v="${v}">${l}</button>`).join('')}</div></div>`;
  const avg=S.st.q?Math.round(S.st.sum/S.st.q):0;
  let h=`<main class="settings">${acCard()}
  <h2 class="sh">Sound & feel</h2><section class="card scard">
    ${sw('snd','Sound effects','Right, wrong and complete sounds',S.snd)}
    ${seg('vol','Volume',[['low','Low'],['med','Medium'],['high','High']])}
    ${sw('vib','Vibration','Short vibration on a wrong answer',S.cfg.vib)}
  </section>
  <h2 class="sh">Learning</h2><section class="card scard">
    ${seg('goal','Daily new words',[[5,'5'],[10,'10'],[15,'15'],[20,'20']])}
    ${seg('xpg','Daily XP goal',[['auto','Auto'],[30,'30'],[50,'50'],[100,'100'],[200,'200']])}<p class="shint">${S.cfg.xpg&&S.cfg.xpg!=='auto'?'Your mission needs '+xpGoal()+' XP a day.':'Auto: '+xpGoal()+' XP a day, based on your daily new words.'} Each new word gives 5 XP, a review 3, a correct quiz answer 2.</p>
    ${seg('qlen','Quiz length',[[5,'5'],[10,'10'],[20,'20']])}
    ${seg('timer','Time per question',[[0,'Off'],[5,'5s'],[10,'10s'],[15,'15s'],[20,'20s'],[25,'25s'],[30,'30s']])}
    ${seg('lvl','Urdu help',[['full','Full'],['some','Some']])}
    <p class="segnote">${SOME()?'<b>Some:</b> lessons, hints and explanations in English. Urdu meanings and explanations are one tap away.':'<b>Full:</b> everything explained in Roman Urdu and English, with Urdu meanings. Choose <b>Some</b> when you are ready for more English.'}</p>
    ${SOME()?'':sw('urdu','Show Urdu script (اردو)','Show the Urdu spelling on word cards',S.cfg.urdu)}
  </section>
  ${remSettings()}<h2 class="sh">Display</h2><section class="card scard">
    ${seg('theme','Theme',[['system','System'],['light','Light'],['dark','Dark']])}
    ${seg('size','Text size',[['s','Small'],['m','Medium'],['l','Large']])}
  </section>
  <h2 class="sh">My progress</h2><section class="card scard"><div class="stats">
    <div><b>${S.lw.length}</b><small>Words learned</small></div>
    <div><b>${S.st.q}</b><small>Quizzes taken</small></div>
    <div><b>${avg}%</b><small>Average score</small></div>
    <div><b>${streak()}</b><small>Day streak</small></div></div>
    ${state==='ask'?`<div class="confirm"><p><b>Saari progress delete ho jayegi.</b> Learned words, bookmarks, wrong answers aur stats sab mit jayenge. This cannot be undone.</p><div class="two"><button class="pill danger" data-reset="yes">YES, RESET</button><button class="pill mix" data-reset="no">CANCEL</button></div></div>`
     :state==='done'?`<p class="okmsg">Progress reset ho gayi. / Your progress has been reset.</p>`
     :`<button class="rbtn" data-reset="ask">Reset progress</button>`}
  </section>
  <h2 class="sh">Privacy</h2><section class="card scard">
    ${sw('stats','Share anonymous usage stats','Helps the developer see how many people use the app. Only counts: new install, app opened today and content version. No name, email or personal data.',S.cfg.stats)}
  </section>
  <h2 class="sh">Feedback</h2><section class="card scard">
    <div class="srow"><div class="stx"><b>Send feedback</b><small>Apni raaye, mashwara ya koi masla likhein. Your message goes straight to the developer.</small></div></div>
    <button class="pill fbopen" data-fb="open">WRITE FEEDBACK</button>
  </section>
  <h2 class="sh">About</h2><section class="card scard about">
    <div class="arow"><span>App</span><b>Bolo English</b></div>
    <div class="arow"><span>App version</span><b>${APP_VER} (build ${APP_BUILD})</b></div>
    <div class="arow"><span>Content version</span><b>${CONTENT_VER} · ${APP_DATE}</b></div>
    ${NATIVE?`<div class="arow"><span>Updates</span><button class="ubtn" data-ota="check">Check for updates</button></div><p id="otas" class="otas"></p>`:''}
    <div class="arow"><span>Source code</span><a href="https://github.com/AbrarKhan009/bolo-english" target="_blank" rel="noopener">GitHub</a></div>
    <div class="arow"><span>Content</span><b>${W.length} words · 12 tenses · 8 parts of speech</b></div>
    <div class="arow"><span>Contact</span><a href="mailto:engr.abrar096@gmail.com">engr.abrar096@gmail.com</a></div>
    <div class="arow"><span>Developer</span><a href="https://www.linkedin.com/in/abrar-khan-35b456b0" target="_blank" rel="noopener">Muhammad Abrar Khan <svg class="li" viewBox="0 0 24 24" aria-label="LinkedIn"><rect x="2" y="2" width="20" height="20" rx="4"/><path d="M7 10v7M7 7v.01M11 17v-4a2 2 0 0 1 4 0v4M11 10v7" /></svg></a></div>
  </section>
  </main>`;
  $('#view').innerHTML=h;acStatus();
}
let fbOpen=false,fbType='Suggestion',fbDraft='',fbMail='',fbName='';
function fbClose(){fbOpen=false;const m=document.getElementById('fbm');if(m)m.remove()}
function fbShow(msg){
  fbOpen=true;let m=document.getElementById('fbm');if(!m){m=document.createElement('div');m.id='fbm';m.className='modal';document.body.appendChild(m)}
  m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="fbt">
    <div class="sh2"><h2 id="fbt">Feedback</h2><button class="ib x" data-fb="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <p class="hint">${LX('Kya pasand aaya, kya behtar ho sakta hai, ya koi ghalti mili? Hamein batayein.','What do you like, what could be better, or did you find a mistake? Tell us.')}</p>
    <div class="seg" role="radiogroup" aria-label="Feedback type">${['Suggestion','Problem / Bug','Content mistake','Other'].map(t=>`<button role="radio" aria-checked="${t===fbType}" data-fbt="${t}">${t}</button>`).join('')}</div>
    <label class="fl" for="fbx">Your message</label>
    <textarea id="fbx" maxlength="2000" rows="6" placeholder="Yahan likhein... / Write here...">${esc(fbDraft)}</textarea>
    <label class="fl" for="fbn">Your name (optional)</label>
    <input id="fbn" type="text" autocomplete="name" maxlength="80" placeholder="e.g. Ali Khan" value="${esc(fbName)}">
    <label class="fl" for="fbe">Your email (optional, for a reply)</label>
    <input id="fbe" type="email" inputmode="email" autocomplete="email" placeholder="name@example.com" value="${esc(fbMail)}">
    <div id="fbs" class="fbs">${msg||''}</div>
    <button class="pill" data-fb="send" id="fbsend">SEND FEEDBACK</button>
  </div>`;
}
function fbMailto(){
  const body=`${fbDraft}\n\n---\nName: ${fbName||'-'}\nType: ${fbType}\nReply email: ${fbMail||'-'}\nApp: Bolo English ${APP_VER} (build ${APP_BUILD}), content ${CONTENT_VER}`;
  return `mailto:${FB_EMAIL}?subject=${encodeURIComponent('Bolo English feedback: '+fbType)}&body=${encodeURIComponent(body)}`;
}
async function fbSend(){
  const x=document.getElementById('fbx'),e=document.getElementById('fbe'),st=document.getElementById('fbs'),btn=document.getElementById('fbsend');
  fbDraft=x.value.trim();fbMail=e.value.trim();fbName=(document.getElementById('fbn').value||'').trim();
  if(fbDraft.length<3){st.className='fbs err';st.textContent='Pehle apna message likhein. / Please write your message first.';x.focus();return}
  btn.disabled=true;btn.textContent='SENDING...';st.className='fbs';st.textContent='';
  let ok=false,info='';
  try{
    const data={access_key:FB_KEY,subject:'Bolo English feedback: '+fbType+(fbName?' (from '+fbName+')':''),from_name:'Bolo English App',name:fbName||'-','Feedback type':fbType,message:fbDraft,'Reply email':fbMail||'-',App:'Bolo English '+APP_VER+' (build '+APP_BUILD+'), content '+CONTENT_VER,Date:new Date().toLocaleString()};
    if(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fbMail))data.email=fbMail;
    const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),20000);
    const r=await fetch('https://api.web3forms.com/submit',{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)});
    clearTimeout(tm);const t=await r.text();let j={};try{j=JSON.parse(t)}catch(e){}
    ok=r.ok&&j.success===true;if(!ok)info=j.message||('Error '+r.status);
  }catch(err){ok=false;info=err&&err.name==='AbortError'?'Timeout':String(err&&err.message||err)}
  if(ok){fbDraft='';sfx('complete');fbShow('<span class="good">Shukriya! Aap ka feedback bhej diya gaya hai. / Thank you! Your feedback has been sent.</span>');document.getElementById('fbx').value=''}
  else{btn.disabled=false;btn.textContent='SEND FEEDBACK';st.className='fbs err';
    st.innerHTML='Feedback nahi bhej saka. / Could not send. Please try again, or send it with your email app:'+(info?'<small class="why">'+esc(info)+'</small>':'')+'<br><a class="mailbtn" href="'+fbMailto()+'">Send by email app</a>'}
}
function lesson(i){
  view='lesson';cur=i;quiz=null;const t=T[i],L=t.L;
  if(t.g)curG=t.g;const G=t.g?GR[t.g]:null;
  head(G?G.title:'LESSON',true,false);
  const pos=G?`${G.unit} ${G.ids.indexOf(i)+1} of ${G.ids.length} · ${t.grp}`:'Lesson';
  const E=SOME()&&typeof LEN!=='undefined'?LEN[i]:null,ux=x=>E?`<p class="urx">${esc(x)}</p>`:'';
  let h=`<main class="lesson"><p class="kick">${pos}</p><h2 class="lt">${esc(t.n)}</h2><p class="urd${E?' urx':''}">Urdu pehchaan: <b>${esc(t.u)}</b></p>${E?urBtn():''}`;
  h+=`<section class="card"><h3>${E?'When to use':'Kab use karte hain?'}</h3><ul>${(E?E.u:L.use).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>${E?`<ul class="urx">${L.use.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</section>`;
  if(L.f)h+=`<section class="card"><h3>${esc(L.fT||'Formula')}</h3>${L.f.map(([k,v],j)=>{const o=E&&E.f&&E.f[j];return `<div class="frow"><span class="fk">${esc(o?o[0]:k)}</span><span class="fv">${esc(o?o[1]:v)}</span></div>`}).join('')}</section>`;
  if(L.w)h+=L.w.map(([w,ur,ro,sy,op,ex])=>`<section class="card word"><div class="wh"><h3>${esc(w)}</h3><span class="ur" lang="ur" dir="rtl">${esc(ur)}</span></div><p class="ro">${esc(ro)}</p><div class="frow"><span class="fk">Synonym</span><span class="fv">${esc(sy)}</span></div><div class="frow"><span class="fk">Opposite</span><span class="fv">${esc(op)}</span></div><p class="wex">${esc(ex)}</p></section>`).join('');
  if(L.ex)h+=`<section class="card"><h3>Examples</h3>${L.ex.map(([e,u])=>`<div class="ex"><b>${esc(e)} ${spk(e)}</b><span${E?' class="urx"':''}>${esc(u)}</span></div>`).join('')}</section>`;
  if(L.note)h+=`<section class="card tip"><h3>${E?'Remember':'Yaad rakhein'}</h3><p>${esc(E&&E.n||L.note)}</p>${E&&E.n?ux(L.note):''}</section>`;
  if(L.m)h+=`<section class="card mist"><h3>${E?'Common mistake':'Aam ghalti'}</h3><p class="wr">${E?'Wrong':'Ghalat'}: ${esc(L.m[0])}</p><p class="rt">${E?'Right':'Sahi'}: ${esc(L.m[1])}</p><p>${esc(E&&E.m||L.m[2])}</p>${E&&E.m?ux(L.m[2]):''}</section>`;
  h+=`<div class="go"><button class="pill" data-start="${i}">START QUIZ<span class="sub">${t.q.length} questions</span></button></div></main>`;
  $('#view').innerHTML=h;
}
function start(k){
  const prev=quiz&&view==='result'?quiz.from:null;
  let list;
  if(k==='mix')list=shuf(shuf(all).slice(0,Math.max(2,QL()-3)).concat(vGen(W,3)));
  else if(k==='vt'){const s=curSet('today');list=vGen(s.length?s:today(),QL())}
  else if(k==='vmix')list=vGen(W,QL());
  else if(k==='vsw'){const s=S.bw.map(wById).filter(Boolean);list=vGen(s,QL())}
  else if(k.startsWith('vc:')){const c=k.slice(3),s=curSet(c);list=vGen(s.length>=4?s:catW(c),QL())}
  else if(k.startsWith('vl:')){const c=k.slice(3),s=(c==='all'?W:catW(c)).filter(w=>learned(w.id));list=vGen(s.length?s:W,QL())}
  else if(k==='tmix')list=shuf(all.filter(q=>T[q.t].g==='tense')).slice(0,QL());
  else if(k==='pmix')list=shuf(all.filter(q=>T[q.t].g==='pos')).slice(0,QL());
  else if(k==='bm'||k==='wr')list=shuf(S[k].map(byId).filter(Boolean));
  else list=all.filter(q=>q.t===+k);
  if(!list.length){home();return}
  quiz={k,list,i:0,score:0,from:prev||view};view='quiz';
  showQ();
}
let qT=null;
function stopTimer(){if(qT){clearInterval(qT);qT=null}}
function drawTimer(){const n=document.getElementById('tmrn'),bar=document.getElementById('tbar'),box=document.getElementById('tmr');if(!n||!quiz)return;
  n.textContent=quiz.left;bar.style.width=(quiz.left/(+S.cfg.timer)*100)+'%';const low=quiz.left<=LOWT();box.classList.toggle('low',low);bar.parentNode.classList.toggle('low',low)}
function runTimer(){stopTimer();if(!(+S.cfg.timer)||!quiz||quiz.done)return;
  qT=setInterval(()=>{if(!quiz||quiz.done||view!=='quiz'){stopTimer();return}
    quiz.left--;drawTimer();
    if(quiz.left<=0){stopTimer();pick(-1)}else sfx(quiz.left<=LOWT()?'tick2':'tick')},1000)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTimer();else if(view==='quiz'&&quiz&&!quiz.done)runTimer()});
function toast(t){let el=document.getElementById('toast');if(!el){el=document.createElement('div');el.id='toast';el.setAttribute('role','status');document.body.appendChild(el)}
  el.textContent=t;el.className='toast show';clearTimeout(el._t);el._t=setTimeout(()=>el.className='toast',1600)}
function showQ(){
  const q=quiz.list[quiz.i];quiz.done=false;
  head('QUIZ',true,true);
  $('#star').setAttribute('aria-pressed',S.bm.includes(q.id));
  quiz.opts=shuf(q.o.map((t,j)=>({t,ok:j===q.a})));
  $('#view').innerHTML=`<div class="prog"><span style="width:${quiz.i/quiz.list.length*100}%"></span></div><main>
    <div class="qhead"><p class="count">Question ${quiz.i+1} of ${quiz.list.length}</p>${+S.cfg.timer?`<div class="tmr" id="tmr" aria-label="Seconds left"><svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg><span id="tmrn">${S.cfg.timer}</span>s</div>`:''}</div>
    ${+S.cfg.timer?'<div class="tbarw"><span id="tbar"></span></div>':''}
    <div class="qcard"><span class="tag">${esc(q.tag)}</span><p class="qs">${blank(q.s)}</p></div>
    <div class="opts">${quiz.opts.map((o,j)=>`<button class="opt" data-o="${j}">${esc(o.t)}</button>`).join('')}</div>
    <div id="fb"></div></main>`;
  quiz.left=+S.cfg.timer||0;if(quiz.left){drawTimer();runTimer()}
}
function pick(j){
  if(quiz.done)return;quiz.done=true;stopTimer();
  const q=quiz.list[quiz.i],tout=j<0,ok=!tout&&quiz.opts[j].ok;
  document.querySelectorAll('.opt').forEach((b,x)=>{b.disabled=true;if(quiz.opts[x].ok)b.classList.add('ok');else if(x===j)b.classList.add('bad')});
  if(ok){quiz.score++;addXP(2);if(quiz.k==='wr')S.wr=S.wr.filter(x=>x!==q.id)}
  else if(!S.wr.includes(q.id))S.wr.push(q.id);
  save();sfx(ok?'ok':'bad');
  const last=quiz.i+1>=quiz.list.length;
  const mine=tout?'':quiz.opts[j].t;
  $('#fb').innerHTML=`<div class="exp ${ok?'g':'r'}"><b>${ok?LX('Sahi jawab! / Correct!','Correct!'):tout?LX('Waqt khatam! / Time\'s up!','Time\'s up!'):LX('Ghalat / Wrong','Wrong')}</b>
    ${ok?'':`<p class="ans">${tout?'':`${LX('Aap ka jawab / Your answer','Your answer')}: <s>${esc(mine)}</s><br>`}${LX('Sahi jawab / Correct answer','Correct answer')}: <strong>${esc(q.o[q.a])}</strong></p>`}
    ${SOME()&&q.en?`<div class="ln"><span class="lg">English</span><p>${esc(q.en)}</p></div><div class="ln urx"><span class="lg">Urdu</span><p>${esc(q.e)}</p></div>${urBtn()}`
      :`<div class="ln"><span class="lg">Urdu</span><p>${esc(q.e)}</p></div>${q.en?`<div class="ln"><span class="lg">English</span><p>${esc(q.en)}</p></div>`:''}`}</div>
    <button class="pill" id="next">${last?'SEE RESULT':'NEXT'}</button>`;
  $('#fb').scrollIntoView({behavior:'smooth',block:'nearest'});
}
function result(){
  view='result';
  const n=quiz.list.length,s=quiz.score,p=Math.round(s/n*100),k=quiz.k,isT=!isNaN(+k);
  S.st.q++;S.st.sum+=p;S.st.best=Math.max(S.st.best,p);if(isT){S.ld=S.ld||{};S.ld[k]=Math.max(S.ld[k]||0,p)}markDay();save();
  setTimeout(()=>{sfx(p>=80?'win':p>=50?'complete':'meh');if(p>=50)confetti()},250);
  head('RESULT',true,false);
  $('#view').innerHTML=`<div class="prog"><span style="width:100%"></span></div><main class="res">
    <div class="ring" style="--p:${p}"><b>${s}/${n}</b></div>
    <h2>${p>=80?LX('Shabash! Bohat acha.','Excellent work!'):p>=50?LX('Acha hai, thori aur practice karein.','Good, a little more practice.'):LX('Koi baat nahi, lesson dobara parhein.','No problem, read the lesson again.')}</h2>
    <p class="mut">${S.wr.length} question${S.wr.length===1?'':'s'} saved in Wrong for practice.</p>
    <button class="pill" data-start="${k}">TRY AGAIN</button>
    ${isT?`<button class="pill mix" data-lesson="${k}">READ LESSON</button>`:''}
    <button class="pill mix" id="home">BACK TO HOME</button></main>`;
}
function back(){
  if(growBack())return;
  if(['pro','pq','pres','plb','pmis'].includes(view)){proBack();return}
  if((view==='quiz'||view==='result')&&quiz&&quiz.from==='tquiz')tQuiz(curG);
  else if((view==='quiz'||view==='result')&&quiz&&quiz.from==='home'){home()}
  else if((view==='quiz'||view==='result')&&quiz&&quiz.from==='vcat')vCat(curCat);
  else if((view==='quiz'||view==='result')&&quiz&&quiz.from==='vlearn')vLearned(lCat);
  else if(view==='vlearn')(lCat==='all'?vocab():vCat(lCat));
  else if((view==='quiz'||view==='result')&&quiz&&quiz.from==='vocab')vocab();
  else if(view==='vcat')vocab();
  else if(view==='family')settings();
  else if(view==='dict'){tab='topic';home()}
  else if(view==='settings'){home()}
  else if((view==='quiz'||view==='result')&&quiz&&quiz.from==='lesson')lesson(+quiz.k);
  else if(view==='lesson'&&T[cur].g)groupList(T[cur].g);
  else if(view==='tquiz'){tab='quiz';home()}
  else if(view==='group'){tab='topic';home()}
  else home();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button,[data-bl],[data-tw]');if(!b)return;
  let nav=true;
  if(b.dataset.tab){tab=b.dataset.tab;home()}
  else if(b.dataset.go){const g=b.dataset.go;g==='tquiz'?tQuiz('tense'):g==='pquiz'?tQuiz('pos'):g==='vocab'?vocab():g==='dict'?dict(''):g==='pos'?groupList('pos'):groupList('tense')}
  else if(b.dataset.nav){const n=b.dataset.nav;if(n==='home'){tab='topic';home()}else if(n==='quiz'){tab='quiz';home()}else if(n==='words')vocab();else if(n==='tenses')groupList('tense');else if(n==='settings')settings()}
  else if(b.dataset.vcat!==undefined)vCat(b.dataset.vcat);
  else if(b.dataset.vlearned!==undefined)vLearned(b.dataset.vlearned);
  else if(b.dataset.more){S.td={day:dayNo(),ids:(S.td?S.td.ids:[]).concat(pickNew(+S.cfg.goal||10,S.td?S.td.ids:[]))};save();vCat('today')}
  else if(b.dataset.learn){const id=b.dataset.learn,has=learned(id);S.lw=has?S.lw.filter(x=>x!==id):S.lw.concat(id);srsLearn(id,!has);if(!has){markDay();addXP(5)}save();nav=false;if(!has){const fin=view==='vcat'&&(curCat==='today'?today().every(w=>learned(w.id)):catW(curCat).every(w=>learned(w.id)));if(fin){sfx('complete');confetti()}else sfx('pop')}
    if(view==='vcat'||view==='vlearn'){const card=b.closest('.word');card.classList.add('gone');setTimeout(()=>view==='vcat'?vCat(curCat):vLearned(lCat),320)}
    else document.querySelectorAll(`[data-learn="${id}"]`).forEach(x=>{x.setAttribute('aria-pressed',!has);x.textContent=!has?'Learned ✓ · tap to undo':'Mark as learned'})}
  else if(b.dataset.lesson!==undefined)lesson(+b.dataset.lesson);
  else if(b.dataset.start!==undefined)start(b.dataset.start);
  else if(b.dataset.o!==undefined){pick(+b.dataset.o);nav=false}
  else if(b.id==='next'){quiz.i++;quiz.i<quiz.list.length?showQ():result()}
  else if(b.id==='home')home();
  else if(b.id==='back')back();
  else if(b.id==='sp')settings();
  else if(b.dataset.ota){const o=b.dataset.ota,ob=document.getElementById('otab');nav=false;
    if(o==='restart'){updPending.content=0;try{window.AndroidApp.reloadApp()}catch(e){location.reload()}}
    else if(o==='later'){if(updPending.apk)updPending.apk=null;else updPending.content=0;updShow()}
    else if(o==='apk'){try{window.AndroidApp.openUrl(b.dataset.url)}catch(e){}const t=b.closest('.udlg').querySelector('.tiny');if(t)t.innerHTML='<b>Downloading…</b> When it finishes, open the file and tap <b>Update</b>.'}
    else if(o==='check'){window.otaStatus('Checking...');try{window.AndroidApp.checkUpdates()}catch(e){window.otaStatus('Update check not available.')}}}
  else if(b.dataset.acct){acctClick(b);nav=false}
  else if(b.dataset.gr){growClick(b);nav=false}
  else if(b.dataset.sq!=null){sitAns(+b.dataset.sq);nav=false}
  else if(b.dataset.stq!=null){stoAns(+b.dataset.stq);nav=false}
  else if(b.dataset.tw){twShow(b,b.dataset.tw);nav=false}
  else if(b.dataset.slv){S.cfg.slv=b.dataset.slv;save();speakHome();nav=false}
  else if(b.dataset.rem){const v=b.dataset.rem;S.cfg.rem=v;save();reminderApply();toast(v==='off'?'Reminder off':'Daily reminder at '+v+':00 ✓');settings();nav=false}
  else if(b.dataset.dq!=null){dict(b.dataset.dq);nav=false}
  else if(b.dataset.pro){proClick(b);nav=false}
  else if(b.dataset.plv){S.cfg.plv=b.dataset.plv;save();proHome();nav=false}
  else if(b.dataset.po!=null&&view==='pq'){const j=+b.dataset.po;pqAnswer(pq.opts[j].ok,{j});nav=false}
  else if(b.dataset.chip!=null){fillTap(+b.dataset.chip);nav=false}
  else if(b.dataset.bl!=null){blankTap(+b.dataset.bl);nav=false}
  else if(b.dataset.say!=null){say([{t:b.dataset.say}]);nav=false}
  else if(b.dataset.urt){const r=document.documentElement;r.classList.toggle('showur');const on=r.classList.contains('showur');document.querySelectorAll('.urbtn').forEach(x=>x.textContent=on?'Hide Urdu':'Urdu mein samjhein');nav=false}
  else if(b.dataset.mean){const c=b.closest('.word');c.classList.toggle('open');b.textContent=c.classList.contains('open')?'Hide meaning':'Show meaning';nav=false}
  else if(b.dataset.lvlset){S.cfg.lvl=b.dataset.lvlset;S.cfg.nudged=1;save();applyLvl();sfx('complete');toast('Urdu help: Some ✓ (change it in Settings)');home();nav=false}
  else if(b.dataset.nudge){S.cfg.nudged=1;save();home();nav=false}
  else if(b.dataset.fb){const f=b.dataset.fb;const x=document.getElementById('fbx');if(x){fbDraft=x.value;fbMail=document.getElementById('fbe').value;fbName=document.getElementById('fbn').value}
    if(f==='open')fbShow();else if(f==='close')fbClose();else if(f==='send')fbSend();nav=false}
  else if(b.dataset.fbt){const x=document.getElementById('fbx');fbDraft=x.value;fbMail=document.getElementById('fbe').value;fbName=document.getElementById('fbn').value;fbType=b.dataset.fbt;fbShow();nav=false}
  else if(b.dataset.sw){const k=b.dataset.sw;if(k==='snd'){S.snd=!S.snd;if(S.snd)sfx('ok')}else S.cfg[k]=!S.cfg[k];save();settings();nav=false}
  else if(b.dataset.seg){const k=b.dataset.seg,v=b.dataset.v;S.cfg[k]=(k==='goal'||k==='qlen'||k==='timer')?+v:v;if(k==='goal'&&S.td){S.td=null}save();if(k==='size')applySize();if(k==='theme')applyTheme();if(k==='lvl')applyLvl();if(k==='vol')sfx('ok');settings();nav=false}
  else if(b.dataset.bw){const id=b.dataset.bw,has=S.bw.includes(id);S.bw=has?S.bw.filter(x=>x!==id):S.bw.concat(id);save();nav=false;
    document.querySelectorAll(`[data-bw="${id}"]`).forEach(x=>x.setAttribute('aria-pressed',!has));toast(has?'Removed from Saved':'Word saved ⭐');if(view==='home'&&tab==='bm')home()}
  else if(b.dataset.reset){const r=b.dataset.reset;if(r==='yes'){S.bw=[];S.bm=[];S.wr=[];S.lw=[];S.td=null;S.st={q:0,sum:0,best:0,days:[]};save();settings('done')}else settings(r==='ask'?'ask':'');nav=false}
  else if(b.id==='star'&&quiz){
    const id=quiz.list[quiz.i].id,has=S.bm.includes(id);
    S.bm=has?S.bm.filter(x=>x!==id):S.bm.concat(id);save();
    b.setAttribute('aria-pressed',!has);nav=false;toast(has?'Removed from Saved':'Question saved ⭐');
  }else nav=false;
  if(nav)scrollTo(0,0);
});
document.addEventListener('input',e=>{if(e.target.id==='vs')vSearch(e.target.value);else if(e.target.id==='ds'){dictQ=e.target.value;dictRun()}});
window.appBack=()=>{if(document.getElementById('updm')){updPending.apk=null;updPending.content=0;updShow();return true}if(fbOpen){fbClose();return true}if(acOpen){acClose();return true}if(view==='home'){if(tab!=='topic'){tab='topic';home();return true}return false}back();scrollTo(0,0);return true};
applySize();applyTheme();applyLvl();srsInit();setTimeout(reminderApply,2000);
home();
setTimeout(trackStart,1500);
acctInit();
setTimeout(autoCheck,2500);
