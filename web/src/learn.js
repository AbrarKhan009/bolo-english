/* Learning features (content v18):
   - Welcome for new learners: Urdu help, level, words per day, sign in or skip
   - ONE list of mistakes from every part of the app, counted (✗ 3×), most frequent first
   - streak calendar, a 7-day bonus, streak freeze, badges, levels, word of the day */

/* ---------- one list of mistakes ----------
   S.mc[key] = [times wrong, last time]. Keys: q:<quiz id> · p:<English Pro id> · s:<story>:<question> · t:<situation>:<question>.
   Quiz and English Pro mistakes keep their old lists too (S.wr, S.pro.wr), so older app versions still work. */
function misAdd(k){S.mc=S.mc||{};const c=S.mc[k]||[0,0];S.mc[k]=[Math.min(999,c[0]+1),Date.now()];save()}
function misDel(k){if(S.mc&&S.mc[k]){delete S.mc[k];save()}}
const misTimes=k=>(S.mc&&S.mc[k]?S.mc[k][0]:0);
function misList(){const out=[],have=new Set();
  const add=(k,src,title,body,act)=>{if(have.has(k))return;have.add(k);out.push({k,n:Math.max(1,misTimes(k)),at:S.mc&&S.mc[k]?S.mc[k][1]:0,src,title,body,act})};
  S.wr.forEach(id=>{const q=byId(id);if(q)add('q:'+id,'Quiz',q.tag,`${blank(q.s,q.o[q.a])}${q.s.includes('___')?'':`<br><u>${esc(q.o[q.a])}</u>`}`,'data-start="wr"')});
  const pi={};proItems().forEach(x=>pi[x.id]=x);
  ((S.pro||{}).wr||[]).forEach(id=>{const q=pi[id];if(!q)return;
    const body=q.t==='fill'?q.s.split('___').map((p,i,a)=>esc(p)+(i<a.length-1?`<u>${esc(q.a[i])}</u>`:'')).join(''):q.t==='listen'?`${esc(q.q)}<br><u>${esc(q.o[0])}</u>`:esc(q.s);
    add('p:'+id,'English Pro',(PSK[q.t]||'')+' · '+q.l,body,'data-pro="mist"')});
  Object.keys(S.mc||{}).forEach(k=>{const m=k.match(/^([stkrg]):(\d+):(\d+)$/);if(!m)return;
    if(m[1]==='r'){const T=TRICKS[+m[2]];if(T)add(k,'Tricks',T[0],`✗ ${esc(T[1])}<br><u>✓ ${esc(T[2])}</u>`,'data-ex="tricks"');return}
    if(m[1]==='g'){const L=+m[2]?IOA:AAN,x=L[+m[3]];if(x)add(k,'Game',+m[2]?'in, on or at':'a or an',`<u>${esc(x[1]+' '+x[0])}</u>${x[2]?' · '+esc(x[2]):''}`,`data-ex="rain:${+m[2]?'ioa':'aan'}"`);return}
    if(m[1]==='k'){const c=TALK[+m[2]],t=c&&c.turns[+m[3]];if(t)add(k,'Chat',c.title,`${esc(t[0])}<br><u>${esc(t[1][0])}</u>`,`data-tk="open:${m[2]}"`);return}
    const L=m[1]==='s'?STO:SIT,it=L[+m[2]],qq=it&&it.q&&it.q[+m[3]];if(!qq)return;
    add(k,m[1]==='s'?'Story':'Situation',it.t,`${esc(qq[0])}<br><u>${esc(qq[1][0])}</u>`,m[1]==='s'?`data-gr="sto:${m[2]}"`:`data-gr="sit:${m[2]}"`)});
  return out.sort((a,b)=>b.n-a.n||b.at-a.at)}
function mistakesPage(){view='mistakes';quiz=null;head('My mistakes',true,false);const L=misList(),nq=S.wr.length,np=((S.pro||{}).wr||[]).length;
  let h=`<main class="mis"><p class="lead">${L.length?`${L.length} to practise. The ones you got wrong most often are first. A mistake leaves the list when you answer it correctly.`:'No mistakes saved. Wrong answers from quizzes, English Pro, stories and situations appear here, so you can learn from them.'}</p>`;
  if(nq)h+=`<button class="pill" data-start="wr">Practise quiz mistakes (${nq})</button>`;
  if(np)h+=`<button class="pill mix" data-pro="mist">Practise English Pro mistakes (${np})</button>`;
  h+=L.map(x=>`<section class="card mi"><div class="mih"><span class="mtag">${esc(x.src)} · ${esc(x.title)}</span>${x.n>1?`<span class="mx" aria-label="wrong ${x.n} times">✗ ${x.n}×</span>`:''}</div><p>${x.body}</p>${x.k[0]==='s'||x.k[0]==='t'?`<button class="lnk" ${x.act}>Open the ${x.src.toLowerCase()}</button> · <button class="lnk" data-lm="del:${esc(x.k)}">Remove</button>`:'krg'.includes(x.k[0])?`<button class="lnk" ${x.act}>${x.k[0]==='k'?'Talk again':'Practise'}</button> · <button class="lnk" data-lm="del:${esc(x.k)}">Remove</button>`:''}</section>`).join('');
  if(!L.length)h+='<button class="pill" data-nav="practice">Go to Practice</button>';
  $('#view').innerHTML=h+'</main>'}

/* ---------- streak: freeze, calendar, 7-day bonus ---------- */
// One freeze is earned for every 7 days in a row (at most 2). A single missed day is covered by a freeze automatically.
function streakDays(){return new Set([...(S.st.days||[]),...((S.fz||[]))])}
function freezeCheck(){const d=dayNo(),all=streakDays();S.fzn=S.fzn||0;
  if(!all.has(d-1)&&all.has(d-2)&&S.fzn>0&&!(S.fz||[]).includes(d-1)){S.fz=(S.fz||[]).concat(d-1).slice(-60);S.fzn--;save();
    setTimeout(()=>toast('🧊 A streak freeze saved your streak for yesterday'),1500)}}
function streakBonus(){const s=streak(),d=dayNo();if(s>0&&s%7===0&&S.sb!==d){S.sb=d;S.fzn=Math.min(2,(S.fzn||0)+1);addXP(20);save();
    later(()=>{toast(`🔥 ${s} days in a row! +20 XP and a streak freeze`);confetti()})}}
function calendar(){const d=dayNo(),days=new Set(S.st.days||[]),fz=new Set(S.fz||[]);const dow=(new Date().getDay()+6)%7,start=d-dow-28;let cells='';
  for(let i=0;i<35;i++){const x=start+i,cls=x>d?'fut':days.has(x)?'on':fz.has(x)?'fz':'';
    cells+=`<span class="cd ${cls}${x===d?' td':''}" title="${cls==='on'?'learned':cls==='fz'?'freeze':''}">${cls==='on'?'✓':cls==='fz'?'🧊':''}</span>`}
  return `<section class="card cal"><div class="calh"><b>🔥 ${streak()} day streak</b><small>🧊 ${S.fzn||0} freeze${(S.fzn||0)===1?'':'s'} · a freeze covers one missed day</small></div>
    <div class="calw">${['M','T','W','T','F','S','S'].map(x=>`<span>${x}</span>`).join('')}</div><div class="calg">${cells}</div>
    <p class="tiny">Learn on 7 days in a row: +20 XP and one freeze (you can keep 2).</p></section>`}

/* ---------- levels and badges ---------- */
const LEVELS=[0,100,250,500,900,1400,2000,2800,3800,5000,6500,8500,11000,14000,18000,23000,30000];
function lvlOf(xp){let l=1;LEVELS.forEach((t,i)=>{if(xp>=t)l=i+1});const lo=LEVELS[l-1],hi=LEVELS[l]||lo+10000;return{l,lo,hi}}
const BADGES=[
  ['w10','📘','First 10 words',()=>S.lw.length>=10],['w100','📗','100 words',()=>S.lw.length>=100],['w500','📙','500 words',()=>S.lw.length>=500],
  ['w1000','📚','1,000 words',()=>S.lw.length>=1000],['w3000','🏛️','All words',()=>S.lw.length>=W.length],
  ['s3','🔥','3 days in a row',()=>streak()>=3],['s7','🔥','A week in a row',()=>streak()>=7],['s30','🌟','30 days in a row',()=>streak()>=30],
  ['d30','📅','30 learning days',()=>(S.st.days||[]).length>=30],['q1','✅','First quiz',()=>S.st.q>=1],['q50','🏅','50 quizzes',()=>S.st.q>=50],
  ['p100','💯','A perfect quiz',()=>S.st.best>=100],['t12','⏳','All 12 tenses passed',()=>GR.tense.ids.every(ldone)],['pos8','🧱','All parts of speech passed',()=>GR.pos.ids.every(ldone)],
  ['sto3','📖','3 stories read',()=>Object.keys(S.stod||{}).length>=3],['sit3','💬','3 situations done',()=>Object.keys(S.sitd||{}).length>=3],
  ['rv50','🔁','50 words mastered',()=>srsMastered()>=50],['lvl','🚀','English Pro level test',()=>!!(S.pro&&S.pro.lvl)],
  ['spk','🎤','Spoke 10 sentences',()=>((S.spk||{}).n||0)>=10],['xp1k','⚡','1,000 XP',()=>((S.xp||{}).t||0)>=1000],['mis0','🎯','Fixed 10 mistakes',()=>(S.mfx||0)>=10]];
const badgesEarned=()=>BADGES.filter(b=>{try{return b[3]()}catch(e){return false}}).map(b=>b[0]);
// Learners who had progress before badges existed get their badges quietly (no 20 pop-ups at once).
function badgeCheck(quiet){const got=badgesEarned(),seen=new Set(S.bds||[]),fresh=got.filter(x=>!seen.has(x));if(!fresh.length)return;
  S.bds=[...seen,...fresh];save();if(quiet)return;
  fresh.slice(0,2).forEach((id,i)=>{const b=BADGES.find(x=>x[0]===id);later(()=>toast(`${b[1]} New badge: ${b[2]}`),i*2600)})}
function meTop(){const xp=(S.xp||{}).t||0,L=lvlOf(xp),pc=Math.round((xp-L.lo)/(L.hi-L.lo)*100),got=new Set(S.bds||[]);
  return calendar()+`<section class="card lvl"><div class="calh"><b>Level ${L.l}</b><small>${xp} XP · ${Math.max(0,L.hi-xp)} XP to level ${L.l+1}</small></div>${bar(pc,100)}</section>
    <h2 class="hsec">Badges · ${got.size} of ${BADGES.length}</h2><div class="bdg">${BADGES.map(b=>`<div class="bd ${got.has(b[0])?'on':''}"><span aria-hidden="true">${got.has(b[0])?b[1]:'🔒'}</span><small>${esc(b[2])}</small></div>`).join('')}</div>`}

/* ---------- word of the day ---------- */
function wotd(){const d=dayNo(),pool=W.filter(w=>w.ex&&w.sy);return pool[(d*7919)%pool.length]}
function homeTop(){if(S.cfg.hWotd===false)return '';const w=wotd();
  return `<section class="card wod"><div class="wodh"><span class="kick">Word of the day</span><button class="ib x" data-lm="wodx" aria-label="Hide word of the day"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <div class="wh"><h3>${esc(w.w)}</h3>${spk(w.w+'. '+w.ex)}</div><p class="ro">${SOME()?'':esc(w.ro)+' · '}<i>${esc(w.ex)}</i></p>
    <button class="lnk" data-bw="${w.id}" aria-pressed="${S.bw.includes(w.id)}">${S.bw.includes(w.id)?'Saved ⭐':'Save this word'}</button></section>`}

/* ---------- show pop-ups only when no quiz or game is running ---------- */
const BUSY=()=>['quiz','pq','speakq','sitq','stoq','talk','game','lt','review','write'].includes(view);
let laterQ=[];function later(f,ms){laterQ.push([f,ms||0]);laterRun()}
function laterRun(){if(BUSY()||!laterQ.length)return;const q=laterQ;laterQ=[];q.forEach(([f,ms])=>setTimeout(f,ms))}

/* ---------- welcome for new learners ---------- */
let wel=null;
function welcome(){wel=wel||{step:0};view='welcome';head('Welcome',false,false);const st=wel.step;let h='<main class="wel">';
  if(st===0)h+=`<div class="welart">${ART.speak}</div><h2>Assalam-o-alaikum! 👋</h2><p class="lead">Bolo English helps you speak, read and understand English, with help in Urdu.</p>
    <h3>How much Urdu help do you want?</h3>
    <button class="choice${S.cfg.lvl!=='some'?' on':''}" data-wel="lvl:full"><b>Full</b><small>Everything explained in Roman Urdu and English, with Urdu meanings</small></button>
    <button class="choice${S.cfg.lvl==='some'?' on':''}" data-wel="lvl:some"><b>Some</b><small>Explanations in English, Urdu one tap away</small></button>
    <button class="pill" data-wel="next">Next</button>`;
  else if(st===1)h+=`<h2>What is your English like?</h2><p class="lead">This helps the app choose words and stories for you.</p>
    ${[['A2','I know basic English','I understand simple sentences'],['B1','I can talk about daily life','I understand most everyday English'],['B2','I am good, but want to improve','I want work English and fewer mistakes']].map(([l,t,d])=>`<button class="choice${S.cfg.slv===l?' on':''}" data-wel="lv:${l}"><b>${t}</b><small>${d}</small></button>`).join('')}
    <button class="pill mix" data-wel="test">Not sure? Take the level test later in English Pro</button><button class="pill" data-wel="next">Next</button>`;
  else if(st===2)h+=`<h2>How many new words a day?</h2><p class="lead">You can change this any time in Settings.</p>
    <div class="seg" role="radiogroup" aria-label="Daily new words">${[5,10,15,20].map(n=>`<button role="radio" aria-checked="${+S.cfg.goal===n}" data-wel="goal:${n}">${n}</button>`).join('')}</div>
    <p class="tiny">${{5:'About 5 minutes a day',10:'About 10 minutes a day',15:'About 15 minutes a day',20:'About 20 minutes a day'}[+S.cfg.goal||10]}</p>
    <button class="pill" data-wel="next">Next</button>`;
  else h+=`<h2>Save your progress?</h2><p class="lead">With a free account your progress is saved online, and you can continue on another phone. You can also do this later in Settings.</p>
    <button class="pill" data-wel="signin">Sign in or create an account</button><button class="pill mix" data-wel="done">Start learning</button>`;
  h+=`<p class="weldots" aria-label="Step ${st+1} of 4">${[0,1,2,3].map(i=>`<span class="${i===st?'on':''}"></span>`).join('')}</p>`;
  $('#view').innerHTML=h+'</main>'}
function welClick(a){
  if(a.indexOf('lvl:')===0){S.cfg.lvl=a.slice(4);applyLvl()}
  else if(a.indexOf('lv:')===0){S.cfg.slv=a.slice(3);S.cfg.plv=a.slice(3)}
  else if(a.indexOf('goal:')===0){S.cfg.goal=+a.slice(5);S.td=null}
  else if(a==='next')wel.step++;
  else if(a==='test'){wel.step++;toast('You find the level test in English Pro.')}
  else if(a==='signin'||a==='done'){S.cfg.welcomed=1;save();wel=null;home();if(a==='signin'){acMode='up';acShow()}return}
  save();welcome()}

function lmClick(b){const a=b.dataset.lm;
  if(a==='wodx'){S.cfg.hWotd=false;save();toast('Hidden. You can show it again in Settings.');home()}
  else if(a.indexOf('del:')===0){misDel(a.slice(4));mistakesPage()}}
function learnInit(){S.cfg=S.cfg||{};
  if(S.cfg.welcomed==null)S.cfg.welcomed=FIRST_RUN?0:1;
  freezeCheck();badgeCheck(!S.bds);
  if(!S.cfg.welcomed){welcome();return true}return false}
