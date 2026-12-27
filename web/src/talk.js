/* Talk-back chats: the partner asks, the learner answers by voice, typing or tapping.
   No pronunciation marks and no AI service: if the phone understands the answer and it fits, that is enough.
   Problems with the microphone are never counted as a mistake. */
const tkNorm=s=>String(s||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/'/g,'').replace(/[^a-z0-9\u0600-\u06ff ]+/g,' ').replace(/\s+/g,' ').trim();
const tkHas=(n,k)=>{k=tkNorm(k);if(!k)return false;if((' '+n+' ').includes(' '+k+' '))return true;
  if(k.length>=5&&!k.includes(' '))return n.split(' ').some(w=>Math.abs(w.length-k.length)<=1&&lev(w,k)<=1);return false};   // one small typo is fine
// lev(): edit distance, from proapp.js
const TK_NUM=new Set(['zero','oh','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety','hundred','thousand','first','second','third','fourth','fifth','half','double']);
const RU=new Set(['hai','hain','mein','mera','meri','mere','mujhe','aap','ap','kya','nahi','nahin','haan','theek','thik','acha','accha','kaise','kahan','kyun','kab','wala','wali','bhi','aur','ki','ke','ko','se','tha','thi','hoon','hun','raha','rahi','karta','karti','karna','jata','jati','ji','shukriya','bohat','bahut','kuch','kaun','hum','tum','yeh','woh']);
const REPEAT=['repeat','say that again','pardon','what did you say','come again','one more time','once more','again please','sorry what','sorry'];
const HELPW=['i dont know','dont know','no idea','i have no idea','what should i say','i dont understand','dont understand','help me please'];
const NAME_STOP=new Set(['a','an','the','from','fine','good','ok','okay','not','here','looking','sorry','a student','very','so','happy','hi','hello','zara','my','name','is','yes','no','thank','thanks','it','its','under','called','sir','madam']);
function tkName(said){const n=tkNorm(said);const m=n.match(/(?:my name is|my names|name is|i am|im|it is|its|call me|this is|under|the name is|called)\s+([a-z][a-z-]*)(?:\s+([a-z][a-z-]*))?/);
  let w=[];if(m){w=[m[1],m[2]].filter(Boolean)}else{w=n.split(' ').filter(x=>!NAME_STOP.has(x));if(w.length>3)w=[]}
  w=w.filter(x=>!NAME_STOP.has(x)&&!/^\d/.test(x)).slice(0,2);if(!w.length)return '';
  return w.map(x=>x[0].toUpperCase()+x.slice(1)).join(' ')}
/** Does the answer fit the question? why: unclear · urdu · repeat · help */
function talkCheck(t,said){const n=tkNorm(said),words=n?n.split(' '):[],tips=TALK_TIPS.filter(([re])=>new RegExp(re).test(n)).map(x=>x[1]);
  if(!n)return{ok:false,why:'unclear',tips};
  if(/[\u0600-\u06ff]/.test(n))return{ok:false,why:'urdu',tips};
  const ru=words.filter(w=>RU.has(w)).length;if(ru>=2&&ru*2>=words.length)return{ok:false,why:'urdu',tips};
  if(words.length<=5&&REPEAT.some(k=>n===k||(k!=='sorry'&&tkHas(n,k))))return{ok:false,why:'repeat',tips};
  if(n==='help'||n==='help me'||(words.length<=6&&HELPW.some(k=>n===k||tkHas(n,k))))return{ok:false,why:'help',tips};
  let ok=false,name='';
  for(const k of t[2]){
    if(k==='#name'){name=tkName(said);if(name){ok=true;break}}
    else if(k==='#num'){if(/\d/.test(n)||words.some(w=>TK_NUM.has(w))){ok=true;break}}
    else if(k==='#any'){ok=true;break}
    else if(k.indexOf('#say')===0){if(words.length>=+k.slice(4)){ok=true;break}}
    else if(tkHas(n,k)){ok=true;break}}
  if(!ok)return{ok:false,why:'unclear',tips};
  const x=t[4]||{},alt=(x.alt||[]).find(([ks])=>ks.some(k=>tkHas(n,k)));
  return{ok:true,name,alt:alt?alt[1]:null,tips}}

/* ---------- a chat ---------- */
let tk=null,tkRec=null;
const tkFill=(s)=>s.replace(/\{name\}/g,tk&&tk.name?tk.name:'').replace(/ ,/g,',').replace(/\s+([!.?])/g,'$1');
const tkVoice=c=>TALK[c].v||'W';
function talkList(){view='talklist';head('Talk with Zara',true,false);const done=S.tkd||{};
  $('#view').innerHTML=`<main class="hub"><p class="lead">Real conversations. Zara and others ask you questions; you answer by speaking${hasMic()?'':' (needs app version 2.7)'}, typing or tapping an idea. There are no marks for pronunciation: if your answer fits, the chat goes on.</p>`+
    TALK.map((c,i)=>hCard(`data-tk="open:${i}"`,c.icon,esc(c.title),`${c.lvl} · ${esc(c.who)} · ${c.turns.length} questions`,done[i]!=null?`Best: ${done[i]} of ${c.turns.length} without help`:esc(c.goal),done[i]!=null?done[i]:0,c.turns.length)).join('')+'</main>'}
function talkOpen(i){stopSay();tk={c:i,i:0,log:[],tries:0,res:[],name:'',tips:[],part:'',help:!!TALK[i].easy,done:false,mic:false};view='talk';
  const t=TALK[i].turns[0];tk.log.push({b:1,t:t[0]});talkDraw();setTimeout(()=>talkSay(t[0]),350)}
function talkSay(text){if(!text)return;say([{t:text.replace(/[…]/g,'.'),v:tkVoice(tk.c)}])}
function talkDraw(){const c=TALK[tk.c],t=c.turns[tk.i];head(c.title,true,false);
  let h=`<main class="talk"><section class="card tki"><span class="tkav" aria-hidden="true">${c.icon}</span><div><b>${esc(c.who)}</b><small>${esc(c.goal)}</small></div></section><div class="tklog">`;
  h+=tk.log.map(m=>m.b?`<div class="tkm bot${m.note?' note':''}"><p>${esc(tkFill(m.t))}</p>${m.note?'':`<button class="spk" data-tk="say" data-t="${esc(tkFill(m.t))}" aria-label="Listen again"><svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6"/></svg></button>`}</div>`:`<div class="tkm me"><p>${m.mic?'🎤 ':''}${esc(m.t)}</p></div>`).join('');
  h+='</div>';
  if(!tk.done){
    h+=`<div class="tkin">${hasMic()?`<button class="mic${tk.mic?' on':''}" data-tk="mic" aria-label="Answer by speaking"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/></svg></button><p class="tiny">${tk.mic?'Listening… speak now':'Tap the microphone and answer, or write below.'}</p>`:''}
      <div class="tkrow"><input id="tkx" type="text" autocomplete="off" autocapitalize="sentences" placeholder="Write your answer…" aria-label="Your answer"><button class="pill" data-tk="send">Send</button></div>
      <div class="two"><button class="ubtn" data-tk="ideas">${tk.help?'Hide ideas':'💡 Ideas'}</button><button class="ubtn" data-tk="again">🔁 Ask again</button></div>
      ${tk.help?`<div class="tkid"><p class="tiny">Tap an idea to use it, or change it in the box:</p>${t[1].map(x=>`<button class="chipx" data-tk="idea" data-t="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:''}</div>`}
  else h+=talkSummary();
  $('#view').innerHTML=h+'<div class="tkend"></div></main>';
  requestAnimationFrame(()=>{const e=document.querySelector('.tkend');if(e)e.scrollIntoView({block:'end'})})}
function talkSend(text,mic){text=String(text||'').trim().slice(0,300);if(!text||!tk||tk.done)return;const c=TALK[tk.c],t=c.turns[tk.i],x=t[4]||{};
  tk.log.push({t:text,mic});
  const r=talkCheck(t,text);r.tips.forEach(n=>{if(!tk.tips.includes(n))tk.tips.push(n)});
  if(tk.part){   // the partner asked for more: any English answer is fine now
    if(r.ok||(r.why==='unclear'&&text.split(/\s+/).length>=2))return talkNext(r,tk.part+' '+text);
  }
  if(!r.ok){
    if(r.why==='repeat'){const q=tk.part&&x.more?x.more.ask:t[0];tk.log.push({b:1,t:q});talkDraw();talkSay(q);return}
    if(r.why==='help'){tk.help=true;tk.log.push({b:1,t:'No problem! For example like this:',note:1});talkDraw();return}
    tk.tries++;sfx('bad');
    const m=r.why==='urdu'?'In English, please! 🙂':tk.tries>=2?'Not quite. Try one of the ideas below.':'Sorry? Could you say that again?';
    if(tk.tries>=2)tk.help=true;tk.log.push({b:1,t:m,note:1});talkDraw();talkSay(m.replace(' 🙂',''));return}
  if(r.name)tk.name=r.name;
  if(x.more&&!tk.part&&text.split(/\s+/).length<x.more.min){tk.part=text;tk.log.push({b:1,t:x.more.ask});sfx('ok');talkDraw();talkSay(x.more.ask);return}
  talkNext(r,text)}
function talkNext(r,said){const c=TALK[tk.c],t=c.turns[tk.i],nx=c.turns[tk.i+1];
  tk.res[tk.i]={ok:tk.tries===0&&!tk.usedIdea,said};const key='k:'+tk.c+':'+tk.i;if(tk.res[tk.i].ok)misDel(key);else misAdd(key);
  const reply=tkFill(r&&r.alt?r.alt:t[3]);tk.log.push({b:1,t:reply});if(nx)tk.log.push({b:1,t:nx[0]});
  sfx('ok');talkSay(nx?reply+' '+tkFill(nx[0]):reply);
  tk.i++;tk.tries=0;tk.part='';tk.usedIdea=false;tk.help=!!c.easy;
  if(!nx)talkFinish();talkDraw()}
function talkFinish(){const c=TALK[tk.c],first=tk.res.filter(x=>x&&x.ok).length;tk.done=true;S.tkd=S.tkd||{};const old=S.tkd[tk.c];
  S.tkt=S.tkt||{};const today=dayNo(),gain=old==null?15:S.tkt[tk.c]!==today?5:0;S.tkt[tk.c]=today;
  S.tkd[tk.c]=Math.max(old||0,first);if(gain)addXP(gain);tk.gain=gain;markDay();save();setTimeout(()=>{sfx('complete');if(first===c.turns.length)confetti()},300)}
function talkSummary(){const c=TALK[tk.c],first=tk.res.filter(x=>x&&x.ok).length,next=TALK[(tk.c+1)%TALK.length];
  return `<section class="card tks"><h3>Well done${tk.name?', '+esc(tk.name):''}! 🎉</h3><p>${first} of ${c.turns.length} answers without help${tk.gain?` · +${tk.gain} XP`:''}</p>
    ${tk.tips.length?`<h4>Tips for you</h4><ul>${tk.tips.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}
    <h4>Model answers</h4><ol>${c.turns.map((t,i)=>`<li><span class="mut">${esc(t[0])}</span><br><b>${esc(t[1][0])}</b>${tk.res[i]&&!tk.res[i].ok?' <span class="mx">practise</span>':''}</li>`).join('')}</ol></section>
    <button class="pill" data-tk="open:${tk.c}">Talk again</button><button class="pill mix" data-tk="open:${TALK.indexOf(next)}">Next: ${esc(next.title)}</button><button class="pill mix" data-tk="list">All chats</button>`}
function talkMic(){if(!tk||tk.done)return;if(tk.mic){try{if(tkRec)tkRec.stop()}catch(e){}tk.mic=false;talkDraw();return}
  stopSay();tk.mic=true;talkDraw();
  if(nativeMic()){try{window.AndroidApp.listen()}catch(e){tk.mic=false;talkDraw()}return}
  const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R){tk.mic=false;toast('Speaking needs app version 2.7');talkDraw();return}
  tkRec=new R();tkRec.lang='en-US';tkRec.maxAlternatives=5;tkRec.onresult=e=>window.onSpeech(JSON.stringify([...e.results[0]].map(a=>a.transcript)));
  tkRec.onerror=e=>window.onSpeechErr(e.error);tkRec.onend=()=>{if(tk&&tk.mic){tk.mic=false;talkDraw()}};tkRec.start()}
/* the phone gives up to 5 guesses: the first one that fits counts */
function talkHeard(j){let alts=[];try{alts=JSON.parse(j)}catch(e){alts=[String(j)]}tk.mic=false;alts=alts.filter(Boolean);
  if(!alts.length){toast('I didn’t catch that. Tap the mic and speak clearly.');talkDraw();return}
  const t=TALK[tk.c].turns[tk.i],fit=alts.find(a=>talkCheck(t,a).ok);talkSend(fit||alts[0],true)}
{const sp=window.onSpeech,er=window.onSpeechErr;
  window.onSpeech=j=>{if(view==='talk'&&tk&&!tk.done)return talkHeard(j);return sp&&sp(j)};
  window.onSpeechErr=m=>{if(view==='talk'&&tk){tk.mic=false;   // never counted as a mistake
      toast(m==='perm'||m==='9'?'Please allow the microphone to answer by speaking.':m==='2'||m==='1'||m==='4'?'Speech recognition needs internet on this phone. You can also write your answer.':m==='unavailable'?'Speech recognition is not available on this phone. Please write your answer.':'I didn’t catch that. Tap the mic and try again, or write your answer.');talkDraw();return}
    return er&&er(m)}}
function talkClick(b){const a=b.dataset.tk;
  if(a==='list')talkList();else if(a.indexOf('open:')===0){talkOpen(+a.slice(5));scrollTo(0,0)}
  else if(a==='send'){const i=document.getElementById('tkx');if(i){const v=i.value;i.value='';talkSend(v)}}
  else if(a==='mic')talkMic();else if(a==='ideas'){tk.help=!tk.help;talkDraw()}
  else if(a==='again'){const t=TALK[tk.c].turns[tk.i];talkSay(tk.part&&t[4]&&t[4].more?t[4].more.ask:t[0])}
  else if(a==='idea'){const i=document.getElementById('tkx');tk.usedIdea=!TALK[tk.c].easy;if(i){i.value=b.dataset.t;i.focus()}}
  else if(a==='say')talkSay(b.dataset.t)}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='tkx'){e.preventDefault();const v=e.target.value;e.target.value='';talkSend(v)}});
function hubSpeakExtra(){const d=Object.keys(S.tkd||{}).length;
  return hCard('data-tk="list"','🗣️','Talk with Zara',`${TALK.length} real conversations · ${d} done`,'Answer by speaking, typing or tapping',d,TALK.length,'prohc')}
