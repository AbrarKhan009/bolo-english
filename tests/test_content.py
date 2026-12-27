#!/usr/bin/env python3
"""Content check: every word has a meaning and an example, no double words or ids, each quiz has exactly one right
answer, no empty Urdu, and saved ids never change.

Learners' progress is saved by id (w3-12 = category 3, word 12; lessons, stories and situations by position).
tests/ids.json freezes what each existing id means. New items may only be ADDED AT THE END; if an item is inserted
or moved, this test fails, because learners' progress would jump to the wrong word.
After adding items at the end, run:  python3 tests/test_content.py --update-ids
Exits with code 1 if a check fails."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *  # noqa: F401,F403

IDS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ids.json')
UPDATE = '--update-ids' in sys.argv

CHECK_JS = r"""()=>{const bad=[],B=(k,x)=>bad.push(k+': '+x);
  const ur=/[\u0600-\u06FF]/;
  const seenId=new Set(),seenW={};
  W.forEach(w=>{
    if(seenId.has(w.id))B('double word id',w.id);seenId.add(w.id);
    const k=w.c+'|'+w.w.toLowerCase();if(seenW[k])B('double word in one category',w.w+' ('+w.id+')');seenW[k]=1;
    if(!w.w||!w.w.trim())B('word without text',w.id);
    if(!w.ro||!w.ro.trim())B('word without Roman Urdu meaning',w.id+' '+w.w);
    if(!w.ur||!ur.test(w.ur))B('word without Urdu script',w.id+' '+w.w);
    if(!w.ex||w.ex.trim().length<6)B('word without example',w.id+' '+w.w);
    if(!/^w\d+-\d+$/.test(w.id))B('odd word id',w.id)});
  T.forEach((t,i)=>{if(!t.n)B('lesson without name',i);
    (t.q||[]).forEach((q,j)=>{const [s,o,a]=q;
      if(!Array.isArray(o)||o.length<2)B('quiz with fewer than 2 options',t.n+' #'+j);
      else{if(!(a>=0&&a<o.length))B('quiz answer out of range',t.n+' #'+j);
        if(new Set(o.map(x=>String(x).toLowerCase().trim())).size!==o.length)B('quiz with two equal options',t.n+' #'+j+' '+s)}
      if(!q[3]||!q[4])B('quiz without Urdu or English explanation',t.n+' #'+j)})});
  PRO.fill.forEach((q,i)=>{const [l,s,a,w]=q;const n=(s.match(/___/g)||[]).length;
    if(n!==a.length)B('English Pro gap count differs from answers','f'+i+' '+s);
    if(w.some(x=>a.includes(x)))B('English Pro wrong option equals the answer','f'+i);
    if(new Set(w).size!==w.length)B('English Pro double option','f'+i)});
  PRO.listen.forEach((q,i)=>{const o=q[3];if(new Set(o).size!==o.length)B('listening question with double options','l'+i)});
  STO.forEach((s,i)=>{if(!s.t||!s.x||s.x.length<200)B('story too short',i);(s.q||[]).forEach((q,j)=>{
    const o=q[1];if(Array.isArray(o)&&new Set(o).size!==o.length)B('story question with double options',s.t+' #'+j)})});
  SIT.forEach((s,i)=>{if(!s.t||!s.d||s.d.length<4)B('situation too short',i)});
  const pid=proItems().map(x=>x.id);if(new Set(pid).size!==pid.length)B('double English Pro id','');
  return {bad,ids:{words:Object.fromEntries(W.map(w=>[w.id,w.w])),lessons:T.map(t=>t.n),stories:STO.map(s=>s.t),
    situations:SIT.map(s=>s.t),pro:Object.fromEntries(proItems().map(x=>[x.id,x.s||x.q||x.sc||''])),
    extra:typeof EXTRA_IDS!=='undefined'?EXTRA_IDS():{}}}}"""

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=CHROME)
    pg = phone(br, FakeFirebase())
    r = pg.evaluate(CHECK_JS)
    for b in r['bad'][:60]: print('  ' + b)
    check('content rules (%d problems)' % len(r['bad']), not r['bad'])
    now = r['ids']
    if UPDATE or not os.path.exists(IDS):
        json.dump(now, open(IDS, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
        print('ids.json written')
    old = json.load(open(IDS, encoding='utf-8'))
    for kind, frozen in old.items():
        cur = now.get(kind, {} if isinstance(frozen, dict) else [])
        if isinstance(frozen, dict):
            moved = [k for k, v in frozen.items() if cur.get(k) != v]
        else:
            moved = [i for i, v in enumerate(frozen) if i >= len(cur) or cur[i] != v]
        check('saved ids still mean the same %s' % kind, not moved, moved[:10])
    errs = pg.errs
    check('no page errors', not errs, errs)
    br.close()
print('\n%d failed' % len(FAILS) if FAILS else '\nAll checks passed')
sys.exit(1 if FAILS else 0)
