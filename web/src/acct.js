/* Accounts and online progress (Firebase Auth + Firestore over REST, no SDK).
   Sign in with email, username or Google. Progress syncs to users/{uid}.
   Admin emails can open "Learner progress" to see everyone who signed in. */
const FBC={key:'AIzaSyA8_Rju9zWBtwl4Z-XHGVQA4YrHfzOiFg8',proj:'bolo-english-2d94e'};
/* The developer's accounts by Firebase user ID (an ID can't be faked or taken over by email).
   Until the two IDs are filled in, the old check by verified email is used. */
const ADMIN_UIDS=[];
const ADMINS=['engrabrar1990@gmail.com','engr.abrar096@gmail.com'];
/* Username accounts get an address under the app's own Firebase site, which can't receive mail.
   The old domain (boloenglish.app) is not owned by the app, so old accounts are moved when they sign in. */
const AK='bolo-auth',UDOM='@users.bolo-english-2d94e.web.app',OLD_UDOM='@users.boloenglish.app';
/* App 2.8+: the refresh token is kept only encrypted with a key from the Android key store (AndroidApp.seal).
   If that fails, it is kept as before, so signing in always works. */
const AB=()=>{try{return window.AndroidApp&&window.AndroidApp.seal?window.AndroidApp:null}catch(e){return null}};
let AU=null,rtBox=null;try{AU=JSON.parse(localStorage.getItem(AK))||null}catch(e){}
if(AU&&AU.rtBox&&!AU.refresh){try{const b=AB(),t=b&&b.unseal(AU.rtBox);if(t){AU.refresh=t;rtBox=[t,AU.rtBox]}}catch(e){}delete AU.rtBox}
let acOpen=false,acMode='in',acF={name:'',id:'',pw:''},acBusy=false,syncT=null,syncing=false,famData=null;
const auSave=()=>{try{if(!AU){localStorage.removeItem(AK);return}const o=Object.assign({},AU),b=AB();
  if(o.refresh&&b){if(!rtBox||rtBox[0]!==o.refresh){let x=null;try{x=b.seal(o.refresh)}catch(e){}rtBox=x?[o.refresh,x]:null}
    if(rtBox){o.rtBox=rtBox[1];delete o.refresh}}
  localStorage.setItem(AK,JSON.stringify(o))}catch(e){}};
const isUser=e=>{e=String(e||'').toLowerCase();return e.endsWith(UDOM)||e.endsWith(OLD_UDOM)};
const shownId=e=>isUser(e)?String(e).split('@')[0]:String(e||'');
const hasGoogle=()=>{try{return !!(window.AndroidApp&&window.AndroidApp.googleSignIn)}catch(e){return false}};
const isAdmin=()=>!!(AU&&(ADMIN_UIDS.length?ADMIN_UIDS.includes(AU.uid):AU.verified&&ADMINS.includes(String(AU.email||'').toLowerCase())));

function hdr(json){const h={};if(json!==false)h['Content-Type']='application/json';
  if(typeof NATIVE!=='undefined'&&NATIVE){h['X-Android-Package']='com.abrar.englishpractice';h['X-Android-Cert']='1BFC803A2FEE725906F9EECD7E1A6F6B6746FBF6'}return h}
async function jfetch(url,opt){const ctl=new AbortController(),tm=setTimeout(()=>ctl.abort(),20000);
  try{const r=await fetch(url,Object.assign({signal:ctl.signal},opt));const j=await r.json().catch(()=>({}));
    if(!r.ok){const e=new Error((j.error&&(j.error.message||j.error.status))||('HTTP '+r.status));e.status=r.status;e.code=(j.error&&j.error.status)||'';throw e}return j}
  catch(e){if(e.name==='AbortError'||e instanceof TypeError){const n=new Error('NETWORK');n.status=0;throw n}throw e}
  finally{clearTimeout(tm)}}
const idt=(m,body)=>jfetch('https://identitytoolkit.googleapis.com/v1/accounts:'+m+'?key='+FBC.key,{method:'POST',headers:hdr(),body:JSON.stringify(body)});
function jwt(t){try{const p=t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');return JSON.parse(decodeURIComponent(escape(atob(p))))}catch(e){return {}}}
function setTok(idToken,refresh,exp){const c=jwt(idToken);AU.idToken=idToken;AU.refresh=refresh;AU.exp=Date.now()+((+exp||3600)-120)*1000;
  AU.verified=!!c.email_verified;if(c.email)AU.email=c.email;if(!AU.name&&c.name)AU.name=c.name;auSave()}
async function token(force){if(!AU)throw new Error('SIGNED_OUT');if(!force&&Date.now()<AU.exp)return AU.idToken;
  let j;try{j=await jfetch('https://securetoken.googleapis.com/v1/token?key='+FBC.key,{method:'POST',headers:Object.assign(hdr(false),{'Content-Type':'application/x-www-form-urlencoded'}),body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(AU.refresh)})}
  catch(e){if(/TOKEN_EXPIRED|USER_DISABLED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN/.test(e.message))acSignOut(true);throw e}
  setTok(j.id_token,j.refresh_token,j.expires_in);return AU.idToken}

const FSB=()=>'https://firestore.googleapis.com/v1/projects/'+FBC.proj+'/databases/(default)/documents/';
function fsv(v){if(v===null||v===undefined)return{nullValue:null};if(typeof v==='boolean')return{booleanValue:v};
  if(typeof v==='number')return Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v};if(v instanceof Date)return{timestampValue:v.toISOString()};return{stringValue:String(v)}}
function unv(o){if(!o)return null;for(const k of ['stringValue','booleanValue','doubleValue','timestampValue'])if(k in o)return o[k];if('integerValue' in o)return +o.integerValue;return null}
const undoc=d=>{const o={id:(d.name||'').split('/').pop()};for(const k in d.fields||{})o[k]=unv(d.fields[k]);if(d.updateTime)o._ut=String(d.updateTime);return o};
/* Never trust values from the cloud: numbers become numbers, ids must look like ids, text is cut short (and is always shown through esc()). */
const CID=/^[A-Za-z0-9_.:-]{1,60}$/,LVL=/^[A-C][12]$/;
const cN=(v,max)=>{v=Math.floor(+v);return isFinite(v)?Math.max(0,Math.min(v,max==null?1e9:max)):0};
const cT=(v,max)=>typeof v==='string'?v.slice(0,max||60):'';
const cIds=(a,max)=>Array.isArray(a)?Array.from(new Set(a.filter(x=>typeof x==='string'&&CID.test(x)))).slice(0,max||20000):[];
const cMap=(o,max)=>{const r={};if(o&&typeof o==='object'&&!Array.isArray(o))for(const k in o)if(CID.test(k))r[k]=cN(o[k],max||1e13);return r};
const isObj=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
function cleanDoc(u){u=u||{};const last=cT(u.last||u.at,40);
  return{id:CID.test(u.id||'')?u.id:'',name:cT(u.name,40),email:cT(u.email,100),words:cN(u.words),quizzes:cN(u.quizzes),avg:cN(u.avg,100),best:cN(u.best,100),
    streak:cN(u.streak),days:cN(u.days),level:LVL.test(u.level||'')?u.level:'',xp:cN(u.xp),saved:cN(u.saved),wrong:cN(u.wrong),
    score:cN(u.score,3000),correct:cN(u.correct,15),last:isNaN(Date.parse(last))?'':last,at:isNaN(Date.parse(last))?'':last,app:cT(u.app,40)}}
function cleanCloud(d){if(!isObj(d))return null;const o={lw:cIds(d.lw),bw:cIds(d.bw),bm:cIds(d.bm),wr:cIds(d.wr),rst:cN(d.rst,1e13)};
  if(isObj(d.st)){const q=cN(d.st.q);o.st={q,sum:cN(d.st.sum,q*100),best:cN(d.st.best,100),days:Array.isArray(d.st.days)?d.st.days.map(x=>cN(x,1e7)).filter(x=>x>0).slice(-400):[]}}
  if(isObj(d.srs)){o.srs={};for(const k in d.srs){const v=d.srs[k];if(CID.test(k)&&Array.isArray(v))o.srs[k]=[cN(v[0],20),cN(v[1],1e7)]}}
  if(isObj(d.xp))o.xp={t:cN(d.xp.t),d:cMap(d.xp.d,1e6)};
  ['ld','sitd','stod'].forEach(n=>{if(isObj(d[n]))o[n]=cMap(d[n],1e6)});
  if(isObj(d.spk))o.spk={n:cN(d.spk.n),best:cN(d.spk.best,100)};
  if(isObj(d.mc)){o.mc={};for(const k in d.mc){const v=d.mc[k];if(/^[qpstkrg]:[A-Za-z0-9_.:-]{1,60}$/.test(k)&&Array.isArray(v))o.mc[k]=[cN(v[0],999),cN(v[1],1e13)]}}
  ['tkd','ltb','wrd'].forEach(n=>{if(isObj(d[n]))o[n]=cMap(d[n],1e6)});
  o.dw=Array.isArray(d.dw)?d.dw.filter(x=>typeof x==='string'&&/^[a-z][a-z' -]{0,40}$/.test(x)).slice(0,2000):[];
  o.fz=Array.isArray(d.fz)?d.fz.map(x=>cN(x,1e7)).filter(x=>x>0).slice(-60):[];o.fzn=cN(d.fzn,2);o.bds=cIds(d.bds,200);o.mfx=cN(d.mfx);o.wnSeen=cN(d.wnSeen,1e6);
  if(isObj(d.pro)){const p=d.pro,q={lvl:LVL.test(p.lvl||'')?p.lvl:'',tests:cN(p.tests),best:cN(p.best,100000)};
    if(isObj(p.wk)&&/^\d{4}-W\d{2}$/.test(p.wk.id||''))q.wk={id:p.wk.id,score:cN(p.wk.score,3000)};
    if(isObj(p.seen))q.seen=cMap(p.seen);if(Array.isArray(p.wr))q.wr=cIds(p.wr,300);o.pro=q}
  return o}
async function fsGet(uid){try{return undoc(await jfetch(FSB()+'users/'+uid,{headers:Object.assign(hdr(false),{Authorization:'Bearer '+await token()})}))}
  catch(e){if(e.status===404)return null;throw e}}
async function fsPut(uid,obj,ut){const f={};for(const k in obj)f[k]=fsv(obj[k]);
  /* Only write if the online copy is still the one we just read; otherwise read, merge and try again. */
  const pre=ut?'?currentDocument.updateTime='+encodeURIComponent(ut):'?currentDocument.exists=false';
  await jfetch(FSB()+'users/'+uid+pre,{method:'PATCH',headers:Object.assign(hdr(),{Authorization:'Bearer '+await token()}),body:JSON.stringify({fields:f})})}
async function fsList(){const out=[];let pt='';
  do{const j=await jfetch(FSB()+'users?pageSize=300'+(pt?'&pageToken='+encodeURIComponent(pt):''),{headers:Object.assign(hdr(false),{Authorization:'Bearer '+await token()})});
    (j.documents||[]).forEach(d=>out.push(cleanDoc(undoc(d))));pt=j.nextPageToken||''}while(pt);return out}

function snap(){return{name:AU.name||'',email:AU.email||'',words:S.lw.length,quizzes:S.st.q,avg:S.st.q?Math.round(S.st.sum/S.st.q):0,best:S.st.best,
  streak:streak(),days:S.st.days.length,level:(S.pro&&S.pro.lvl)||'',xp:(S.xp||{}).t||0,saved:S.bw.length+S.bm.length,wrong:S.wr.length,last:new Date(),app:APP_VER+' / content '+CONTENT_VER,
  data:JSON.stringify({rst:+S.rst||0,mc:S.mc||{},fz:S.fz||[],fzn:S.fzn||0,bds:S.bds||[],mfx:S.mfx||0,wnSeen:+S.wnSeen||0,lw:S.lw,bw:S.bw,bm:S.bm,wr:S.wr,st:S.st,pro:S.pro||{},ld:S.ld||{},srs:S.srs||{},xp:S.xp||{},sitd:S.sitd||{},stod:S.stod||{},tkd:S.tkd||{},ltb:S.ltb||{},wrd:S.wrd||{},dw:S.dw||[],spk:S.spk||{}})}}
function syncSoon(ms){if(!AU)return;clearTimeout(syncT);syncT=setTimeout(syncNow,ms==null?4000:ms)}
/* Which account the progress on this phone belongs to, and the lists as they were after the last good sync
   (so a word removed on one phone is not brought back by the other). */
const OWK='bolo-owner',BASEK='bolo-base';
const ownerGet=()=>{try{return localStorage.getItem(OWK)||''}catch(e){return ''}};
const ownerSet=u=>{try{u?localStorage.setItem(OWK,u):localStorage.removeItem(OWK)}catch(e){}};
const baseGet=()=>{try{return JSON.parse(localStorage.getItem(BASEK))||null}catch(e){return null}};
const baseSet=b=>{try{b?localStorage.setItem(BASEK,JSON.stringify(b)):localStorage.removeItem(BASEK)}catch(e){}};
const listsNow=()=>({lw:S.lw.slice(),bw:S.bw.slice(),bm:S.bm.slice(),wr:S.wr.slice(),pw:((S.pro||{}).wr||[]).slice(),dw:(S.dw||[]).slice()});
function wipeProgress(){S={bw:[],bm:[],wr:[],lw:[],td:null,snd:S.snd,skipApk:S.skipApk||0,inst:S.inst||0,ping:S.ping||0,cfg:Object.assign({},S.cfg,{lbOn:undefined,lbName:''}),st:{q:0,sum:0,best:0,days:[]},pro:{},ld:{}};
  try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
const isConflict=e=>!!e&&[400,404,409,412].includes(e.status)&&/FAILED_PRECONDITION|ALREADY_EXISTS|ABORTED|NOT_FOUND/.test(String(e.code||'')+' '+String(e.message||''));
async function syncNow(){syncT=null;if(!AU||syncing)return false;syncing=true;acStatus();let ok=false;const uid=AU.uid;
  try{for(let i=0;i<3&&!ok;i++){
      const c=await fsGet(uid);            // an error here stops the sync: never save before the online copy was read
      if(!AU||AU.uid!==uid)break;
      if(c)mergeCloud(c,baseGet());
      try{await fsPut(uid,snap(),c?c._ut:null);ok=true}catch(e){if(!isConflict(e))throw e}}
    if(ok&&AU&&AU.uid===uid){baseSet(listsNow());AU.synced=Date.now();auSave()}}
  catch(e){}finally{syncing=false}acStatus();return ok}
/* Three-way merge of a list: keep what either side added, drop what either side removed since the last sync. */
function merge3(loc,rem,base){const out=[],seen=new Set(),B=base?new Set(base):null,L=new Set(loc),R=new Set(rem);
  for(const x of [...loc,...rem]){if(seen.has(x))continue;seen.add(x);if(B&&B.has(x)&&(!L.has(x)||!R.has(x)))continue;out.push(x)}return out}
function mergeCloud(c,base){if(!c||!c.data)return;let d;try{d=cleanCloud(JSON.parse(c.data))}catch(e){return}if(!d)return;
  const lr=+S.rst||0,rr=d.rst||0;
  if(rr>lr){S.bw=[];S.bm=[];S.wr=[];S.lw=[];S.td=null;S.st={q:0,sum:0,best:0,days:[]};S.rst=rr;base=null}  // reset on another phone
  if(!(lr>rr)){                                                                                              // after a reset here, this phone wins
    S.lw=merge3(S.lw,d.lw,base&&base.lw);S.bw=merge3(S.bw,d.bw,base&&base.bw);S.bm=merge3(S.bm,d.bm,base&&base.bm);S.wr=merge3(S.wr,d.wr,base&&base.wr);
    if(d.st){const days=Array.from(new Set([...(S.st.days||[]),...d.st.days])).sort((a,b)=>a-b).slice(-400);if(d.st.q>S.st.q)S.st=Object.assign({q:0,sum:0,best:0},d.st);S.st.days=days}}
  if(d.srs){S.srs=S.srs||{};for(const k in d.srs)if(!S.srs[k]||d.srs[k][0]>S.srs[k][0])S.srs[k]=d.srs[k]}
  if(d.xp&&d.xp.t>((S.xp||{}).t||0))S.xp=d.xp;
  if(d.dw.length)S.dw=merge3(S.dw||[],d.dw,base&&base.dw);
  ['sitd','stod','tkd','ltb','wrd'].forEach(n=>{if(d[n]){S[n]=S[n]||{};for(const k in d[n])S[n][k]=Math.max(S[n][k]||0,d[n][k])}});
  if(d.spk&&(!S.spk||d.spk.n>S.spk.n))S.spk=d.spk;
  if(d.mc){S.mc=S.mc||{};for(const k in d.mc){const a=S.mc[k];if(!a||d.mc[k][1]>a[1])S.mc[k]=d.mc[k]}}   // the newer count wins
  if(d.fz.length)S.fz=Array.from(new Set([...(S.fz||[]),...d.fz])).sort((a,b)=>a-b).slice(-60);
  S.fzn=Math.max(S.fzn||0,d.fzn);if(d.bds.length)S.bds=Array.from(new Set([...(S.bds||[]),...d.bds]));S.mfx=Math.max(S.mfx||0,d.mfx);S.wnSeen=Math.max(+S.wnSeen||0,d.wnSeen);
  if(d.ld){S.ld=S.ld||{};for(const k in d.ld)S.ld[k]=Math.max(S.ld[k]||0,d.ld[k])}
  if(d.pro){const p=S.pro||(S.pro={});if((d.pro.tests||0)>(p.tests||0)){p.lvl=d.pro.lvl;p.tests=d.pro.tests}p.best=Math.max(p.best||0,d.pro.best||0);if(d.pro.wk&&(!p.wk||d.pro.wk.id>p.wk.id))p.wk=d.pro.wk;if(d.pro.seen){p.seen=p.seen||{};for(const k in d.pro.seen)p.seen[k]=Math.max(p.seen[k]||0,d.pro.seen[k])}if(d.pro.wr&&!(lr>rr))p.wr=merge3(p.wr||[],d.pro.wr,base&&base.pw).slice(0,300)}
  if(!AU.name&&c.name)AU.name=cT(c.name,40);try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}auSave()}
async function afterLogin(j,name){const uid=j.localId,own=ownerGet();
  if(own&&own!==uid)wipeProgress();          // this phone held another account's progress: start empty, load only this account's
  if(own!==uid)baseSet(null);                // guest progress (no owner) is joined into the first account
  ownerSet(uid);
  AU={uid,email:j.email||'',name:name||j.displayName||''};setTok(j.idToken,j.refreshToken,j.expiresIn);
  const ok=await syncNow();if(!ok)setTimeout(()=>toast('Signed in. Your online progress will load when the internet works.'),1200);
  if(DEL_AFTER&&DEL_AFTER===uid){DEL_AFTER='';setTimeout(delAsk,600)}
  track('android/signed-in','Signed in')}

const ERR={EMAIL_EXISTS:'This email or username already has an account. Please sign in instead.',
  EMAIL_NOT_FOUND:'Wrong email/username or password.',INVALID_PASSWORD:'Wrong email/username or password.',INVALID_LOGIN_CREDENTIALS:'Wrong email/username or password.',
  INVALID_EMAIL:'Please enter a valid email or username.',MISSING_PASSWORD:'Please enter your password.',
  TOO_MANY_ATTEMPTS_TRY_LATER:'Too many tries. Please wait a few minutes and try again.',USER_DISABLED:'This account has been disabled.',
  NETWORK:'No internet connection. Please check your internet and try again.',OPERATION_NOT_ALLOWED:'This sign-in method is not turned on yet.'};
const errMsg=e=>{const m=String(e&&e.message||e);for(const k in ERR)if(m.indexOf(k)===0)return ERR[k];if(/WEAK_PASSWORD/.test(m))return 'Password must be at least 6 characters.';return 'Something went wrong. Please try again. ('+m+')'};
function idToEmail(v){v=v.trim();if(v.includes('@'))return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)?v.toLowerCase():null;
  return /^[a-z0-9._-]{3,24}$/i.test(v)?v.toLowerCase()+UDOM:null}

function acStatus(){const el=document.getElementById('acs');if(!el||!AU)return;
  el.textContent=syncing?'Saving…':AU.synced?'Progress saved online · '+ago(AU.synced):'Not saved online yet'}
function ago(t){const s=Math.round((Date.now()-(typeof t==='string'?Date.parse(t):t))/1000);if(isNaN(s))return '-';
  if(s<60)return 'just now';if(s<3600)return Math.round(s/60)+' min ago';if(s<86400)return Math.round(s/3600)+' h ago';const d=Math.round(s/86400);return d===1?'yesterday':d+' days ago'}
function acCard(){
  if(!AU)return `<h2 class="sh">Account</h2><section class="card scard acc">
    <div class="srow"><div class="stx"><b>Save your progress online</b><small>Sign in to back up your progress and continue on any phone. Your name and learning progress (words learned, quizzes, scores, last active day) will be visible to the app developer. <a href="${PRIVACY_URL}" target="_blank" rel="noopener">Privacy</a></small></div></div>
    ${hasGoogle()?`<button class="gbtn" data-acct="google"><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z"/><path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.7l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>Continue with Google</button>`:''}
    <button class="pill" data-acct="open:in">SIGN IN</button>
    <button class="pill mix" data-acct="open:up">CREATE ACCOUNT</button></section>`;
  const nm=AU.name||shownId(AU.email),ini=(nm.trim()[0]||'?').toUpperCase();
  return `<h2 class="sh">Account</h2><section class="card scard acc">
    <div class="who"><span class="av">${esc(ini)}</span><div><b>${esc(nm)}</b><small>${esc(isUser(AU.email)?'Username: '+shownId(AU.email):AU.email)}</small></div></div>
    <p id="acs" class="acs"></p>
    <p class="tiny">Your progress is shared with the developer (Abrar).</p>
    ${ADMINS.includes(String(AU.email).toLowerCase())&&!AU.verified?`<div class="confirm"><p><b>Verify your email</b> to open Learner progress. Open the link we emailed you, then tap “I have verified”.</p><div class="two"><button class="ubtn" data-acct="verify">Send link again</button><button class="ubtn" data-acct="recheck">I have verified</button></div></div>`:''}
    ${isAdmin()?`<button class="pill" data-acct="family">LEARNER PROGRESS<span class="sub">See how everyone is doing</span></button>`:''}
    ${lbSettingRows()}
    <button class="ubtn wide" data-acct="out">Sign out</button>
    <div class="two acx"><button class="ubtn" data-acct="export">Download my data</button><button class="ubtn warn" data-acct="delask">Delete account</button></div>
    <p class="tiny"><a href="${PRIVACY_URL}" target="_blank" rel="noopener">Privacy: which data the app keeps and why</a></p></section>`}

function acShow(msg,cls){acOpen=true;let m=document.getElementById('acm');if(!m){m=document.createElement('div');m.id='acm';m.className='modal';document.body.appendChild(m)}
  const up=acMode==='up',rs=acMode==='reset';
  m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="act">
    <div class="sh2"><h2 id="act">${up?'Create account':rs?'Reset password':'Sign in'}</h2><button class="ib x" data-acct="close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <p class="hint">${rs?'Enter your email. We will send you a link to set a new password.':up?'Use your email, or just pick a username if you don’t have one. Your progress will be saved online.':'Sign in with your email or username.'}</p>
    ${up?`<label class="fl" for="acn">Your name</label><input id="acn" type="text" autocomplete="name" maxlength="60" placeholder="e.g. Ali Khan" value="${esc(acF.name)}">`:''}
    <label class="fl" for="aci">${rs?'Email':'Email or username'}</label>
    <input id="aci" type="${rs?'email':'text'}" autocapitalize="none" autocomplete="username" spellcheck="false" maxlength="100" placeholder="${rs?'name@example.com':'name@example.com or ali.khan'}" value="${esc(acF.id)}">
    ${rs?'':`<label class="fl" for="acp">Password</label><input id="acp" type="password" autocomplete="${up?'new-password':'current-password'}" maxlength="100" placeholder="${up?'At least 6 characters':''}" value="${esc(acF.pw)}">`}
    ${up?'<p class="tiny">Username: 3–24 letters, numbers, dots or dashes. With a username, a forgotten password can only be reset by the developer.</p>':''}
    <div id="acst" class="fbs ${cls||''}">${msg||''}</div>
    <button class="pill" data-acct="submit" id="acgo"${acBusy?' disabled':''}>${acBusy?'PLEASE WAIT…':up?'CREATE ACCOUNT':rs?'SEND RESET LINK':'SIGN IN'}</button>
    <p class="acsw">${up?'Already have an account? <button class="lnk" data-acct="mode:in">Sign in</button>':rs?'<button class="lnk" data-acct="mode:in">Back to sign in</button>':'<button class="lnk" data-acct="mode:reset">Forgot password?</button> · No account? <button class="lnk" data-acct="mode:up">Create one</button>'}</p>
  </div>`}
function acClose(){acOpen=false;const m=document.getElementById('acm');if(m)m.remove()}
function acRead(){const g=id=>{const e=document.getElementById(id);return e?e.value:null};const n=g('acn'),i=g('aci'),p=g('acp');if(n!==null)acF.name=n;if(i!==null)acF.id=i;if(p!==null)acF.pw=p}
async function acSubmit(){acRead();const up=acMode==='up',rs=acMode==='reset',email=idToEmail(acF.id);
  if(up&&acF.name.trim().length<2)return acShow('Please write your name.','err');
  if(!email)return acShow(rs?'Please enter a valid email.':'Please enter a valid email, or a username of 3–24 letters/numbers.','err');
  if(rs&&isUser(email))return acShow('Usernames have no email, so the developer has to reset this password. Please send feedback from Settings.','err');
  if(!rs&&acF.pw.length<6)return acShow('Password must be at least 6 characters.','err');
  acBusy=true;acShow();
  try{
    if(rs){await idt('sendOobCode',{requestType:'PASSWORD_RESET',email});acBusy=false;acMode='in';acShow('<span class="good">Reset link sent. Check your email (also the spam folder).</span>');return}
    let j;try{j=await idt(up?'signUp':'signInWithPassword',{email,password:acF.pw,returnSecureToken:true})}
    catch(e){if(up||!email.endsWith(UDOM))throw e;   // a username account from before content v19?
      const old=email.slice(0,-UDOM.length)+OLD_UDOM;try{j=await idt('signInWithPassword',{email:old,password:acF.pw,returnSecureToken:true})}catch(e2){throw e}
      try{j=Object.assign(j,await idt('update',{idToken:j.idToken,email,returnSecureToken:true}))}catch(e3){}}   // move it to the new address
    if(up){const nm=acF.name.trim();try{j=Object.assign(j,await idt('update',{idToken:j.idToken,displayName:nm,returnSecureToken:true}))}catch(e){}
      if(!isUser(email))idt('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:j.idToken}).catch(()=>{});await afterLogin(j,nm)}
    else await afterLogin(j);
    acBusy=false;acF={name:'',id:'',pw:''};acClose();sfx('complete');toast(up?'Account created ✓':'Signed in ✓');if(view==='settings')settings()}
  catch(e){acBusy=false;acShow(errMsg(e),'err')}}
async function acSignOut(silent){clearTimeout(syncT);syncT=null;
  if(!silent&&AU){toast('Saving…');await syncNow()}       // save the last changes before signing out
  AU=null;auSave();famData=null;if(!silent)toast('Signed out');if(view==='settings')settings();else if(view==='family')settings()}
window.onGoogleToken=async tok=>{try{toast('Signing in…');
    const j=await idt('signInWithIdp',{postBody:'id_token='+encodeURIComponent(tok)+'&providerId=google.com',requestUri:'http://localhost',returnIdpCredential:true,returnSecureToken:true});
    await afterLogin(j,j.displayName||j.fullName);sfx('complete');toast('Signed in ✓');if(view==='settings')settings()}
  catch(e){toast(errMsg(e))}};
window.onGoogleError=m=>{if(m&&m!=='cancel')toast('Google sign-in failed: '+m)};

async function family(refresh){view='family';quiz=null;head('LEARNER PROGRESS',true,false);
  const v=$('#view');if(!famData||refresh){v.innerHTML='<main class="fam"><p class="empty">Loading…</p></main>';
    try{famData=await fsList()}catch(e){if(view!=='family')return;v.innerHTML=`<main class="fam"><p class="empty">Could not load. ${esc(e.status===403?'Your account is not allowed to see this.':errMsg(e))}</p><button class="pill mix" data-acct="famre">TRY AGAIN</button></main>`;return}}
  if(view!=='family')return;
  const us=famData.slice().sort((a,b)=>Date.parse(b.last||0)-Date.parse(a.last||0)),day=86400000;
  const act=us.filter(u=>Date.now()-Date.parse(u.last||0)<day).length;
  let h=`<main class="fam"><div class="stats"><div><b>${us.length}</b><small>Accounts</small></div><div><b>${act}</b><small>Active in last 24 h</small></div></div>
    <div class="two"><button class="ubtn" data-acct="famre">Refresh</button><button class="ubtn" data-acct="fblist">Feedback</button></div>`;
  h+=us.length?us.map(u=>{const gap=Date.now()-Date.parse(u.last||0),cls=gap<2*day?'on':gap<5*day?'mid':'off';
    return `<section class="card fu"><div class="who"><span class="av">${esc(((u.name||shownId(u.email)).trim()[0]||'?').toUpperCase())}</span><div><b>${esc(u.name||shownId(u.email)||'No name')}</b><small>${esc(isUser(u.email)?'Username: '+shownId(u.email):u.email||'')}</small></div></div>
      <div class="fg"><span><b>${u.words||0}</b> words</span><span><b>${u.quizzes||0}</b> quizzes</span><span><b>${u.avg||0}%</b> avg score</span><span><b>${u.streak||0}</b> day streak</span>${u.level?`<span>Level <b>${esc(u.level)}</b></span>`:''}${u.xp?`<span><b>${u.xp}</b> XP</span>`:''}</div>
      <p class="la ${cls}">Last active: ${u.last?esc(ago(u.last)):'-'} · ${u.days||0} days learned in total</p></section>`}).join(''):'<p class="empty">Nobody has signed in yet.</p>';
  v.innerHTML=h+'<p class="note">Only people who signed in are listed.</p></main>'}

function acctClick(b){const a=b.dataset.acct;
  if(a.indexOf('open:')===0){acMode=a.slice(5);acShow()}
  else if(a.indexOf('mode:')===0){acRead();acMode=a.slice(5);acShow()}
  else if(a==='close')acClose();
  else if(a==='submit'){if(!acBusy)acSubmit()}
  else if(a==='google'){try{window.AndroidApp.googleSignIn()}catch(e){toast('Please update the app to use Google sign-in.')}}
  else if(a==='out')acSignOut();
  else if(a==='sync'){toast('Saving…');syncNow().then(ok=>toast(ok?'Progress saved online ✓':'Could not save. Check your internet.'))}
  else if(a==='verify'){token().then(t=>idt('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:t})).then(()=>toast('Link sent. Check your email.'),e=>toast(errMsg(e)))}
  else if(a==='recheck'){token(true).then(()=>{toast(AU.verified?'Email verified ✓':'Not verified yet. Open the link in the email first.');settings()},e=>toast(errMsg(e)))}
  else if(a==='family'){family();scrollTo(0,0)}
  else if(a==='famre')family(true)
  else acct2Click(a,b)}
function acctInit(){
  document.addEventListener('visibilitychange',()=>{if(!AU)return;
    if(document.hidden){if(syncT){clearTimeout(syncT);syncT=null;syncNow()}}
    else if(!AU.synced||Date.now()-AU.synced>2*60000)syncSoon(1500)});   // read and merge when the app comes back
  if(AU&&!ownerGet())ownerSet(AU.uid);       // phones signed in before this update
  if(AU)syncSoon(3000)}
