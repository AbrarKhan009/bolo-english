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
  h+=nudge()+`<h2 class="hsec">Vocabulary</h2>
    <section class="hero"><div><b>Today's words</b><small>${doneToday} of ${goal} learned · daily goal ${goal}</small></div><div class="ring sm" style="--p:${pct}"><b>${pct}%</b></div>
    ${t.length?'<button class="pill" data-vcat="today">START LEARNING</button>':`<button class="pill" data-more="1">${goal} MORE WORDS</button>`}</section>`;
  h+=hCard('data-go="vocab"','📚','All words & categories',`${n} of ${W.length} learned · ${V.length} categories`,'',n,W.length);
  h+=`<h2 class="hsec">English Pro</h2>`+hCard('data-pro="home"','🚀','English Pro',`English only · ${S.pro&&S.pro.lvl?'your level: <b>'+S.pro.lvl+'</b>':'find your level A2–C1'}`,'Level test · weekly challenge · listening',null,null,'prohc');
  h+=`<h2 class="hsec">Grammar</h2>`;
  h+=hCard('data-go="tenses"','⏳','Tenses',`12 tenses · ${tm} passed`,esc(LX('ta hai · raha hai · chuka hai','I go · I am going · I have gone')),tm,tg.length);
  h+=hCard('data-go="pos"','🧱','Parts of Speech',`8 parts · ${pm} passed`,'noun · verb · adjective…',pm,pg.length);
  h+=others.map(i=>{const b=(S.ld||{})[i];return hCard(`data-lesson="${i}"`,lIcon(T[i].n),esc(T[i].n),b!=null?`Best quiz score: ${b}%`:'Lesson + quiz',SOME()?'':esc(T[i].u),b!=null&&b>=60?1:0,1)}).join('');
  return h+'<p class="note hnote">A topic counts as passed when you score 60% or more in its quiz.</p>'}
function vocabCats(){return '<div class="cgrid">'+V.map((c,ci)=>{const ws=W.filter(w=>w.c===ci),m=ws.filter(w=>learned(w.id)).length;
  return `<button class="ccard" data-vcat="${ci}"><span class="cico">${cIcon(c.n)}</span><b>${esc(c.n)}${m===ws.length?' ✓':''}</b><small>${SOME()?'':esc(c.u)+' · '}${m}/${ws.length}</small>${bar(m,ws.length)}</button>`}).join('')+'</div>'}
/* ---------- offline dictionary ---------- */
let dictQ='';
function dict(q){view='dict';quiz=null;head('DICTIONARY',true,false);if(q!=null)dictQ=q;
  $('#view').innerHTML=`<main class="dict"><label class="srch big"><span class="sr">Search a word</span><input id="ds" type="search" value="${esc(dictQ)}" placeholder="English, Roman Urdu or اردو" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
    <div id="dres"></div></main>`;
  dictRun();const i=$('#ds');if(i){i.focus();try{i.setSelectionRange(i.value.length,i.value.length)}catch(e){}}}
function dictRun(){const box=$('#dres');if(!box)return;const q=dictQ.trim().toLowerCase();
  if(q.length<1){box.innerHTML=`<p class="empty">Search all ${W.length.toLocaleString()} words in the app, with no internet needed. Type an English word, its Roman Urdu meaning or Urdu script.<br><br>Try: <button class="lnk" data-dq="happy">happy</button> · <button class="lnk" data-dq="khush">khush</button> · <button class="lnk" data-dq="give up">give up</button></p>`;return}
  const sc=w=>{const e=w.w.toLowerCase(),r=w.ro.toLowerCase();
    if(e===q)return 100;if(r.split(/[,;\/]\s*/).includes(q))return 90;if(w.ur===dictQ.trim())return 90;
    if(e.startsWith(q))return 80-Math.min(20,e.length-q.length);if(new RegExp('\\b'+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).test(r))return 60;
    if(e.includes(q))return 50;if(r.includes(q))return 40;if(w.ur&&w.ur.includes(dictQ.trim()))return 40;
    if((w.sy||'').toLowerCase().includes(q)||(w.op||'').toLowerCase().includes(q))return 20;return 0};
  const seen=new Set(),res=[];W.map(w=>[sc(w),w]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).forEach(([s,w])=>{const k=w.w.toLowerCase();if(!seen.has(k)){seen.add(k);res.push(w)}});
  box.innerHTML=res.length?`<p class="mut small dcount">${res.length>30?'Top 30 of '+res.length:res.length} result${res.length>1?'s':''}</p>`+res.slice(0,30).map(wCard).join('')
    :`<p class="empty">"${esc(dictQ)}" is not in the app's word list yet. Check the spelling, or try a shorter word.</p>`}
