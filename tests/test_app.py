#!/usr/bin/env python3
"""The app as a whole: start, every Home tile and menu button, back navigation (also the phone's back button),
learning a word, a full quiz, smart review, a lesson, settings, and an upgrade from an old saved state.
Exits with code 1 if a check fails."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *  # noqa: F401,F403
OLD = {'eng-a2-proto-v3': json.dumps({'lw': ['w0-1', 'w0-2'], 'bw': ['w0-3'], 'wr': [], 'cfg': {'goal': 10, 'theme': 'light'}, 'st': {'q': 3, 'sum': 210, 'best': 90, 'days': []},
        'srs': {'w0-1': [0, 1]}, 'xp': {'t': 40, 'd': {}}, 'pro': {'lvl': 'B1', 'tests': 1}})}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=CHROME)
    pg = phone(br, FakeFirebase(), OLD)
    check('old saved state: progress kept after the update', pg.evaluate("S.lw.length===2&&S.bw[0]==='w0-3'&&S.pro.lvl==='B1'&&S.cfg.theme==='light'"))
    check('starts on Home with six tiles', pg.evaluate('view') == 'home' and len(pg.query_selector_all('.tile')) == 6)
    for k, v in [('words', 'vocab'), ('grammar', 'hub'), ('speak', 'hub'), ('read', 'hub'), ('games', 'hub'), ('pro', 'pro')]:
        pg.evaluate('()=>home()'); pg.click('[data-hub="%s"]' % k); pg.wait_for_timeout(100)
        ok = pg.evaluate('view') == v; pg.evaluate('()=>back()')
        check('tile %s opens, back returns Home' % k, ok and pg.evaluate('view') == 'home')
    for n, v in [('practice', 'practice'), ('saved', 'saved'), ('me', 'me'), ('settings', 'settings'), ('home', 'home')]:
        pg.click('[data-nav="%s"]' % n); pg.wait_for_timeout(100)
        check('menu: %s' % n, pg.evaluate('view') == v and pg.evaluate("document.querySelector('[data-nav=%s]').getAttribute('aria-current')" % n) == 'page')
    # deep page -> phone back button walks back to Home, then lets Android close the app
    pg.evaluate('()=>home()'); pg.click('[data-hub="read"]'); pg.click('[data-gr="stos"]'); pg.click('[data-gr="sto:2"]'); pg.wait_for_timeout(100)
    steps = []
    for _ in range(6):
        r = pg.evaluate('window.appBack()'); steps.append(pg.evaluate('view'))
        if not r: break
    check('phone back: story -> stories -> Read & listen -> Home -> close', steps[:3] == ['stolist', 'hub', 'home'] and steps[-1] == 'home', steps)
    # learn a word
    pg.evaluate("()=>vCat('today')"); first = pg.evaluate("document.querySelector('[data-learn]').dataset.learn")
    pg.click('[data-learn="%s"]' % first); pg.wait_for_timeout(500)
    check('mark a word as learned (XP and review schedule)', pg.evaluate("S.lw.includes('%s')&&!!S.srs['%s']" % (first, first)))
    # a full mixed quiz
    pg.evaluate("()=>{practice()}"); pg.click('[data-start="mix"]'); n = pg.evaluate('quiz.list.length')
    for _ in range(n):
        pg.click('.opt >> nth=0'); pg.wait_for_timeout(30); pg.click('#next'); pg.wait_for_timeout(30)
    check('mixed quiz runs to the result', pg.evaluate('view') == 'result' and pg.evaluate('S.st.q') == 4)
    check('right and wrong never by colour only (✓ and ✗)', pg.evaluate("(()=>{const a=document.createElement('button'),b=document.createElement('button');a.className='opt ok';b.className='opt bad';document.body.append(a,b);const r=[getComputedStyle(a,'::after').content,getComputedStyle(b,'::after').content];a.remove();b.remove();return r.join('')})()").count('✓') == 1)
    pg.evaluate('()=>back()'); check('back from the result returns to Practice', pg.evaluate('view') == 'practice')
    # smart review
    pg.evaluate("()=>{S.srs={'w0-1':[0,1]};reviewStart()}"); pg.click('[data-gr="showmean"]'); pg.click('[data-gr="knew"]'); pg.wait_for_timeout(100)
    check('smart review: a word moves to the next step', pg.evaluate("S.srs['w0-1'][0]") == 1)
    # a lesson, the dictionary, settings
    pg.evaluate('()=>lesson(0)'); check('lesson opens', len(pg.inner_text('#view')) > 200)
    pg.evaluate('()=>settings()'); pg.click('[data-seg="vspd"][data-v="slow"]'); check('settings: voice speed saved', pg.evaluate('S.cfg.vspd') == 'slow')
    pg.click('[data-seg="theme"][data-v="dark"]'); check('settings: dark theme', pg.evaluate("document.documentElement.dataset.mode") == 'dark')
    check('labels in sentence case', 'START LEARNING' not in (pg.evaluate('()=>home()'), pg.inner_text('#view'))[1])
    check('no page errors', not pg.errs, pg.errs)
    br.close()
print('\n%d failed' % len(FAILS) if FAILS else '\nAll checks passed')
sys.exit(1 if FAILS else 0)
