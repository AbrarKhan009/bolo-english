/* Extras (content v18): tricks for typical mistakes, writing with a check, games, English at work, exam practice.
   Lists are ADDED TO AT THE END only (progress is saved by position). */

/*__QR__*/
/* ---------- Tricks: typical mistakes of Urdu speakers ---------- */
// [title, wrong, right, Roman Urdu note, English note]
const TRICKS=[
 ['discuss, not “discuss about”','We discussed about the plan.','We discussed the plan.','“Discuss” ke baad “about” nahi aata.','“Discuss” takes no “about”: discuss something.'],
 ['for or since?','I live here since five years.','I have lived here for five years.','Waqt ki lambai ke saath “for”, shuru hone ke waqt ke saath “since”.','Use “for” with a length of time and “since” with a starting point: since 2020.'],
 ['told me, not “said me”','He said me to wait.','He told me to wait.','“Said” ke baad seedha “me” nahi aata. “Told me” ya “said to me” kahein.','Use “told me” (or “said to me”), never “said me”.'],
 ['I have, not “I am having”','I am having a car.','I have a car.','Kisi cheez ka maalik hona “have” se: I have a car.','For things you own, use the simple form: I have a car.'],
 ['I agree, not “I am agree”','I am agree with you.','I agree with you.','“Agree” khud verb hai, “am” nahi lagta.','“Agree” is a verb: I agree. No “am”.'],
 ['return, not “return back”','I will return back tomorrow.','I will return tomorrow.','“Return” ka matlab hi wapas aana hai.','“Return” already means “come back”.'],
 ['my cousin','He is my cousin brother.','He is my cousin.','English mein sirf “cousin” kaafi hai.','English just says “cousin”, for a man or a woman.'],
 ['didn’t + first form','I didn’t went to school.','I didn’t go to school.','“Didn’t” ke baad hamesha pehli form: go, see, eat.','After “didn’t”, use the first form: go, see, eat.'],
 ['better, not “more better”','This phone is more better.','This phone is better.','“Better” pehle se comparative hai.','“Better” is already the comparative of “good”.'],
 ['My name is …','Myself Ali.','My name is Ali. / I’m Ali.','Apna taaruf “My name is” ya “I am” se karein.','Introduce yourself with “My name is …” or “I’m …”.'],
 ['graduated, not “passed out”','I passed out from university in 2020.','I graduated from university in 2020.','“Pass out” ka matlab behosh hona hai.','“Pass out” means to faint. Say “graduate”.'],
 ['I know, not “I am knowing”','I am knowing the answer.','I know the answer.','Know, like, want jaise verbs ke saath -ing nahi lagta.','Verbs like know, like and want don’t take -ing here.'],
 ['he doesn’t','He don’t like tea.','He doesn’t like tea.','He, she, it ke saath “doesn’t”.','With he, she and it, use “doesn’t”.'],
 ['one of my friends','One of my friend is a doctor.','One of my friends is a doctor.','“One of” ke baad jama (plural): friends.','After “one of”, use the plural: friends.'],
 ['question order','What you are doing?','What are you doing?','Sawal mein “are” pehle aata hai.','In a question, the helping verb comes before the subject.'],
 ['past time: past simple','I have done it yesterday.','I did it yesterday.','“Yesterday” jaise guzre waqt ke saath past simple.','With a finished time (yesterday), use the past simple.'],
 ['reply, not “revert back”','Please revert back soon.','Please reply soon.','“Revert” ka matlab purani haalat mein wapas jana hai.','“Revert” means to go back to an earlier state. Say “reply”.'],
 ['an hour, a university','I waited for a hour.','I waited for an hour.','“A/an” aawaz se: an hour (h nahi bolte), a university (you ki aawaz).','“A” or “an” follows the sound: an hour, a university.']];
function tricksPage(){view='tricks';head('Tips and tricks',true,false);
  $('#view').innerHTML=`<main><p class="lead">${LX('Woh ghaltiyan jo Urdu bolne wale aksar karte hain, aur sahi tareeqa.','Mistakes that Urdu speakers often make, and the right way.')}</p>
    <button class="pill" data-ex="tquiz">Quiz: find the right sentence</button>`+
    TRICKS.map(([t,w,r,u,e])=>`<section class="card mist"><h3>${esc(t)}</h3><p class="wr">✗ ${esc(w)}</p><p class="rt">✓ ${esc(r)} ${spk(r)}</p><p>${esc(SOME()?e:u)}</p>${SOME()?`<p class="urx">${esc(u)}</p>`:`<p class="mut small">${esc(e)}</p>`}</section>`).join('')+'</main>'}
let trq=null;
function tricksQuiz(){const list=shuf(TRICKS.map((x,i)=>i)).slice(0,10);trq={list,i:0,ok:0};trShow()}
function trShow(){view='trq';head('Tricks quiz',true,false);const n=trq.list.length;
  if(trq.i>=n){addXP(trq.ok*2);markDay();save();$('#view').innerHTML=`<main class="res"><div class="ring" style="--p:${Math.round(trq.ok/n*100)}"><b>${trq.ok}/${n}</b></div><h2>${trq.ok>=8?'Excellent!':'Good practice!'}</h2><button class="pill" data-ex="tquiz">Again</button><button class="pill mix" data-ex="tricks">See all tricks</button></main>`;sfx('complete');return}
  const T=TRICKS[trq.list[trq.i]];trq.opts=shuf([{t:T[2].split(' / ')[0],ok:true},{t:T[1],ok:false}]);
  $('#view').innerHTML=`<div class="prog"><span style="width:${trq.i/n*100}%"></span></div><main class="pq"><p class="pqn">${trq.i+1} / ${n}</p><p class="pqi">Which sentence is right?</p><div class="opts">${trq.opts.map((o,j)=>`<button class="opt" data-ex="tro:${j}">${esc(o.t)}</button>`).join('')}</div><div id="sqf"></div></main>`}
function trAns(j){const T=TRICKS[trq.list[trq.i]],ok=trq.opts[j].ok;document.querySelectorAll('.opt').forEach((b,x)=>{b.disabled=true;if(trq.opts[x].ok)b.classList.add('ok');else if(x===j)b.classList.add('bad')});
  if(ok)trq.ok++;else misAdd('r:'+trq.list[trq.i]+':0');sfx(ok?'ok':'bad');
  $('#sqf').innerHTML=`<div class="exp ${ok?'g':'r'}"><p>${esc(SOME()?T[4]:T[3])}</p></div><button class="pill" data-ex="trnext">${trq.i+1>=trq.list.length?'See result':'Next'}</button>`}

/* ---------- Writing with a check ---------- */
// key points: [what, pattern]; each model answer must pass its own check (tests/test_extras.py)
const GREET='\\b(dear|hi|hello|good (morning|afternoon|evening))\\b',CLOSE='\\b(regards|thank you|thanks|best wishes|sincerely|kind regards)\\b',DAYS='\\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|tonight|today|next week|\\d{1,2}(st|nd|rd|th)?)\\b';
const WRITE=[
 {t:'Ask your manager for a day off',i:'📧',task:'Write an email to your manager, Mr Sami. Ask for a day off, say which day, give a reason and say how your work will be done.',
  pts:[['a greeting',GREET],['the day',DAYS],['a reason','\\b(because|as|since|due to|for my)\\b'],['a polite request','\\b(could|may|would|can) i\\b|\\bi would like\\b|\\bi\'d like\\b'],['a plan for your work','\\b(will|finish|before|colleague|cover)\\b'],['a closing',CLOSE]],
  model:"Dear Mr Sami,\n\nI would like to ask for a day off on Friday, 14 March, because I have to take my mother to the hospital. I will finish my report before Thursday evening, and Bilal will answer my emails.\n\nCould you please let me know if this is OK?\n\nThank you.\nBest regards,\nAli",
  phr:['I would like to ask for a day off on …','because I have to …','I will finish … before …','Could you please let me know if this is OK?']},
 {t:'Complain about an order',i:'📦',task:'You ordered a shirt online, but it came in the wrong size. Write to the shop: give your order number, say what is wrong and what you want.',
  pts:[['a greeting',GREET],['the order number','\\border\\b.*\\d|#\\s?\\d'],['the problem','\\b(wrong|broken|damaged|too (small|big|large)|not working|missing)\\b'],['what you want','\\b(refund|exchange|replace|send|return)\\b'],['a closing',CLOSE]],
  model:"Hello,\n\nI ordered a blue shirt on your website last week (order number 48213). Unfortunately, it is the wrong size: I ordered a medium, but I received a small.\n\nCould you please send me a medium, or give me a refund?\n\nThank you.\nKind regards,\nSana Malik",
  phr:['I ordered … (order number …)','Unfortunately, it is …','Could you please send me … or give me a refund?']},
 {t:'WhatsApp to your boss: you are late',i:'💬',task:'Write a short WhatsApp message to your boss. Say sorry, say that you will be late, why, and when you will arrive.',
  pts:[['sorry','\\b(sorry|apologi[sz]e)\\b'],['that you are late','\\b(late|delay|delayed)\\b'],['the reason','\\b(because|bus|traffic|train|car|accident|road)\\b'],['when you will arrive','\\b(\\d+|minutes|half an hour|an hour|soon)\\b']],
  model:"Good morning, sir. I'm sorry, but I will be about 20 minutes late. My bus broke down on the way. I'll be in the office by 9:20.",
  phr:['I’m sorry, but I will be … late.','My bus broke down.','I’ll be in the office by …']},
 {t:'Apply for a job',i:'💼',task:'Write a short email to apply for a job as a customer service assistant. Say which job, your experience, and that your CV is attached.',
  pts:[['a greeting',GREET],['the job','\\b(position|job|post|vacancy|role)\\b'],['your experience','\\b(experience|worked|years?|months?)\\b'],['your CV','\\b(cv|resume|attached|attach)\\b'],['a closing',CLOSE]],
  model:"Dear Sir or Madam,\n\nI would like to apply for the position of customer service assistant. I have two years of experience in a call centre, and I enjoy helping people.\n\nPlease find my CV attached. I look forward to hearing from you.\n\nKind regards,\nHamza Iqbal",
  phr:['I would like to apply for the position of …','I have … years of experience in …','Please find my CV attached.','I look forward to hearing from you.']},
 {t:'Thank a colleague',i:'🙏',task:'A colleague helped you finish an important task. Write a short message to thank them and offer help in return.',
  pts:[['thanks','\\b(thank|thanks)\\b'],['what for','\\bfor (your|the|helping|all)\\b'],['an offer to help','\\b(let me know|if you need|happy to help|any time|anytime)\\b']],
  model:"Hi Sara, thank you so much for your help with the report yesterday. I couldn't have finished it without you. If you ever need help, just let me know!",
  phr:['Thank you so much for your help with …','I couldn’t have done it without you.','If you ever need help, just let me know!']},
 {t:'Book a table',i:'🍽️',task:'Write an email to a restaurant to book a table. Say the day, the time and how many people.',
  pts:[['a greeting',GREET],['the day',DAYS],['the time','\\b(\\d{1,2}(:\\d{2})?\\s?(am|pm|o\'clock)?|half past|evening)\\b'],['how many people','\\bfor (two|three|four|five|six|\\d+)\\b|\\b\\d+ (people|persons|guests)\\b'],['a request','\\b(would like|could|can i|book|reserve)\\b'],['a closing',CLOSE]],
  model:"Hello,\n\nI would like to book a table for four people on Saturday at 8 pm. If possible, we would like a table near the window.\n\nThank you.\nBest regards,\nOmar",
  phr:['I would like to book a table for … people on … at …','If possible, …']}];
let wr=null;
function writeList(){view='writel';head('Writing',true,false);const d=S.wrd||{};
  $('#view').innerHTML=`<main class="hub"><p class="lead">Write real messages. The app checks the key points; then compare with a model answer.</p>`+
    WRITE.map((x,i)=>hCard(`data-ex="w:${i}"`,x.i,esc(x.t),esc(x.task.split('. ')[0])+'.',d[i]!=null?`Best: ${d[i]} of ${x.pts.length} key points`:'',d[i]!=null?d[i]:0,x.pts.length)).join('')+'</main>'}
const wrHas=(txt,re)=>new RegExp(re,'i').test(txt);
function writeShow(i,res){const x=WRITE[i];wr={i,res};view='write';head(x.t,true,false);const v=(S.wrx||{})[i]||'';
  let h=`<main class="lesson"><section class="card"><h3>${x.i} Your task</h3><p>${esc(x.task)}</p><p class="tiny">Useful phrases:</p><ul>${x.phr.map(p=>`<li>${esc(p)}</li>`).join('')}</ul></section>
    <label class="fl" for="wrx">Your text</label><textarea id="wrx" rows="9" maxlength="2000" placeholder="Write here…">${esc(res?res.text:v)}</textarea>
    <button class="pill" data-ex="wcheck">Check my text</button>`;
  if(res){h+=`<section class="card"><h3>Key points: ${res.got} of ${x.pts.length}</h3><ul class="wpts">${x.pts.map(([w,re])=>`<li class="${wrHas(res.text,re)?'ok':'no'}">${wrHas(res.text,re)?'✓':'✗'} ${esc(w)}</li>`).join('')}</ul></section>
    <section class="card"><h3>Model answer</h3><p class="model">${esc(x.model).replace(/\n/g,'<br>')}</p>${spk(x.model.replace(/\n+/g,' '))}</section>`}
  $('#view').innerHTML=h+'</main>'}
function writeCheck(){const t=(document.getElementById('wrx')||{}).value||'',x=WRITE[wr.i];if(t.trim().split(/\s+/).length<5){toast('Please write a little more first.');return}
  const got=x.pts.filter(([,re])=>wrHas(t,re)).length;S.wrx=S.wrx||{};S.wrx[wr.i]=t.slice(0,2000);S.wrd=S.wrd||{};const old=S.wrd[wr.i];S.wrd[wr.i]=Math.max(old||0,got);
  if(old==null)addXP(10);markDay();save();sfx(got===x.pts.length?'complete':'ok');writeShow(wr.i,{text:t,got})}

/* ---------- Games (at most 150 points a day) ---------- */
const GAME_CAP=150;
function gamePts(n){const d=dayNo();S.gx=S.gx||{};const today=S.gx.d===d?S.gx.n:0,add=Math.max(0,Math.min(n,GAME_CAP-today));S.gx={d,n:today+add};if(add)addXP(add);save();return add}
const AAN=[['hour','an','The h is silent: an hour.'],['university','a','It starts with a “you” sound: a university.'],['apple','an',''],['umbrella','an',''],['European city','a','“Eu” sounds like “you”.'],['honest man','an','The h is silent.'],['one-way street','a','“One” starts with a “w” sound.'],['MBA','an','M is said “em”.'],['uniform','a','“You” sound.'],['egg','an',''],['house','a','The h is spoken.'],['orange','an',''],['useful tip','a','“You” sound.'],['idea','an',''],['hotel','a','The h is spoken.'],['SMS','an','S is said “ess”.'],['year','a',''],['island','an','The s is silent; it starts with “eye”.'],['unit','a','“You” sound.'],['heir','an','The h is silent.']];
const IOA=[['Monday','on','Days: on Monday.'],['night','at','at night.'],['July','in','Months: in July.'],['the morning','in','in the morning.'],['7 o’clock','at','Clock times: at 7 o’clock.'],['2026','in','Years: in 2026.'],['the weekend','at','British: at the weekend (American: on the weekend).'],['my birthday','on','Special days: on my birthday.'],['summer','in','Seasons: in summer.'],['noon','at','at noon.'],['Eid day','on','on Eid day.'],['the evening','in','in the evening.'],['midnight','at','at midnight.'],['10 March','on','Dates: on 10 March.'],['the 1990s','in','Decades: in the 1990s.'],['the moment','at','at the moment.']];
let gm=null,gmT=null;
function hubGames(){const g=S.gx&&S.gx.d===dayNo()?S.gx.n:0;
  return `<p class="lead">Play and learn. Points today: <b>${g}</b> of ${GAME_CAP} (games give at most ${GAME_CAP} points a day).</p>`+
    hCard('data-ex="rain:aan"','🌧️','Word rain: a or an?','Catch the falling words before they land','an hour · a university',null,null)+
    hCard('data-ex="rain:ioa"','🌧️','Word rain: in, on or at?','Times and days','on Monday · at night · in July',null,null)+
    hCard('data-ex="pairs"','🃏','Picture pairs','Find the word that goes with the picture','',null,null)+
    hCard('data-ex="wordle"','🟩','Word of the day puzzle',S.wd&&S.wd.d===dayNo()&&S.wd.done?'Done today ✓ · come back tomorrow':'Guess the five-letter word in six tries','',null,null)}
function rainStart(kind){clearInterval(gmT);const src=kind==='aan'?AAN:IOA;gm={g:'rain',kind,list:shuf(src).slice(0,12),i:0,ok:0,y:0,lives:3};view='game';rainNext()}
function rainNext(){clearInterval(gmT);if(gm.i>=gm.list.length||gm.lives<=0)return gameEnd();gm.y=0;gm.ans=null;const [w]=gm.list[gm.i];const opts=gm.kind==='aan'?['a','an']:['in','on','at'];head(gm.kind==='aan'?'a or an?':'in, on or at?',true,false);
  $('#view').innerHTML=`<main class="rain"><div class="rhd"><span>${'❤️'.repeat(gm.lives)}${'🤍'.repeat(3-gm.lives)}</span><span>${gm.i+1} / ${gm.list.length} · ✓ ${gm.ok}</span></div>
    <div class="rsky"><div class="rw" id="rw">${esc(w)}</div><div class="rground"></div></div><div id="rfb" class="rfb" aria-live="polite"></div>
    <div class="ropts">${opts.map(o=>`<button class="pill" data-ex="ra:${o}">${o}</button>`).join('')}</div></main>`;
  const speed=1.2+gm.i*0.12;gmT=setInterval(()=>{gm.y+=speed;const e=document.getElementById('rw');if(!e||view!=='game'){clearInterval(gmT);return}e.style.top=Math.min(gm.y,100)+'%';if(gm.y>=100)rainAns(null)},60)}
function rainAns(o){if(!gm||gm.ans!==null)return;clearInterval(gmT);const [w,a,why]=gm.list[gm.i],ok=o===a;gm.ans=o||'';if(ok)gm.ok++;else{gm.lives--;misAdd('g:'+(gm.kind==='aan'?0:1)+':'+(gm.kind==='aan'?AAN:IOA).findIndex(x=>x[0]===w))}
  sfx(ok?'ok':'bad');const fb=document.getElementById('rfb');if(fb)fb.innerHTML=`<b>${ok?'✓':'✗'} ${a} ${esc(w)}</b>${why?' · '+esc(why):''}`;
  document.querySelectorAll('.ropts .pill').forEach(b=>{b.disabled=true;if(b.textContent===a)b.classList.add('okb');else if(b.textContent===o)b.classList.add('badb')});
  setTimeout(()=>{if(gm&&view==='game'&&gm.g==='rain'){gm.i++;rainNext()}},ok?700:1600)}
const PICS=[['🍎','apple'],['🚌','bus'],['🏠','house'],['🐱','cat'],['☀️','sun'],['📚','books'],['⚽','football'],['🍌','banana'],['🚗','car'],['🌳','tree'],['🔑','key'],['☕','tea'],['📱','phone'],['🌙','moon'],['🐟','fish'],['👟','shoes'],['🕌','mosque'],['🎂','cake'],['✈️','plane'],['🌧️','rain']];
function pairsStart(){clearInterval(gmT);const p=shuf(PICS).slice(0,6);gm={g:'pairs',cards:shuf([...p.map((x,i)=>({k:i,t:x[0],pic:1})),...p.map((x,i)=>({k:i,t:x[1]}))]),open:[],found:new Set(),moves:0};view='game';pairsDraw()}
function pairsDraw(){head('Picture pairs',true,false);
  $('#view').innerHTML=`<main><p class="lead">Find each picture and its word. Moves: ${gm.moves}</p><div class="pgrid">${gm.cards.map((c,i)=>{const show=gm.open.includes(i)||gm.found.has(c.k);
    return `<button class="pc${show?' up':''}${gm.found.has(c.k)?' done':''}" data-ex="pc:${i}" aria-label="${show?esc(c.t):'Hidden card'}" ${gm.found.has(c.k)?'disabled':''}>${show?`<span class="${c.pic?'pe':'pw'}">${esc(c.t)}</span>`:'❔'}</button>`}).join('')}</div></main>`}
function pairsTap(i){if(gm.open.length>=2||gm.open.includes(i))return;gm.open.push(i);const c=gm.cards[i];if(!c.pic)say([{t:c.t,v:'N'}]);pairsDraw();
  if(gm.open.length===2){gm.moves++;const [a,b]=gm.open.map(j=>gm.cards[j]);
    setTimeout(()=>{if(a.k===b.k&&a.pic!==b.pic){gm.found.add(a.k);sfx('ok')}else sfx('bad');gm.open=[];if(gm.found.size===6)return gameEnd();pairsDraw()},a.k===b.k?400:900)}}
/* daily five-letter word: the same word for everyone on a day */
const WD_LIST=['about','brave','bread','chair','clean','dream','early','earth','fresh','happy','heart','house','light','money','music','night','ocean','paper','plant','quiet','river','smile','sound','stone','sweet','table','teach','thank','water','world','young','field','green','honey','juice','lemon','mango','month','phone','sugar','tiger','train','watch','write','learn','speak','visit','dance','apple','beach'];
function wordle(){view='game';const d=dayNo();if(!S.wd||S.wd.d!==d)S.wd={d,g:[],done:false};gm={g:'wordle',w:WD_LIST[(d*31)%WD_LIST.length],cur:''};wdDraw()}
function wdMark(g,w){const r=Array(5).fill('no'),left=w.split('');g.split('').forEach((c,i)=>{if(c===w[i]){r[i]='ok';left[i]=null}});
  g.split('').forEach((c,i)=>{if(r[i]!=='ok'){const j=left.indexOf(c);if(j>=0){r[i]='in';left[j]=null}}});return r}
function wdDraw(){head('Word puzzle',true,false);const s=S.wd,rows=[];
  for(let r=0;r<6;r++){const g=s.g[r]||(r===s.g.length&&!s.done?gm.cur.padEnd(5):'     '),m=s.g[r]?wdMark(s.g[r],gm.w):null;
    rows.push(`<div class="wrow">${g.split('').map((c,i)=>`<span class="wc ${m?m[i]:''}" aria-label="${c.trim()?c+(m?' '+({ok:'right place',in:'in the word',no:'not in the word'})[m[i]]:''):'empty'}">${esc(c.trim().toUpperCase())}${m?`<i>${m[i]==='ok'?'✓':m[i]==='in'?'↔':''}</i>`:''}</span>`).join('')}</div>`)}
  $('#view').innerHTML=`<main class="wd"><p class="lead">Guess today’s five-letter English word. ✓ = right letter in the right place, ↔ = in the word but in another place.</p><div class="wgrid">${rows.join('')}</div>
    ${s.done?`<section class="card"><h3>${s.g[s.g.length-1]===gm.w?'You found it! 🎉':'The word was:'} ${esc(gm.w.toUpperCase())}</h3>${spk(gm.w)}<p class="mut">A new word comes tomorrow.</p></section>`
      :`<div class="tkrow"><input id="wdx" type="text" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Five letters" aria-label="Your guess" value="${esc(gm.cur)}"><button class="pill" data-ex="k:enter">Guess</button></div>`}</main>`;
  const i=document.getElementById('wdx');if(i){i.addEventListener('input',()=>{i.value=i.value.replace(/[^a-z]/gi,'').slice(0,5);gm.cur=i.value.toLowerCase()});setTimeout(()=>i.focus(),50)}}
function wdKey(k){if(S.wd.done)return;if(k==='enter'){const i=document.getElementById('wdx');if(i)gm.cur=i.value.toLowerCase().replace(/[^a-z]/g,'');if(gm.cur.length<5){toast('Five letters, please.');return}
    S.wd.g.push(gm.cur);const win=gm.cur===gm.w;gm.cur='';if(win||S.wd.g.length>=6){S.wd.done=true;if(win){gamePts(20);sfx('complete');confetti()}else sfx('meh');markDay()}save()}
  else if(gm.cur.length<5)gm.cur+=k;wdDraw()}
function gameEnd(){clearInterval(gmT);let pts=0,msg='';
  if(gm.g==='rain'){pts=gamePts(gm.ok*2);msg=`${gm.ok} of ${gm.list.length} right`}else if(gm.g==='pairs'){pts=gamePts(Math.max(4,16-gm.moves));msg=`All pairs in ${gm.moves} moves`}
  markDay();save();sfx('complete');const again=gm.g==='rain'?'rain:'+gm.kind:'pairs';
  $('#view').innerHTML=`<main class="res"><h2>${msg}</h2><p class="mut">${pts?`+${pts} points`:`No more points today (at most ${GAME_CAP} a day), but practice still counts!`}</p><button class="pill" data-ex="${again}">Play again</button><button class="pill mix" data-hub="games">All games</button></main>`;gm=null}

/* ---------- English at work ---------- */
const JOBS=[
 {id:'hotel',t:'Hotel reception',i:'🛎️',talk:['rec_in','rec_prob','hotel'],
  words:[['reservation','booking'],['check in','hotel mein aamad darj karna'],['check out','kamra chhorna'],['single room','ek bande ka kamra'],['double room','do bandon ka kamra'],['key card','kamre ka card'],['guest','mehmaan'],['receptionist','istiqbaliya karkun'],['lift','lift / elevator'],['breakfast is included','nashta shaamil hai'],['fully booked','sab kamre bhare hue'],['complaint','shikayat']],
  phr:[['Good evening and welcome. How can I help you?','Shaam bakhair, khush aamdeed.'],['What name is the booking under?','Booking kis naam par hai?'],['May I see your passport, please?','Kya main aap ka passport dekh sakta hoon?'],['Breakfast is served from seven to ten.','Nashta saat se das baje tak milta hai.'],['I’m very sorry about that. Let me see what I can do.','Mujhe bohat afsos hai. Main dekhta hoon kya kar sakta hoon.'],['Enjoy your stay!','Aap ka qiyam acha guzre!']],
  hard:['A guest is angry: stay calm, say sorry first, then offer a solution.','You don’t understand: “Sorry, could you say that again, please?”','You can’t help: “I’m afraid that isn’t possible, but I can …”']},
 {id:'call',t:'Call centre',i:'🎧',talk:['phone','bank'],
  words:[['caller','phone karne wala'],['account number','account number'],['hold the line','line par rahein'],['transfer a call','call aage bhejna'],['complaint','shikayat'],['refund','paise wapas'],['delivery','daak / delivery'],['confirm','tasdeeq karna']],
  phr:[['Thank you for calling. My name is Ali. How can I help you today?','Call karne ka shukriya. Main Ali hoon.'],['Could I have your account number, please?','Apna account number bata dein.'],['Could you hold the line for a moment, please?','Thori der line par rahein.'],['I’ll transfer you to the right department.','Main aap ko sahi shoba mein bhejta hoon.'],['Is there anything else I can help you with?','Kuch aur madad kar sakta hoon?']],
  hard:['Speak slowly and clearly, and smile: people can hear it.','Repeat numbers back: “That’s 4-8-2-1-3, is that right?”','Never say “I don’t know”. Say “Let me check that for you.”']},
 {id:'office',t:'Office',i:'🏢',talk:['leave','interview'],
  words:[['meeting','meeting'],['deadline','aakhri tareekh'],['colleague','saathi karkun'],['report','report'],['day off','chutti'],['schedule','schedule / waqt ki tarteeb'],['attachment','saath lagi file'],['manager','manager']],
  phr:[['Could we have a quick meeting about this?','Kya is par choti si meeting ho sakti hai?'],['I’ll send you the report by Friday.','Main report jumme tak bhej dunga.'],['Sorry, I didn’t catch that. Could you repeat it?','Maaf kijiye, samajh nahi aaya. Dobara keh dein?'],['Please find the file attached.','File saath lagi hai.'],['Can we bring the meeting forward to Monday?','Kya meeting somwar ko pehle kar sakte hain?']],
  hard:['Write short, clear emails: one topic per email.','Ask questions when something is not clear. It shows you care.']}];
function jobList(){view='jobs';head('English at work',true,false);
  $('#view').innerHTML=`<main class="hub"><p class="lead">Everything for one job on one page: words, phrases, conversations and difficult situations.</p>`+JOBS.map((j,i)=>hCard(`data-ex="job:${i}"`,j.i,esc(j.t),`${j.words.length} words · ${j.phr.length} phrases · ${j.talk.length} conversations`,'',null,null)).join('')+'</main>'}
function jobShow(i){const j=JOBS[i];view='job';head(j.t,true,false);
  $('#view').innerHTML=`<main class="lesson"><h2 class="lt">${j.i} ${esc(j.t)}</h2>
    <section class="card"><h3>Words</h3>${j.words.map(([w,ro])=>`<div class="frow"><span class="fk">${esc(w)} ${spk(w)}</span><span class="fv">${SOME()?'':esc(ro)}</span></div>`).join('')}</section>
    <section class="card"><h3>Phrases</h3>${j.phr.map(([e,u])=>`<div class="ex"><b>${esc(e)} ${spk(e)}</b>${SOME()?'':`<span>${esc(u)}</span>`}</div>`).join('')}</section>
    <h2 class="hsec">Practise the conversations</h2>${j.talk.map(id=>{const c=TALK.findIndex(x=>x.id===id);return c<0?'':hCard(`data-tk="open:${c}"`,TALK[c].icon,esc(TALK[c].title),`${TALK[c].lvl} · ${esc(TALK[c].who)}`,'',null,null)}).join('')}
    <section class="card"><h3>Difficult situations</h3><ul>${j.hard.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>
    <button class="pill mix" data-ex="writel">Practise writing messages</button></main>`}

/* ---------- Exam practice (own questions; official tasks and lists are copyrighted, so only a link) ---------- */
const EXAM=[['Home and family',['Where do you live?','Who do you live with?','What do you like about your home?'],["I live in a flat in Lahore with my parents and my younger sister.","I like it because it's close to my work and it's quite bright."]],
 ['Work and study',['Do you work or study?','Why did you choose this job?','What would you like to do in the future?'],["I work as an accountant in a small company.","In the future I'd like to manage my own team."]],
 ['Free time',['What do you do in your free time?','Do you prefer to relax at home or go out?','How often do you see your friends?'],["I usually play cricket with my friends on Sundays.","I prefer going out, because I spend all week at a desk."]],
 ['Food',['What is your favourite food?','Do you like cooking?','Is food in your country very spicy?'],["My favourite food is biryani, especially my mother's.","Yes, many dishes are spicy, but you can always ask for a mild one."]]];
function examPage(){view='exam';head('Exam practice',true,false);
  $('#view').innerHTML=`<main class="lesson"><p class="lead">Practice in the style of speaking exams such as IELTS (Speaking part 1): short questions about you. These are our own questions, not official ones.</p>
    <section class="card"><h3>How to answer</h3><ul><li>Answer in 2–3 sentences, not one word.</li><li>Give a reason: “because …”.</li><li>Use different tenses: what you do, did and will do.</li></ul></section>`+
    EXAM.map(([t,qs,ans])=>`<section class="card"><h3>${esc(t)}</h3><ol>${qs.map(q=>`<li>${esc(q)} ${spk(q)}</li>`).join('')}</ol><p class="tiny">Example answers:</p>${ans.map(a=>`<p class="model">${esc(a)}</p>`).join('')}</section>`).join('')+
    `<p class="note">For dates, fees and the official test format, see the official website: <a href="https://ielts.org" target="_blank" rel="noopener">ielts.org</a></p></main>`}

function hubGrammarExtra(){return hCard('data-ex="tricks"','💡','Tips and tricks',`${TRICKS.length} typical mistakes and how to fix them`,'discuss · since/for · told me…',null,null)}
function practiceExtra(){return hCard('data-ex="tquiz"','💡','Tricks quiz','Find the right sentence','',null,null)+hCard('data-ex="writel"','✍️','Writing',`${WRITE.length} real messages with a check`,'',null,null)+
  hCard('data-hub="games"','🎮','Games','Word rain, picture pairs, word puzzle','',null,null)+hCard('data-ex="jobs"','🛎️','English at work','Hotel, call centre, office','',null,null)+hCard('data-ex="exam"','🎓','Exam practice','Speaking questions about you','',null,null)}
function meExtra(){return `<h2 class="hsec">Share Bolo English</h2><section class="card share"><p>Help a friend learn English: share the app.</p>${typeof QR_SVG!=='undefined'?`<div class="qr" aria-label="QR code to download the app">${QR_SVG}</div>`:''}
  <button class="pill" data-ex="sharewa">Share on WhatsApp</button><button class="pill mix" data-ex="sharecopy">Copy the link</button></section>`}
const SHARE_URL='https://abrarkhan009.github.io/bolo-english/';
const SHARE_TXT='I’m learning English with Bolo English, a free app for Urdu speakers: words, grammar, speaking practice and stories. Download it here: '+SHARE_URL;
function exClick(b){const a=b.dataset.ex;
  if(a==='tricks')tricksPage();else if(a==='tquiz')tricksQuiz();else if(a.indexOf('tro:')===0)trAns(+a.slice(4));else if(a==='trnext'){trq.i++;trShow()}
  else if(a==='writel')writeList();else if(a.indexOf('w:')===0){writeShow(+a.slice(2));scrollTo(0,0)}else if(a==='wcheck')writeCheck();
  else if(a.indexOf('rain:')===0)rainStart(a.slice(5));else if(a.indexOf('ra:')===0)rainAns(a.slice(3));
  else if(a==='pairs')pairsStart();else if(a.indexOf('pc:')===0)pairsTap(+a.slice(3));
  else if(a==='wordle')wordle();else if(a.indexOf('k:')===0)wdKey(a.slice(2));
  else if(a==='jobs')jobList();else if(a.indexOf('job:')===0){jobShow(+a.slice(4));scrollTo(0,0)}
  else if(a==='exam')examPage();
  else if(a==='sharewa'){const u='https://wa.me/?text='+encodeURIComponent(SHARE_TXT);try{if(window.AndroidApp&&window.AndroidApp.openUrl)window.AndroidApp.openUrl(u);else window.open(u,'_blank')}catch(e){}}
  else if(a==='sharecopy'){EXP=SHARE_TXT;expCopy()}
  if(a!=='wcheck'&&!/^(ra|pc|k|tro):/.test(a)&&a!=='trnext')scrollTo(0,0)}
function extrasBack(){
  if(view==='game'){clearInterval(gmT);gm=null;hubPage('games');return true}
  if(view==='trq'||view==='tricks'){if(lastHub==='grammar')hubPage('grammar');else practice();return true}
  if(view==='write'){writeList();return true}if(view==='writel'){practice();return true}
  if(view==='job'){jobList();return true}if(view==='jobs'||view==='exam'){practice();return true}
  return false}

/* frozen by tests/ids.json: these lists may only grow at the end */
function EXTRA_IDS(){return{talk:TALK.map(c=>c.id),tricks:TRICKS.map(t=>t[0]),write:WRITE.map(w=>w.t),listen:Object.keys(LT),jobs:JOBS.map(j=>j.id),badges:BADGES.map(b=>b[0])}}

document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='wdx'){e.preventDefault();wdKey('enter')}});
