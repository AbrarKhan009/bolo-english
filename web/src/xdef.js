const _seen=new Set(V.flatMap(c=>c.w.map(x=>x[0].toLowerCase())));
function X(n,u,txt){let c=V.find(c=>c.n===n);if(!c){c={n,u,w:[]};V.push(c)}txt.split('\n').forEach(l=>{const f=l.split('|').map(s=>s.trim());if(f.length<6||!f[0]||!f[1]||!f[2]||!f[5])return;const k=f[0].toLowerCase();if(_seen.has(k))return;_seen.add(k);c.w.push(f.slice(0,6))})}
