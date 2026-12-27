/* Listening trainer: someone says numbers, prices, phone numbers, times, dates or a spelled name; you write it down.
   New items every round, 💡 hint, 👁 show answer, 🔊 again, 🐢 slow. The hard parts for learners: thirteen / thirty,
   "oh" for zero and "double five" in phone numbers, British and American dates, spelling with "N for November". */
const ONES=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
const TENS=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
function nWords(n){if(n<20)return ONES[n];if(n<100)return TENS[Math.floor(n/10)]+(n%10?'-'+ONES[n%10]:'');
  if(n<1000)return ONES[Math.floor(n/100)]+' hundred'+(n%100?' and '+nWords(n%100):'');
  return nWords(Math.floor(n/1000))+' thousand'+(n%1000?(n%1000<100?' and ':' ')+nWords(n%1000):'')}
const ORD={1:'first',2:'second',3:'third',5:'fifth',8:'eighth',9:'ninth',12:'twelfth',20:'twentieth'};
function ordWords(n){if(ORD[n])return ORD[n];if(n>20&&n%10===0)return TENS[n/10].replace(/y$/,'ieth');if(n>20)return TENS[Math.floor(n/10)]+'-'+ordWords(n%10);return ONES[n]+'th'}
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const NATO={a:'alpha',b:'bravo',c:'Charlie',d:'delta',e:'echo',f:'foxtrot',g:'golf',h:'hotel',i:'India',j:'Juliet',k:'kilo',l:'Lima',m:'Mike',n:'November',o:'Oscar',p:'papa',q:'Quebec',r:'Romeo',s:'Sierra',t:'tango',u:'uniform',v:'Victor',w:'whiskey',x:'x-ray',y:'Yankee',z:'Zulu'};
const SPELLN=['Khan','Raza','Malik','Iqbal','Qureshi','Farooq','Hussain','Javed','Siddiqui','Yousaf','Zafar','Bilal','Ayesha','Hamza','Nadia','Wasim'];
const ri=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pickOne=a=>a[Math.floor(Math.random()*a.length)];
function phoneSay(d){const out=[];for(let i=0;i<d.length;){const c=d[i],pair=d[i+1]===c&&d[i+2]!==c&&i!==3;   // a pair is not split by the pause after 4 digits
    if(pair){out.push('double '+(c==='0'?'oh':ONES[+c]));i+=2}else{out.push(c==='0'?'oh':ONES[+c]);i++}
    if(i===4)out.push(',')}return out.join(' ').replace(/ ,/g,',')}
const LT={
  num:{t:'Numbers',i:'🔢',d:'thirteen or thirty? fifteen or fifty?',hint:'Write the number with digits, for example 15 or 50.',tip:'Teen numbers (13–19) are stressed at the end: thir-TEEN. Ten numbers (30–90) at the start: THIR-ty.',
    make(){const r=Math.random();let n;if(r<.6){const b=ri(3,9);n=Math.random()<.5?10+b:b*10}else n=ri(101,9999);return{say:[nWords(n)],a:String(n),show:String(n)}},
    ok:(a,x)=>a.replace(/[ ,.]/g,'')===x.a},
  price:{t:'Prices',i:'💷',d:'pounds, dollars and rupees',hint:'Write only the amount, with a point for pence or cents: 4.99',tip:'“Four ninety-nine” and “four pounds ninety-nine” both mean 4.99.',
    make(){const k=ri(0,2);if(k===2){const n=ri(2,60)*50;return{say:[nWords(n)+' rupees'],a:String(n),show:'Rs '+n.toLocaleString('en')}}
      const w=ri(1,49),p=pickOne([0,25,50,75,99,49,20]),cur=k?'dollars':'pounds',c=k?'cents':'p';
      return{say:[nWords(w)+' '+(w===1?cur.slice(0,-1):cur)+(p?' '+nWords(p):'')],a:p?w+'.'+String(p).padStart(2,'0'):String(w),show:(k?'$':'£')+w+'.'+String(p).padStart(2,'0')}},
    ok:(a,x)=>{const v=parseFloat(a.replace(/[^0-9.]/g,''));return !isNaN(v)&&Math.abs(v-parseFloat(x.a))<.001}},
  phone:{t:'Phone numbers',i:'📞',d:'“oh” for zero, “double five”',hint:'Write all the digits, spaces are fine: 0300 1234567',tip:'In phone numbers 0 is often said “oh”, and 55 is “double five”.',
    make(){let d='03'+ri(0,4)+ri(0,9);for(let i=0;i<7;i++)d+=Math.random()<.25&&i>0?d[d.length-1]:ri(0,9);return{say:[phoneSay(d)],a:d,show:d.slice(0,4)+' '+d.slice(4)}},
    ok:(a,x)=>a.replace(/\D/g,'')===x.a},
  time:{t:'Times',i:'🕒',d:'half past, quarter to, ten past',hint:'Write the time like 7:30 (use the 12-hour clock).',tip:'“Half past seven” = 7:30. “Quarter to nine” = 8:45. “Twenty to six” = 5:40.',
    make(){const h=ri(1,12),m=pickOne([0,5,10,15,20,25,30,35,40,45,50,55]),nx=h%12+1;
      const s=m===0?ONES[h]+" o'clock":m===15?'quarter past '+ONES[h]:m===30?'half past '+ONES[h]:m===45?'quarter to '+ONES[nx]:m<30?nWords(m)+' past '+ONES[h]:nWords(60-m)+' to '+ONES[nx];
      return{say:[s],a:h+':'+String(m).padStart(2,'0'),show:h+':'+String(m).padStart(2,'0')}},
    ok:(a,x)=>{const m=a.trim().match(/^0?(\d{1,2})\s*[:.]\s*(\d{2})$/)||a.trim().match(/^0?(\d{1,2})$/);if(!m)return false;return +m[1]+':'+(m[2]||'00')===x.a}},
  date:{t:'Dates',i:'📅',d:'the third of May · May third',hint:'Write the day and the month, for example 3 May.',tip:'British English: the third of May. American English: May third. Both are 3 May.',
    make(){const d=ri(1,28),mo=ri(0,11),br=Math.random()<.6;return{say:[br?'the '+ordWords(d)+' of '+MON[mo]:MON[mo]+' '+ordWords(d)],a:d+' '+mo,show:d+' '+MON[mo]+(br?' (British)':' (American)')}},
    ok:(a,x)=>{const s=a.toLowerCase().replace(/(st|nd|rd|th)\b/g,'').replace(/[,]/g,' ');const [d,mo]=x.a.split(' ').map(Number);
      const mi=MON.findIndex(m=>s.includes(m.toLowerCase().slice(0,3)));const num=s.match(/\d+/g)||[];
      if(mi>=0)return mi===mo&&num.length>=1&&+num[0]===d;return num.length>=2&&+num[0]===d&&+num[1]===mo+1}},
  spell:{t:'Spelling names',i:'🔤',d:'K for kilo, H for hotel …',hint:'Write the name you hear, letter by letter.',tip:'On the phone people spell with words: K for kilo, N for November, so letters are not mixed up.',
    make(){const n=pickOne(SPELLN);return{say:n.toLowerCase().split('').map(c=>c.toUpperCase()+' for '+NATO[c]),a:n.toUpperCase(),show:n}},
    ok:(a,x)=>a.replace(/[^A-Za-z]/g,'').toUpperCase()===x.a}};
let lt=null;
function ltList(){view='ltlist';head('Listening trainer',true,false);const b=S.ltb||{};
  $('#view').innerHTML=`<main class="hub"><p class="lead">Someone says it, you write it down. ${hasTTS()?'':'(Needs an English voice on your phone.)'} New items every round.</p>`+
    Object.keys(LT).map(k=>hCard(`data-lt="go:${k}"`,LT[k].i,LT[k].t,LT[k].d,b[k]!=null?`Best: ${b[k]} of 8`:'',b[k]!=null?b[k]:0,8)).join('')+'</main>'}
function ltStart(k){const C=LT[k],items=[];const seen=new Set();for(let g=0;items.length<8&&g<200;g++){const x=C.make();if(!seen.has(x.a)){seen.add(x.a);items.push(x)}}
  lt={k,items,i:0,ok:0,done:false,shown:false,hint:false};view='lt';ltDraw();setTimeout(()=>ltSay(false),350)}
function ltSay(slow){const x=lt&&view==='lt'&&lt.items[lt.i];if(!x)return;say(x.say.map(t=>({t,v:'W'})),slow)}
function ltDraw(){const C=LT[lt.k],n=lt.items.length;head(C.t,true,false);
  if(lt.i>=n){const pc=Math.round(lt.ok/n*100);S.ltb=S.ltb||{};S.ltb[lt.k]=Math.max(S.ltb[lt.k]||0,lt.ok);if(lt.ok)addXP(lt.ok*2);markDay();save();
    $('#view').innerHTML=`<main class="res"><div class="ring" style="--p:${pc}"><b>${lt.ok}/${n}</b></div><h2>${pc>=80?'Great listening!':pc>=50?'Good, keep practising.':'Keep going, it gets easier.'}</h2><p class="mut">+${lt.ok*2} XP</p>
      <section class="card"><p><b>Tip:</b> ${esc(C.tip)}</p></section><button class="pill" data-lt="go:${lt.k}">New round</button><button class="pill mix" data-lt="list">Other exercises</button></main>`;sfx('complete');return}
  const x=lt.items[lt.i],r=lt.res;
  $('#view').innerHTML=`<div class="prog"><span style="width:${lt.i/n*100}%"></span></div><main class="pq lt"><p class="pqn">${lt.i+1} / ${n}</p>
    <div class="two"><button class="ubtn" data-lt="say">🔊 Listen again</button><button class="ubtn" data-lt="slow">🐢 Slowly</button></div>
    <label class="fl" for="ltx">What did you hear?</label><input id="ltx" type="text" autocomplete="off" inputmode="${lt.k==='spell'||lt.k==='date'?'text':'decimal'}" ${r?'disabled':''} value="${r?esc(r.typed):''}">
    ${lt.hint&&!r?`<p class="tiny">💡 ${esc(C.hint)}</p>`:''}
    ${r?`<div class="exp ${r.ok?'g':'r'}"><b>${r.ok?'Correct! ✓':'Not quite ✗'}</b><p>The answer: <strong>${esc(x.show)}</strong></p><p class="mut small">You heard: “${esc(x.say.join(', '))}”</p></div><button class="pill" data-lt="next">${lt.i+1>=n?'See result':'Next'}</button>`
      :`<button class="pill" data-lt="check">Check</button><div class="two"><button class="ubtn" data-lt="hint">💡 Hint</button><button class="ubtn" data-lt="show">👁 Show answer</button></div>`}</main>`;
  if(!r)setTimeout(()=>{const i=document.getElementById('ltx');if(i)i.focus()},50)}
function ltCheck(show){const x=lt.items[lt.i],i=document.getElementById('ltx'),typed=i?i.value.trim():'';if(!show&&!typed){toast('Please write what you heard.');return}
  const ok=!show&&LT[lt.k].ok(typed,x);lt.res={ok,typed};if(ok)lt.ok++;sfx(ok?'ok':'bad');ltDraw()}
function ltClick(b){const a=b.dataset.lt;
  if(a==='list')ltList();else if(a.indexOf('go:')===0){ltStart(a.slice(3));scrollTo(0,0)}
  else if(a==='say')ltSay(false);else if(a==='slow')ltSay(true);else if(a==='hint'){lt.hint=true;ltDraw()}
  else if(a==='check')ltCheck(false);else if(a==='show')ltCheck(true);
  else if(a==='next'){lt.i++;lt.res=null;lt.hint=false;ltDraw();if(lt.i<lt.items.length)setTimeout(()=>ltSay(false),250)}}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='ltx'&&lt&&!lt.res){e.preventDefault();ltCheck(false)}});
function hubReadExtra(){const b=S.ltb||{},d=Object.keys(b).length;
  return hCard('data-lt="list"','👂','Listening trainer',`Numbers, prices, phone numbers, times, dates, spelling · ${d} of ${Object.keys(LT).length} tried`,'Someone says it, you write it',d,Object.keys(LT).length)}
