/* Home cards with icons + progress, category icons, offline dictionary */
const CICON={'Daily Life':'☀️','Work & Office':'💼','Feelings':'😊','Describing People':'🧑','Travel':'✈️','Health':'🩺','Shopping & Money':'🛒','Education':'🎓','Common Verbs':'🏃','Useful Adjectives':'🎨','Food & Kitchen':'🍲','Home & Family':'🏠','Time & Weather':'⛅','Body & Senses':'👂','Phone & Internet':'📱','City & Transport':'🚌','Nature & Animals':'🌳','Jobs & Professions':'👷','Phrasal Verbs':'🧩','Useful Adverbs':'⚡','Common Nouns':'📦','Sports & Hobbies':'⚽','Religion & Values':'🕌','Science & Technology':'🔬','Law, Government & News':'⚖️','Business & Marketing':'📈','Office & Formal English':'📝','Clothes & Appearance':'👕','Crime & Safety':'🚨','Academic Words':'📚'};
const cIcon=n=>CICON[n]||'📘';
const LICON={Articles:'🔤',Prepositions:'📍','Active & Passive':'🔁','Active and Passive Voice':'🔁','Direct & Indirect Speech':'💬','Direct and Indirect Speech':'💬'};
const lIcon=n=>{for(const k in LICON)if(n.indexOf(k)===0||n.indexOf(k.split(' ')[0])===0)return LICON[k];return '📖'};
const bar=(m,n)=>`<span class="hbar"><i style="width:${n?Math.round(m/n*100):0}%"></i></span>`;
const ldone=i=>((S.ld||{})[i]||0)>=60;
function hCard(attr,ico,title,sub,ex,m,n,cls){return `<button class="hcard ${cls||''}" ${attr}><span class="hico">${ico}</span><span class="htx"><b>${title}</b><small>${sub}</small>${ex?`<em>${ex}</em>`:''}${n!=null?bar(m,n):''}</span><svg class="hchev" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg></button>`}
function homeLearn(others){
  const n=S.lw.length,t=curSet('today'),goal=+S.cfg.goal||10,doneToday=Math.max(0,goal-t.length),pct=Math.min(100,Math.round(doneToday/goal*100));
  const tg=GR.tense.ids,pg=GR.pos.ids,tm=tg.filter(ldone).length,pm=pg.filter(ldone).length;
  let h=`<button class="dsearch" data-go="dict"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><span>Dictionary: search any word…</span></button>`;
  h+=missionCard()+nudge()+`<h2 class="hsec">Vocabulary</h2>
    <section class="hero"><div><b>Today's words</b><small>${doneToday} of ${goal} learned · daily goal ${goal}</small></div><div class="ring sm" style="--p:${pct}"><b>${pct}%</b></div>
    ${t.length?'<button class="pill" data-vcat="today">START LEARNING</button>':`<button class="pill" data-more="1">${goal} MORE WORDS</button>`}</section>`;
  h+=hCard('data-go="vocab"','📚','All words & categories',`${n} of ${W.length} learned · ${V.length} categories`,'',n,W.length);
  h+=`<h2 class="hsec">English Pro</h2>`+hCard('data-pro="home"','🚀','English Pro',`English only · ${S.pro&&S.pro.lvl?'your level: <b>'+S.pro.lvl+'</b>':'find your level A2–C1'}`,'Level test · weekly challenge · listening',null,null,'prohc');
  h+=homeExtra();
  h+=`<h2 class="hsec">Grammar</h2>`;
  h+=hCard('data-go="tenses"','⏳','Tenses',`12 tenses · ${tm} passed`,esc(LX('ta hai · raha hai · chuka hai','I go · I am going · I have gone')),tm,tg.length);
  h+=hCard('data-go="pos"','🧱','Parts of Speech',`8 parts · ${pm} passed`,'noun · verb · adjective…',pm,pg.length);
  h+=others.map(i=>{const b=(S.ld||{})[i];return hCard(`data-lesson="${i}"`,lIcon(T[i].n),esc(T[i].n),b!=null?`Best quiz score: ${b}%`:'Lesson + quiz',SOME()?'':esc(T[i].u),b!=null&&b>=60?1:0,1)}).join('');
  return h+'<p class="note hnote">A topic counts as passed when you score 60% or more in its quiz.</p>'}
function vocabCats(){return '<div class="cgrid">'+V.map((c,ci)=>{const ws=W.filter(w=>w.c===ci),m=ws.filter(w=>learned(w.id)).length;
  return `<button class="ccard" data-vcat="${ci}"><span class="cico">${cIcon(c.n)}</span><b>${esc(c.n)}${m===ws.length?' ✓':''}</b><small>${SOME()?'':esc(c.u)+' · '}${m}/${ws.length}</small>${bar(m,ws.length)}</button>`}).join('')+'</div>'}
/* ---------- offline dictionary ---------- */
let dictQ='',dictSeq=0;const EDC={},EDP={};
const PNAME={n:'noun',v:'verb',a:'adjective',r:'adverb'};
function edLoad(l){if(EDC[l])return Promise.resolve(EDC[l]);if(EDP[l])return EDP[l];
  const inApp=()=>{const b=window.AndroidApp;if(!b||!b.dictLoad)return Promise.reject();const t=b.dictLoad('en-'+l+'.json');return t?Promise.resolve(JSON.parse(t)):Promise.reject()};   // app 2.8+
  const local=()=>inApp().catch(()=>new Promise((res,rej)=>{try{const x=new XMLHttpRequest();x.open('GET','dict/en-'+l+'.json');x.onload=()=>{try{x.responseText?res(JSON.parse(x.responseText)):rej()}catch(e){rej(e)}};x.onerror=rej;x.send()}catch(e){rej(e)}}));
  const online=()=>fetch('https://abrarkhan009.github.io/bolo-english/dict/en-'+l+'.json').then(r=>{if(!r.ok)throw 0;return r.json()});
  return EDP[l]=local().catch(online).then(d=>{EDC[l]=d;return d}).catch(e=>{delete EDP[l];throw e})}
function edCard(k,sen,from){const g={};sen.forEach(s=>(g[s[0]]=g[s[0]]||[]).push(s));
  const sv=(S.dw||[]).includes(k),inW=W.some(w=>w.w.toLowerCase()===k);
  return `<section class="card edc"><div class="wh"><h3>${esc(k)}</h3><div class="whr">${spk(k)}${inW?'':`<button class="ubtn dws" data-dws="${esc(k)}" aria-pressed="${sv}">${sv?'⭐ Saved':'☆ Save'}</button>`}</div></div>${from?`<p class="mut small">from “${esc(from)}”</p>`:''}`+
    Object.keys(g).map(p=>`<p class="edp">${PNAME[p]}</p><ol>${g[p].map(s=>`<li>${esc(s[1])}${s[2]?`<i>“${esc(s[2])}”</i>`:''}${s[3]&&s[3].length?`<span class="edsy">${s[3].map(x=>`<button class="chipx" data-dq="${esc(x)}">${esc(x)}</button>`).join('')}</span>`:''}</li>`).join('')}</ol>`).join('')+'</section>'}
function edRun(q,seq){const box=document.getElementById('edres');if(!box)return;q=q.trim().toLowerCase();
  if(!/^[a-z][a-z' -]*$/.test(q)){box.innerHTML='';return}
  box.innerHTML='<p class="mut small">Looking up…</p>';
  edLoad(q[0]).then(d=>{const al=!d.w[q]&&d.a[q];return al?edLoad(al[0]).then(d2=>[d,al,d2.w[al]]):[d,d.w[q]?q:null,d.w[q]]}).then(([d,k,ent])=>{if(seq!==dictSeq)return;const b=document.getElementById('edres');if(!b)return;
    let h='';
    if(k&&ent)h+=edCard(k,ent,k!==q?q:'');
    const sug=Object.keys(d.w).filter(x=>x!==k&&x.startsWith(q)).sort((a,b)=>a.length-b.length).slice(0,8);
    if(sug.length)h+=`<p class="mut small edsug">${k?'More words':'Did you mean'}: ${sug.map(x=>`<button class="chipx" data-dq="${esc(x)}">${esc(x)}</button>`).join('')}</p>`;
    b.innerHTML=h?'<h2 class="hsec">English dictionary</h2>'+h:'<p class="empty">Not found in the English dictionary. Check the spelling.</p>'})
  .catch(()=>{if(seq===dictSeq){const b=document.getElementById('edres');if(b)b.innerHTML='<p class="empty">The English dictionary needs internet the first time on this version. Update the app to use it fully offline.</p>'}})}
function dict(q){view='dict';quiz=null;head('DICTIONARY',true,false);if(q!=null)dictQ=q;
  $('#view').innerHTML=`<main class="dict"><label class="srch big"><span class="sr">Search a word</span><input id="ds" type="search" value="${esc(dictQ)}" placeholder="English, Roman Urdu or اردو" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
    <div id="dres"></div><div id="edres"></div><p class="note small">English definitions: WordNet 3.1 © Princeton University.</p></main>`;
  dictRun();const i=$('#ds');if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}}
function dictRun(){const box=$('#dres');if(!box)return;const q=dictQ.trim().toLowerCase();const seq=++dictSeq;clearTimeout(dictRun.t);dictRun.t=setTimeout(()=>edRun(dictQ,seq),180);
  if(q.length<1){box.innerHTML=`<p class="empty">Type any English word to see its meaning in English (26,000+ words), or a Roman Urdu / Urdu word to find it in the app's ${W.length.toLocaleString()} words.<br><br>Try: <button class="lnk" data-dq="happy">happy</button> · <button class="lnk" data-dq="khush">khush</button> · <button class="lnk" data-dq="give up">give up</button></p>`;return}
  const sc=w=>{const e=w.w.toLowerCase(),r=w.ro.toLowerCase();
    if(e===q)return 100;if(r.split(/[,;\/]\s*/).includes(q))return 90;if(w.ur===dictQ.trim())return 90;
    if(e.startsWith(q))return 80-Math.min(20,e.length-q.length);if(new RegExp('\\b'+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(r))return 60;
    if(e.includes(q))return 50;if(r.includes(q))return 40;if(w.ur&&w.ur.includes(dictQ.trim()))return 40;
    if((w.sy||'').toLowerCase().includes(q)||(w.op||'').toLowerCase().includes(q))return 20;return 0};
  const seen=new Set(),res=[];W.map(w=>[sc(w),w]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).forEach(([s,w])=>{const k=w.w.toLowerCase();if(!seen.has(k)){seen.add(k);res.push(w)}});
  box.innerHTML=res.length?`<h2 class="hsec">In Bolo English · with Urdu (${res.length})</h2>`+res.slice(0,5).map(wCard).join('')+(res.length>5?`<p class="mut small">${res.length-5} more app words match. Type more letters to narrow down.</p>`:''):''}
