/* Privacy and account tools (content v19+):
   - leaderboard only with the learner's yes, with a nickname, and hiding deletes the entry
   - "Download my data" and "Delete account"
   - feedback saved in Firebase (one message a minute, 5 a day; the database rules enforce the same)
   - the developer's feedback list */
const PRIVACY_URL='https://abrarkhan009.github.io/bolo-english/privacy/';
const DOCN=p=>'projects/'+FBC.proj+'/databases/(default)/documents/'+p;

/* ---------- one bottom sheet for these tools ---------- */
let shOpen=false;
function sheet(title,body){shOpen=true;let m=document.getElementById('shm');
  if(!m){m=document.createElement('div');m.id='shm';m.className='modal';document.body.appendChild(m)}
  m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sht"><div class="sh2"><h2 id="sht">${title}</h2><button class="ib x" data-acct="shclose" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>${body}</div>`;return m}
function sheetClose(){shOpen=false;const m=document.getElementById('shm');if(m)m.remove()}

/* ---------- leaderboard: ask first, nickname, hide ---------- */
const firstName=n=>String(n||'').trim().split(/\s+/)[0]||'';
const lbOn=()=>S.cfg.lbOn===true;
const lbNameNow=()=>(String(S.cfg.lbName||'').trim()||firstName(AU&&AU.name)||'Learner').slice(0,40);
function lbSettingRows(){if(!AU)return '';
  return `<div class="srow"><div class="stx"><b>Show me on the leaderboard</b><small>${lbOn()?'Other learners see <b>'+esc(lbNameNow())+'</b> and your weekly challenge score.':'Hidden. Other learners don’t see you.'}</small></div><button class="sw" role="switch" aria-checked="${lbOn()}" aria-label="Show me on the leaderboard" data-acct="lbtoggle"><span></span></button></div>
    ${lbOn()?'<button class="lnk lbn" data-acct="lbname">Change my leaderboard name</button>':''}`}
function lbAsk(){if(!AU)return;
  sheet('Join the leaderboard?',`<p class="hint">Other signed-in learners will see this name and your weekly challenge score. You can hide yourself any time in Settings → Account.</p>
    <label class="fl" for="lbnm">Name on the leaderboard</label><input id="lbnm" type="text" maxlength="40" autocomplete="nickname" value="${esc(lbNameNow())}">
    <p class="tiny">Tip: a nickname is fine. You don’t have to use your real name.</p>
    <button class="pill" data-acct="lbyes">SHOW ME</button><button class="pill mix" data-acct="lbno">NOT NOW</button>`)}
function lbNameAsk(){sheet('Leaderboard name',`<label class="fl" for="lbnm">Name other learners see</label><input id="lbnm" type="text" maxlength="40" value="${esc(lbNameNow())}"><button class="pill" data-acct="lbyes">SAVE</button>`)}
async function lbJoin(){const v=((document.getElementById('lbnm')||{}).value||'').trim().slice(0,40);
  if(v.length<2){toast('Please write a name with at least 2 letters.');return}
  S.cfg.lbOn=true;S.cfg.lbName=v;save();sheetClose();
  const p=proS(),wk=weekId();if(p.wk&&p.wk.id===wk){p.lbw=null;await lbSave(p.wk.score,0)}
  toast('You are on the leaderboard ✓');if(view==='plb')proLb();else if(view==='settings')settings()}
async function lbHide(){S.cfg.lbOn=false;save();const p=proS();p.lbw=null;
  if(AU){try{await jfetch(FSB()+'weekly/'+weekId()+'/scores/'+AU.uid,{method:'DELETE',headers:Object.assign(hdr(false),{Authorization:'Bearer '+await token()})});toast('You are hidden from the leaderboard')}
    catch(e){toast('Hidden. Your entry will be removed when you are online.');S.cfg.lbDel=1;save()}}
  if(view==='settings')settings()}

/* ---------- Download my data ---------- */
let EXP='';
async function exportData(){toast('Collecting your data…');
  const mine=JSON.parse(JSON.stringify(S));
  const out={app:'Bolo English',exported:new Date().toISOString(),
    about:'All data Bolo English keeps about you. "onThisPhone" is stored only on this phone. "online" is stored in Google Firebase (only with an account).',onThisPhone:mine};
  if(AU){out.account={id:AU.uid,email:AU.email||'',name:AU.name||''};
    try{const c=await fsGet(AU.uid);if(c&&typeof c.data==='string')try{c.data=JSON.parse(c.data)}catch(e){}
      if(c)delete c._ut;out.online={progress:c}}
    catch(e){out.online={error:'Could not load the online data. Try again when you are online.'}}}
  EXP=JSON.stringify(out,null,1);
  const share=!!(window.AndroidApp&&window.AndroidApp.shareText),kb=Math.max(1,Math.round(EXP.length/1024));
  sheet('Your data',`<p class="hint">Everything the app keeps about you, as a JSON file (${kb} KB). ${share?'Share it to keep a copy, for example in Google Drive or an email to yourself.':'Save the file or copy the text.'}</p>
    ${share?'<button class="pill" data-acct="expshare">SHARE / SAVE</button>':NATIVE?'':'<button class="pill" data-acct="expfile">DOWNLOAD FILE</button>'}
    <button class="pill mix" data-acct="expcopy">COPY</button>
    <textarea class="exptx" readonly aria-label="Your data">${esc(EXP.length>20000?EXP.slice(0,20000)+'\n…':EXP)}</textarea>`)}
function expCopy(){let ok=false;try{const t=document.createElement('textarea');t.value=EXP;t.setAttribute('readonly','');t.style.cssText='position:fixed;top:0;left:0;opacity:0';document.body.appendChild(t);t.select();ok=document.execCommand('copy');t.remove()}catch(e){}
  if(ok)return toast('Copied ✓');if(navigator.clipboard)navigator.clipboard.writeText(EXP).then(()=>toast('Copied ✓'),()=>toast('Could not copy'));else toast('Could not copy')}
function expFile(){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([EXP],{type:'application/json'}));a.download='bolo-english-my-data.json';document.body.appendChild(a);a.click();a.remove()}catch(e){toast('Could not save. Use Copy instead.')}}

/* ---------- Delete account ---------- */
let DEL_AFTER='';
function delAsk(){if(!AU)return;
  sheet('Delete your account?',`<p class="hint">This deletes your account <b>${esc(isUser(AU.email)?shownId(AU.email):AU.email||AU.name)}</b>, your progress saved online and your leaderboard entries. <b>This can’t be undone.</b></p>
    <p class="hint">The progress on this phone stays. You can remove it with Settings → Reset progress.</p><div id="delerr" class="fbs"></div>
    <button class="pill mix" data-acct="shclose">CANCEL</button><button class="pill danger" data-acct="delgo" id="delgo">DELETE MY ACCOUNT</button>`)}
async function delGo(){if(!AU)return;const btn=document.getElementById('delgo'),er=document.getElementById('delerr');
  const fail=h=>{if(er){er.className='fbs err';er.innerHTML=h}if(btn){btn.disabled=false;btn.textContent='DELETE MY ACCOUNT'}};
  if(btn){btn.disabled=true;btn.textContent='DELETING…'}
  try{const t=await token(true);
    // Firebase deletes an account only shortly after signing in
    if(Date.now()/1000-(+jwt(t).auth_time||0)>4*60)return fail('For your safety, please sign in again first. Then you can delete the account.<br><button class="ubtn" data-acct="delreauth">Sign in again</button>');
    clearTimeout(syncT);syncT=null;for(let i=0;syncing&&i<100;i++)await new Promise(r=>setTimeout(r,200));
    const uid=AU.uid,h=Object.assign(hdr(false),{Authorization:'Bearer '+t}),del=async u=>{try{await jfetch(u,{method:'DELETE',headers:h})}catch(e){if(e.status!==404)throw e}};
    for(let w=0;w<12;w++)await del(FSB()+'weekly/'+weekId(Date.now()-w*7*864e5)+'/scores/'+uid);   // the last 12 weeks
    await del(FSB()+'users/'+uid);
    await idt('delete',{idToken:t})}
  catch(e){return fail(esc(errMsg(e)))}
  AU=null;auSave();ownerSet('');baseSet(null);famData=null;S.cfg.lbOn=undefined;save();sheetClose();toast('Your account was deleted');if(view==='settings')settings()}
async function delReauth(){if(!AU)return;DEL_AFTER=AU.uid;sheetClose();await acSignOut(true);toast('Please sign in again');acMode='in';acShow()}

/* ---------- Feedback, saved in Firebase ----------
   Learners without an account send it with a hidden anonymous account, made once on this phone.
   Each message is saved together with the sender's counter (fbmeta/{uid}), so the rules can allow at most
   one message a minute and 5 in 24 hours. Only the developer can read the messages. */
const FBT='bolo-fb-sent',FBA='bolo-fb-anon';
const fbTimes=()=>{try{const a=JSON.parse(localStorage.getItem(FBT)||'[]');return Array.isArray(a)?a.filter(t=>typeof t==='number'&&Date.now()-t<864e5):[]}catch(e){return []}};
function fbLimit(){const t=fbTimes();if(t.some(x=>Date.now()-x<60000))return 'Please wait a minute before sending again.';
  return t.length>=5?'You have sent 5 messages today. Please try again tomorrow, or use your email app.':''}
async function fbAuth(){if(AU)return{uid:AU.uid,idToken:await token()};
  let a=null;try{a=JSON.parse(localStorage.getItem(FBA)||'null')}catch(e){}
  if(a&&a.uid&&a.idToken&&Date.now()<(a.exp||0))return a;
  let j=null;
  if(a&&a.uid&&a.rt){try{const k=await jfetch('https://securetoken.googleapis.com/v1/token?key='+FBC.key,{method:'POST',headers:Object.assign(hdr(false),{'Content-Type':'application/x-www-form-urlencoded'}),body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(a.rt)});
    j={localId:k.user_id,idToken:k.id_token,refreshToken:k.refresh_token,expiresIn:k.expires_in}}catch(e){}}
  if(!j){try{j=await idt('signUp',{returnSecureToken:true})}catch(e){throw new Error(/ADMIN_ONLY|OPERATION_NOT_ALLOWED/.test(e.message)?'Feedback isn’t switched on yet.':errMsg(e))}}
  a={uid:j.localId,idToken:j.idToken,rt:j.refreshToken,exp:Date.now()+((+j.expiresIn||3600)-60)*1000};
  try{localStorage.setItem(FBA,JSON.stringify(a))}catch(e){}return a}
/* Saves the message with the next step of this account's counter; returns '' or why it was not sent. */
async function fbSave(type,msg,name,mail){
  const {uid,idToken}=await fbAuth(),H=Object.assign(hdr(),{Authorization:'Bearer '+idToken});
  let m=null;try{m=await jfetch(FSB()+'fbmeta/'+uid,{headers:H})}catch(e){if(e.status!==404)throw e}
  const F=(m&&m.fields)||null,num=k=>F&&F[k]?+(F[k].integerValue||0):0,time=k=>F&&F[k]?Date.parse(F[k].timestampValue||0)||0:0;
  const n=num('n'),w=num('w')||1;
  if(F&&Date.now()-time('last')<60000)return 'Please wait a minute before sending again.';
  const fresh=!!F&&n>=5;
  if(fresh&&Date.now()-time('start')<864e5)return 'You have sent 5 messages in 24 hours. Please try again tomorrow, or use your email app.';
  const T=(...f)=>f.map(x=>({fieldPath:x,setToServerValue:'REQUEST_TIME'})),meta=DOCN('fbmeta/'+uid);
  const mw=!F?{update:{name:meta,fields:{n:fsv(1),w:fsv(1)}},updateTransforms:T('start','last')}
    :fresh?{update:{name:meta,fields:{n:fsv(1),w:fsv(w+1)}},updateMask:{fieldPaths:['n','w']},updateTransforms:T('start','last')}
    :{update:{name:meta,fields:{n:fsv(n+1)}},updateMask:{fieldPaths:['n']},updateTransforms:T('last')};
  const id=!F?uid+'_1_1':fresh?uid+'_'+(w+1)+'_1':uid+'_'+w+'_'+(n+1);
  const f={type:fsv(type.slice(0,30)),message:fsv(msg.slice(0,3000)),app:fsv(('Bolo English '+APP_VER+' (build '+APP_BUILD+'), content '+CONTENT_VER).slice(0,80))};
  if(name)f.name=fsv(name.slice(0,80));if(mail)f.email=fsv(mail.slice(0,120));
  try{await jfetch('https://firestore.googleapis.com/v1/'+DOCN('').slice(0,-1)+':commit',{method:'POST',headers:H,
    body:JSON.stringify({writes:[mw,{update:{name:DOCN('feedback/'+id),fields:f},updateTransforms:T('at'),currentDocument:{exists:false}}]})})}
  catch(e){if(e.status===403)return 'Please wait a minute between messages (at most 5 in 24 hours).';throw e}
  try{localStorage.setItem(FBT,JSON.stringify([...fbTimes(),Date.now()]))}catch(e){}
  return ''}

/* ---------- the developer's feedback list ---------- */
async function fbList(){view='fblist';quiz=null;head('FEEDBACK',true,false);const v=$('#view');
  v.innerHTML='<main class="fam"><p class="empty">Loading…</p></main>';let rows=[];
  try{let pt='';do{const j=await jfetch(FSB()+'feedback?pageSize=300'+(pt?'&pageToken='+encodeURIComponent(pt):''),{headers:Object.assign(hdr(false),{Authorization:'Bearer '+await token()})});
      (j.documents||[]).forEach(d=>{const o=undoc(d);rows.push({type:cT(o.type,30),message:cT(o.message,3000),name:cT(o.name,80),email:cT(o.email,120),app:cT(o.app,80),at:cT(o.at,40)})});pt=j.nextPageToken||''}while(pt)}
  catch(e){if(view!=='fblist')return;v.innerHTML=`<main class="fam"><p class="empty">Could not load. ${esc(e.status===403?'Your account is not allowed to see this.':errMsg(e))}</p></main>`;return}
  if(view!=='fblist')return;rows.sort((a,b)=>Date.parse(b.at||0)-Date.parse(a.at||0));
  v.innerHTML=`<main class="fam"><p class="lead">${rows.length} message${rows.length===1?'':'s'}</p>${rows.map(r=>`<section class="card fu"><p class="la"><b>${esc(r.type||'Feedback')}</b> · ${r.at?esc(ago(r.at)):'-'}</p><p class="fbm">${esc(r.message).replace(/\n/g,'<br>')}</p><p class="tiny">${esc([r.name,r.email,r.app].filter(Boolean).join(' · '))}</p></section>`).join('')||'<p class="empty">No feedback yet.</p>'}</main>`}

function acct2Click(a,b){
  if(a==='shclose')sheetClose();
  else if(a==='lbtoggle'){if(lbOn())lbHide();else lbAsk()}
  else if(a==='lbask')lbAsk();
  else if(a==='lbname')lbNameAsk();
  else if(a==='lbyes')lbJoin();
  else if(a==='lbno'){S.cfg.lbOn=false;save();sheetClose();if(view==='plb')proLb()}
  else if(a==='export')exportData();
  else if(a==='expcopy')expCopy();
  else if(a==='expfile')expFile();
  else if(a==='expshare'){let ok=false;try{ok=window.AndroidApp.shareText('Bolo English – my data',EXP)}catch(e){}if(!ok)toast('Could not share. Use Copy instead.')}
  else if(a==='delask')delAsk();
  else if(a==='delgo')delGo();
  else if(a==='delreauth')delReauth();
  else if(a==='fblist'){fbList();scrollTo(0,0)}}
