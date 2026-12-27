#!/usr/bin/env python3
"""Listening trainer and stories: every exercise makes 8 different items whose own answer is accepted, the checks accept
the usual ways of writing (7:30 / 7.30, 3 May / May 3rd, 4.99 / £4.99) and refuse wrong ones; a round runs to the end;
stories show tense notes, their words and the chat link. Exits with code 1 if a check fails."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *  # noqa: F401,F403
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=CHROME)
    pg = phone(br, FakeFirebase())
    own = pg.evaluate("()=>{const b=[];for(const k in LT)for(let r=0;r<40;r++){const x=LT[k].make();if(!LT[k].ok(x.a,x)&&!LT[k].ok(x.show,x))b.push(k+': '+x.a+' / '+x.show)}return b}")
    check('each item accepts its own answer (240 random items)', not own, own[:5])
    W = lambda k, a, x: pg.evaluate("([k,a,x])=>LT[k].ok(a,x)", [k, a, x])
    check('times: 7:30, 7.30 and 07:30 accepted; 7:15 refused', W('time', '7:30', {'a': '7:30'}) and W('time', '7.30', {'a': '7:30'}) and W('time', '07:30', {'a': '7:30'}) and not W('time', '7:15', {'a': '7:30'}))
    check('dates: 3 May, May 3rd, 3/5 accepted; 5 March refused', W('date', '3 May', {'a': '3 4'}) and W('date', 'May 3rd', {'a': '3 4'}) and W('date', '3/5', {'a': '3 4'}) and not W('date', '5 March', {'a': '3 4'}))
    check('prices: 4.99 and £4.99 accepted; 4.90 refused', W('price', '4.99', {'a': '4.99'}) and W('price', '£4.99', {'a': '4.99'}) and not W('price', '4.90', {'a': '4.99'}))
    check('phone: spaces are fine', W('phone', '0300 123 4567', {'a': '03001234567'}))
    check('numbers: 13 is not 30', not W('num', '30', {'a': '13'}))
    check('words: 342 = three hundred and forty-two, 13 = thirteen', pg.evaluate("nWords(342)") == 'three hundred and forty-two' and pg.evaluate("nWords(13)") == 'thirteen')
    ph = pg.evaluate("phoneSay('03005512345')")
    check('phone said with oh and double', ph.startswith('oh three double oh') and 'double five' in ph, ph)
    check('spelling uses N for November', pg.evaluate("NATO.n") == 'November' and pg.evaluate("(()=>{for(let i=0;i<60;i++){const x=LT.spell.make();if(x.a.includes('N'))return x.say.includes('N for November')}return true})()"))
    pg.evaluate("()=>ltStart('time')"); pg.wait_for_timeout(200)
    for _ in range(8):
        a = pg.evaluate('lt.items[lt.i].show'); pg.fill('#ltx', a); pg.click('[data-lt="check"]'); pg.wait_for_timeout(60); pg.click('[data-lt="next"]'); pg.wait_for_timeout(60)
    check('a full round: 8 of 8 and saved', '8/8' in pg.inner_text('#view') and pg.evaluate('S.ltb.time') == 8)
    pg.evaluate("()=>ltStart('num')"); pg.click('[data-lt="show"]'); pg.wait_for_timeout(60)
    check('"show answer" counts as not right', pg.evaluate('lt.ok') == 0 and 'The answer' in pg.inner_text('#view'))
    n = pg.evaluate('STO.length'); check('stories: at least 14', n >= 14)
    pg.evaluate("()=>stoShow(8)"); pg.wait_for_timeout(200)
    check('story: words in this story and the chat link', 'Words in this story' in pg.inner_text('#view') and pg.query_selector('[data-tk^="open:"]') is not None)
    pg.evaluate("()=>{const el=[...document.querySelectorAll('.tw')].find(x=>x.dataset.tw==='broken');twShow(el,'broken')}"); pg.wait_for_timeout(300)
    check('story: tapping a verb explains the tense', 'past perfect' in pg.inner_text('#twpop'))
    pg.evaluate("()=>{const p=document.getElementById('twpop');if(p)p.hidden=true;start('vs:8')}"); pg.wait_for_timeout(200)
    check('story words quiz starts', pg.evaluate("view") == 'quiz')
    check('no page errors', not pg.errs, pg.errs)
    br.close()
print('\n%d failed' % len(FAILS) if FAILS else '\nAll checks passed')
sys.exit(1 if FAILS else 0)
