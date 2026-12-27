/* New look (content v18): a short Home with six picture tiles, the bottom menu Home · Practice · Saved · Me · Settings,
   hub pages for grammar, speaking, reading & listening and games, the "What's new" card, and labels in sentence case. */
let lastHub=null;

/* ---------- own drawings for the six Home tiles (colours come from CSS variables) ---------- */
const ART={
  words:`<svg viewBox="0 0 64 64" aria-hidden="true"><rect class="a-bg" x="4" y="4" width="56" height="56" rx="18"/><path class="a-1" d="M14 17c6-3 12-3 18 1v31c-6-4-12-4-18-1z"/><path class="a-2" d="M50 17c-6-3-12-3-18 1v31c6-4 12-4 18-1z"/><path class="a-ln" d="M19 25h8M19 31h8M37 25h8M37 31h6"/><circle class="a-3" cx="46" cy="44" r="7"/><path class="a-w" d="M43 44l2 2 4-4"/></svg>`,
  grammar:`<svg viewBox="0 0 64 64" aria-hidden="true"><rect class="a-bg" x="4" y="4" width="56" height="56" rx="18"/><circle class="a-1" cx="26" cy="30" r="14"/><path class="a-w" d="M26 21v9l6 4"/><rect class="a-2" x="38" y="34" width="16" height="16" rx="4"/><path class="a-w" d="M42 42h8M46 38v8"/><rect class="a-3" x="12" y="46" width="20" height="6" rx="3"/></svg>`,
  speak:`<svg viewBox="0 0 64 64" aria-hidden="true"><rect class="a-bg" x="4" y="4" width="56" height="56" rx="18"/><path class="a-1" d="M12 18h28a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H24l-8 7v-7h-4a4 4 0 0 1-4-4V22a4 4 0 0 1 4-4z"/><path class="a-w" d="M16 27h20M16 33h12"/><rect class="a-2" x="44" y="26" width="10" height="18" rx="5"/><path class="a-ln" d="M41 40a8 8 0 0 0 16 0M49 48v5"/></svg>`,
  read:`<svg viewBox="0 0 64 64" aria-hidden="true"><rect class="a-bg" x="4" y="4" width="56" height="56" rx="18"/><path class="a-1" d="M10 22c7-4 14-4 20 0v26c-6-4-13-4-20 0z"/><path class="a-2" d="M50 22c-7-4-14-4-20 0v26c6-4 13-4 20 0z"/><path class="a-ln" d="M18 14a14 14 0 0 1 28 0"/><rect class="a-3" x="12" y="11" width="8" height="11" rx="3"/><rect class="a-3" x="44" y="11" width="8" height="11" rx="3"/></svg>`,
  games:`<svg viewBox="0 0 64 64" aria-hidden="true"><rect class="a-bg" x="4" y="4" width="56" height="56" rx="18"/><path class="a-1" d="M18 22h28a10 10 0 0 1 10 10v4a8 8 0 0 1-14 5l-3-3H25l-3 3a8 8 0 0 1-14-5v-4a10 10 0 0 1 10-10z"/><path class="a-w" d="M20 30v8M16 34h8"/><circle class="a-2" cx="42" cy="31" r="3"/><circle class="a-3" cx="48" cy="37" r="3"/></svg>`,
  pro:`<svg viewBox="0 0 64 64" aria-hidden="true"><rect class="a-bg" x="4" y="4" width="56" height="56" rx="18"/><path class="a-1" d="M40 12c6 6 8 14 5 22l-9 9-11-11 9-9c2-6 3-9 6-11z"/><circle class="a-w" cx="38" cy="24" r="3.5"/><path class="a-2" d="M25 32l-8 1-5 7 8-1zM36 43l-1 8-7 5 1-8z"/><path class="a-3" d="M22 42c-4 1-7 4-8 10 6-1 9-4 10-8z"/></svg>`};

/* ---------- labels in sentence case ----------
   Older screens write buttons and titles in CAPITALS, which are harder to read. Any all-capital label on screen is
   shown in sentence case; names (English, Urdu, Roman, Pro, XP, levels) keep their capitals. */
function scText(t){if(/[a-z]/.test(t)||!/[A-Z]{2}/.test(t))return t;
  let s=t.toLowerCase().replace(/^(\s*)(\S)/,(m,a,b)=>a+b.toUpperCase());
  return s.replace(/\benglish\b/g,'English').replace(/\burdu\b/g,'Urdu').replace(/\broman\b/g,'Roman').replace(/\bEnglish pro\b/g,'English Pro')
    .replace(/\bxp\b/g,'XP').replace(/\b([abc][12])\b/g,m=>m.toUpperCase()).replace(/\bi\b/g,'I').replace(/\bok\b/g,'OK').replace(/\bwhatsapp\b/g,'WhatsApp')}
function scFix(root){(root.querySelectorAll?root:document).querySelectorAll('button,#title,.sh2 h2,a.mailbtn').forEach(el=>{
  for(const n of el.childNodes)if(n.nodeType===3&&n.data.trim())n.data=scText(n.data)})}
try{new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType===1)scFix(n.parentNode||n);else if(n.nodeType===3&&n.parentNode)scFix(n.parentNode.parentNode||n.parentNode)}}).observe(document.body,{childList:true,subtree:true})}catch(e){}

/* ---------- What's new ---------- */
const WN=[{v:18,date:'December 2026',items:[
  ['🗣️','Talk with Zara','14 real conversations: answer by speaking, typing or tapping. The doctor, the bank, a job interview, a hotel …','speak'],
  ['👂','Listening trainer','Numbers, prices, phone numbers, times, dates and spelling: someone says it, you write it.','read'],
  ['📖','More stories','14 stories from A2 to C1. Tap a verb to see its tense and why, quiz the words of the story, then act it out.','read'],
  ['🎮','Games','Word rain (a or an, in/on/at), picture pairs and a word puzzle every day.','games'],
  ['💡','Tricks, writing and English at work','Typical mistakes of Urdu speakers, writing real messages with a check, and English for the hotel, call centre and office.','grammar'],
  ['🎯','One list of mistakes','All your mistakes in one place, the most frequent first.','home'],
  ['🔥','Streak, badges and levels','A streak calendar, a streak freeze, 21 badges and your level on the new Me page.','me'],
  ['🏠','New home and menu','Six big tiles for everything, and a new menu: Home, Practice, Saved, Me and Settings.','home'],
  ['🛡️','Your progress is safer','Two phones on one account no longer overwrite each other, and a weak internet connection can’t delete your online progress.',''],
  ['🔒','Privacy','Choose a nickname for the leaderboard or hide yourself. Download your data or delete your account in Settings → Account.','settings'],
  ['💬','Feedback','Feedback now goes straight to the developer, also without internet problems from an outside service.','settings']]}];
const wnLatest=()=>WN.reduce((m,x)=>Math.max(m,x.v),0);
function wnCard(){if((+S.wnSeen||0)>=wnLatest())return '';const n=WN.filter(x=>x.v>(+S.wnSeen||0)).reduce((a,x)=>a+x.items.length,0);
  return `<section class="card wn"><span class="wnico" aria-hidden="true">✨</span><div><b>What’s new</b><small>${n} new thing${n===1?'':'s'} in this update</small></div><button class="ubtn" data-hub="wn">See</button><button class="ib x" data-hub="wnx" aria-label="Hide"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></section>`}
function wnShow(){const seen=+S.wnSeen||0;S.wnSeen=wnLatest();save();
  const list=WN.filter(x=>x.v>seen).concat(seen?[]:[]);const show=list.length?list:WN.slice(0,1);
  sheet('What’s new',show.map(x=>`<p class="kick">${esc(x.date)}</p>`+x.items.map(([i,t,d,go])=>`<div class="wni"><span aria-hidden="true">${i}</span><div><b>${esc(t)}</b><p>${esc(d)}</p>${go?`<button class="lnk" data-hub="go:${go}">Show me</button>`:''}</div></div>`).join('')).join('')+
    '<button class="pill" data-acct="shclose">Got it</button>');
  if(view==='home')home()}

/* ---------- Home ---------- */
function tile(k,title,sub){return `<button class="tile" data-hub="${k}">${ART[k]}<b>${title}</b><small>${sub}</small></button>`}
function homeTiles(){const n=S.lw.length,tg=GR.tense.ids,tm=tg.filter(ldone).length,sd=Object.keys(S.stod||{}).length;
  return `<div class="tiles">${tile('words','Words',`${n} of ${W.length} learned`)}${tile('grammar','Grammar & tenses',`${tm} of ${tg.length} tenses passed`)}
    ${tile('speak','Speak',hasMic()?'Speak and get feedback':'Situations and phrases')}${tile('read','Read & listen',`${sd} of ${STO.length} stories read`)}
    ${tile('games','Games','Learn while you play')}${tile('pro','English Pro',S.pro&&S.pro.lvl?'Your level: '+esc(S.pro.lvl):'Find your level')}</div>`}
function homeBody(){const due=srsDue().length,mis=mistakesCount();
  let h=wnCard()+`<button class="dsearch" data-go="dict"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span>Dictionary: search any word…</span></button>`;
  h+=missionCard()+nudge()+homeTiles();
  h+=`<h2 class="hsec">Keep going</h2>`;
  h+=hCard('data-gr="review"','🔁','Smart review',due?`<b>${due} word${due===1?'':'s'} due</b> · ${srsMastered()} mastered`:`Nothing due · ${srsMastered()} mastered`,'',null,null,due?'due':'');
  h+=hCard('data-nav="mistakes"','🎯','My mistakes',mis?`<b>${mis} to practise</b> · most frequent first`:'No mistakes saved','',null,null,mis?'due':'');
  return h+(typeof homeTop==='function'?homeTop():'')}

/* ---------- hubs ---------- */
function hubPage(k){lastHub=k;view='hub';quiz=null;const T2={grammar:'Grammar & tenses',speak:'Speak',read:'Read & listen',games:'Games'};head(T2[k]||'',true,false);
  let h='<main class="hub">';
  if(k==='grammar'){const tg=GR.tense.ids,pg=GR.pos.ids,tm=tg.filter(ldone).length,pm=pg.filter(ldone).length,others=T.map((t,i)=>i).filter(i=>!T[i].g);
    h+=hCard('data-go="tenses"','⏳','Tenses',`12 tenses · ${tm} passed`,esc(LX('ta hai · raha hai · chuka hai','I go · I am going · I have gone')),tm,tg.length);
    h+=hCard('data-go="pos"','🧱','Parts of speech',`8 parts · ${pm} passed`,'noun · verb · adjective…',pm,pg.length);
    h+=others.map(i=>{const b=(S.ld||{})[i];return hCard(`data-lesson="${i}"`,lIcon(T[i].n),esc(T[i].n),b!=null?`Best quiz score: ${b}%`:'Lesson + quiz',SOME()?'':esc(T[i].u),b!=null&&b>=60?1:0,1)}).join('');
    h+=(typeof hubGrammarExtra==='function'?hubGrammarExtra():'')+'<p class="note hnote">A topic counts as passed when you score 60% or more in its quiz.</p>'}
  else if(k==='speak'){
    h+=(typeof hubSpeakExtra==='function'?hubSpeakExtra():'');
    h+=hCard('data-gr="speak"','🎤','Read aloud',hasMic()?'Read a sentence and see how clear it was':'Needs app version 2.7','',null,null);
    h+=hCard('data-gr="sits"','💬','Real-life English',`${SIT.length} situations · ${Object.keys(S.sitd||{}).length} done`,'Interview · doctor · bank · airport…',Object.keys(S.sitd||{}).length,SIT.length)}
  else if(k==='read'){
    h+=hCard('data-gr="stos"','📖','Reading stories',`${STO.length} stories · ${Object.keys(S.stod||{}).length} read`,'Tap any word to see its meaning',Object.keys(S.stod||{}).length,STO.length);
    h+=(typeof hubReadExtra==='function'?hubReadExtra():'');
    h+=hCard('data-pro="home"','🎧','Listening and dictation','In English Pro: short conversations and sentences to write','',null,null)}
  else if(k==='games'){h+=typeof hubGames==='function'?hubGames():'<p class="empty">Games are coming soon.</p>'}
  $('#view').innerHTML=h+'</main>'}
function openHub(k){if(k==='words'){lastHub='words';vocab()}else if(k==='pro'){lastHub='pro';proHome()}else hubPage(k)}
function upHub(){const k=lastHub;if(k&&k!=='words'&&k!=='pro')hubPage(k);else{lastHub=null;home()}}

/* ---------- Practice: one main button, the rest as rows ---------- */
function practice(){view='practice';quiz=null;lastHub=null;head('Practice',false,false);const others=T.map((t,i)=>i).filter(i=>!T[i].g),due=srsDue().length,mis=mistakesCount();
  let h=`<main class="hub"><p class="lead">${LX('Jo seekha hai us ka test dein.','Test what you have learned.')}</p>
    <button class="pill" data-start="mix">Mixed quiz<span class="sub">${QL()} questions from everything</span></button>`;
  h+=hCard('data-gr="review"','🔁','Smart review',due?`<b>${due} due</b> today`:'Nothing due today','',null,null,due?'due':'');
  h+=hCard('data-nav="mistakes"','🎯','My mistakes',mis?`${mis} to practise`:'No mistakes saved','',null,null);
  h+=hCard('data-start="vmix"','📚','Vocabulary quiz',`${QL()} random words from all categories`,'',null,null);
  h+=hCard('data-go="tquiz"','⏳','Tenses quiz','One tense or all 12 mixed','',null,null);
  h+=hCard('data-go="pquiz"','🧱','Parts of speech quiz','One part or all 8 mixed','',null,null);
  h+=others.map(i=>hCard(`data-start="${i}"`,lIcon(T[i].n),esc(T[i].n)+' quiz',`${T[i].q.length} questions`,'',null,null)).join('');
  h+=hCard('data-pro="home"','🚀','English Pro','Level test, weekly challenge, listening','',null,null);
  h+=(typeof practiceExtra==='function'?practiceExtra():'');
  $('#view').innerHTML=h+'</main>'}

/* ---------- Saved ---------- */
function savedPage(){view='saved';quiz=null;lastHub=null;head('Saved',false,false);
  const ws=S.bw.map(wById).filter(Boolean),qs=S.bm.map(byId).filter(Boolean),dw=S.dw||[];
  let h='<main>'+(dw.length?`<h2 class="grp">From the dictionary (${dw.length})</h2><section class="card">${dw.map(w=>`<button class="chipx" data-dq="${esc(w)}">${esc(w)}</button>`).join(' ')}</section>`:'')+((!ws.length&&!qs.length&&!dw.length)?'<p class="empty">Nothing saved yet. Tap the ⭐ on any word card or quiz question to keep it here.</p><button class="pill" data-hub="words">Find words</button>':
      (ws.length?`<h2 class="grp">Saved words (${ws.length})</h2><button class="pill" data-start="vsw">Quiz my saved words</button>`+ws.map(wCard).join(''):'')+
      (qs.length?`<h2 class="grp">Saved questions (${qs.length})</h2><button class="pill mix" data-start="bm">Practise all (${qs.length})</button>`+
        qs.map(q=>`<div class="item"><span class="tag">${esc(q.tag)}</span><p>${blank(q.s,q.o[q.a])}</p>${q.s.includes('___')?'':`<p><u>${esc(q.o[q.a])}</u></p>`}</div>`).join(''):''));
  $('#view').innerHTML=h+'</main>'}

/* ---------- Me: progress (moved here from Settings) ---------- */
function mePage(){view='me';quiz=null;lastHub=null;head('Me',false,false);const avg=S.st.q?Math.round(S.st.sum/S.st.q):0,tg=GR.tense.ids,pg=GR.pos.ids;
  const nm=(typeof AU!=='undefined'&&AU&&AU.name)||'';
  let h=`<main class="me"><section class="card mehd"><span class="av">${esc((nm.trim()[0]||'🙂').toUpperCase())}</span><div><b>${nm?esc(nm):'Your progress'}</b><small>${typeof AU!=='undefined'&&AU?'Saved online':'Saved on this phone · <button class="lnk" data-nav="settings">Sign in to save online</button>'}</small></div></section>`;
  h+=(typeof meTop==='function'?meTop():'');
  h+=`<section class="card"><div class="stats">
    <div><b>${S.lw.length}</b><small>Words learned</small></div><div><b>${streak()}</b><small>Day streak</small></div>
    <div><b>${(S.xp||{}).t||0}</b><small>XP in total</small></div><div><b>${S.st.days.length}</b><small>Days learned</small></div>
    <div><b>${S.st.q}</b><small>Quizzes taken</small></div><div><b>${avg}%</b><small>Average score</small></div></div></section>`;
  const row=(l,m,n)=>`<div class="mrow"><span>${l}</span><b>${m} / ${n}</b>${bar(m,n)}</div>`;
  h+=`<h2 class="hsec">Your areas</h2><section class="card mareas">${row('Words',S.lw.length,W.length)}${row('Tenses passed',tg.filter(ldone).length,tg.length)}${row('Parts of speech passed',pg.filter(ldone).length,pg.length)}
    ${row('Stories read',Object.keys(S.stod||{}).length,STO.length)}${row('Situations done',Object.keys(S.sitd||{}).length,SIT.length)}${row('Words mastered in review',srsMastered(),S.lw.length||1)}</section>`;
  h+=(typeof meExtra==='function'?meExtra():'');
  h+=`<p class="note">English Pro level: <b>${S.pro&&S.pro.lvl?esc(S.pro.lvl):'not tested yet'}</b> · <button class="lnk" data-pro="home">English Pro</button></p>`;
  $('#view').innerHTML=h+'</main>'}

/* ---------- My mistakes (Phase 6 joins all mistakes here) ---------- */
function mistakesCount(){return typeof misList==='function'?misList().length:S.wr.length}

function hubClick(b){const a=b.dataset.hub;
  if(a==='wn')wnShow();
  else if(a==='wnx'){S.wnSeen=wnLatest();save();home()}
  else if(a.indexOf('go:')===0){sheetClose();const g=a.slice(3);if(g==='settings')settings();else if(g==='home')home();else if(g==='me')mePage();else openHub(g);scrollTo(0,0)}
  else{openHub(a);scrollTo(0,0)}}
