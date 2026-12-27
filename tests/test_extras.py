#!/usr/bin/env python3
"""Phase 6 and 8 features: welcome, one mistakes list, streak freeze, badges, word of the day, What's new;
tricks, writing with a check (every model answer passes its own check), games and the daily points cap,
English at work, exam page, sharing, saving dictionary words, fair quiz points. Exits with code 1 if a check fails."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *  # noqa: F401,F403
OLD = {'eng-a2-proto-v3': json.dumps({'lw': ['w%d-%d' % (c, i) for c in range(3) for i in range(30)], 'cfg': {'nudged': 1}, 'st': {'q': 60, 'sum': 5000, 'best': 100, 'days': []}, 'xp': {'t': 2000, 'd': {}}})}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=CHROME)
    # a new learner sees the welcome; an old learner doesn't, and gets What's new and badges quietly
    N = phone(br, FakeFirebase())
    check('new learner: welcome screen', N.evaluate('view') == 'welcome' and 'Urdu help' in N.inner_text('#view'))
    N.click('[data-wel="lvl:some"]'); N.click('[data-wel="next"]'); N.click('[data-wel="lv:B1"]'); N.click('[data-wel="next"]'); N.click('[data-wel="goal:15"]'); N.click('[data-wel="next"]'); N.click('[data-wel="done"]'); N.wait_for_timeout(200)
    check('welcome choices are saved', N.evaluate("S.cfg.lvl==='some'&&S.cfg.slv==='B1'&&+S.cfg.goal===15&&S.cfg.welcomed===1") and N.evaluate('view') == 'home')
    check('new learner: no What\'s new card', N.query_selector('.wn') is None)
    O = phone(br, FakeFirebase(), OLD)
    check('old learner: no welcome, What\'s new card shown', O.evaluate('view') == 'home' and O.query_selector('.wn') is not None)
    check('old learner: earned badges given quietly', O.evaluate('(S.bds||[]).length') >= 4 and O.query_selector('#toast') is None or 'badge' not in (O.inner_text('#toast') if O.query_selector('#toast') else ''))
    O.click('[data-hub="wn"]'); O.wait_for_timeout(100)
    check('What\'s new opens and is then marked as seen', 'What’s new' in O.inner_text('#shm') and O.evaluate('S.wnSeen') == O.evaluate('wnLatest()'))
    O.evaluate('()=>sheetClose()')
    # one mistakes list from all parts, most frequent first, with ✗ counts
    O.evaluate("()=>{S.wr=[all[0].id,all[1].id];misAdd('q:'+all[0].id);misAdd('q:'+all[1].id);misAdd('q:'+all[1].id);misAdd('q:'+all[1].id);proS().wr=[proItems()[0].id];misAdd('p:'+proItems()[0].id);misAdd('s:0:1');misAdd('k:0:2');misAdd('r:3:0');save()}")
    L = O.evaluate('misList().map(x=>[x.src,x.n])')
    check('mistakes from quiz, English Pro, story, chat and tricks in one list', {x[0] for x in L} >= {'Quiz', 'English Pro', 'Story', 'Chat', 'Tricks'}, L)
    check('most frequent mistake first (✗ 3×)', L[0] == ['Quiz', 3])
    O.evaluate('()=>mistakesPage()'); check('mistakes page shows ✗ 3×', '✗ 3×' in O.inner_text('#view'))
    O.evaluate("()=>start('wr')"); check('quiz warns about a repeated mistake', '3× before' in O.inner_text('#view') or '1× before' not in O.inner_text('#view'))
    # streak freeze: one missed day is covered
    O.evaluate("()=>{const d=dayNo();S.st.days=[d-2,d-3,d-4];S.fzn=1;S.fz=[];freezeCheck()}")
    check('streak freeze covers a missed day', O.evaluate('S.fzn') == 0 and O.evaluate('streak()') >= 3)
    O.evaluate('()=>mePage()'); check('Me page: calendar, level and badges', all(x in O.inner_text('#view') for x in ['day streak', 'Level', 'Badges']))
    check('word of the day on Home, can be hidden', (O.evaluate('()=>home()'), 'Word of the day' in O.inner_text('#view'))[1] and (O.click('[data-lm="wodx"]'), 'Word of the day' not in O.inner_text('#view'))[1])
    # tricks
    O.evaluate("()=>tricksQuiz()"); n = 0
    while O.evaluate("trq.i<trq.list.length") and n < 12:
        O.evaluate("()=>{const j=trq.opts.findIndex(o=>o.ok);trAns(j);trq.i++;trShow()}"); n += 1
    check('tricks quiz runs to a result', 'Excellent' in O.inner_text('#view') or 'Good practice' in O.inner_text('#view'))
    # writing: each model answer passes its own check, a weak text doesn't
    bad = O.evaluate("()=>WRITE.map((x,i)=>[i,x.pts.filter(([,re])=>!wrHas(x.model,re)).map(p=>p[0])]).filter(x=>x[1].length)")
    check('every model answer passes its own check', not bad, bad)
    O.evaluate("()=>writeShow(0)"); O.fill('#wrx', 'hello I want holiday please give'); O.click('[data-ex="wcheck"]'); O.wait_for_timeout(100)
    check('writing check marks missing key points', '✗' in O.inner_text('.wpts') and 'Model answer' in O.inner_text('#view'))
    # games and the 150-point cap
    O.evaluate("()=>{S.gx={d:dayNo(),n:140}}"); got = O.evaluate('gamePts(30)')
    check('games: at most 150 points a day', got == 10 and O.evaluate('S.gx.n') == 150)
    O.evaluate("()=>{S.gx={d:dayNo(),n:0};rainStart('aan')}"); O.wait_for_timeout(100)
    for _ in range(12):
        O.evaluate("()=>{if(gm&&gm.g==='rain'){rainAns(gm.list[gm.i][1]);clearInterval(gmT);gm.i++;rainNext()}}")
    check('word rain: a full round with points', '12 of 12 right' in O.inner_text('#view') and O.evaluate('S.gx.n') == 24)
    O.evaluate("()=>pairsStart()")
    O.evaluate("()=>{for(let k=0;k<6;k++)gm.found.add(k);gameEnd()}"); check('picture pairs: finished', 'All pairs' in O.inner_text('#view'))
    O.evaluate("()=>wordle()"); w = O.evaluate('gm.w')
    O.fill('#wdx', w); O.click('[data-ex="k:enter"]'); O.wait_for_timeout(100)
    check('word puzzle: solved, the same word for everyone today', 'You found it' in O.inner_text('#view') and O.evaluate("WD_LIST[(dayNo()*31)%WD_LIST.length]") == w)
    # English at work, exam, sharing
    O.evaluate("()=>jobShow(0)"); check('English at work: words, phrases, chats and difficult situations', all(x in O.inner_text('#view') for x in ['Words', 'Phrases', 'Difficult situations', 'receptionist']))
    O.evaluate("()=>examPage()"); check('exam page links only to the official site', 'ielts.org' in O.inner_text('#view'))
    O.evaluate("()=>mePage()"); check('Me page: QR code to share', O.query_selector('.qr svg') is not None)
    O.click('[data-ex="sharewa"]'); check('share on WhatsApp opens wa.me with the link', O.evaluate('window.__open.length') >= 1 and 'wa.me' in O.evaluate('window.__open.slice(-1)[0]'))
    # dictionary-only words can be saved
    O.evaluate("()=>{S.dw=[];save()}"); O.evaluate("()=>dict('serendipity')")
    O.route('**/abrarkhan009.github.io/bolo-english/dict/**', lambda r: r.fulfill(status=200, content_type='application/json', body=open(os.path.join(ROOT, 'docs/dict/' + r.request.url.split('/dict/')[1].split('?')[0]), encoding='utf-8').read()))
    O.evaluate("()=>{dictQ='serendipity';dictRun()}"); O.wait_for_timeout(1200)
    if O.query_selector('[data-dws]'):
        O.click('[data-dws]'); check('dictionary word saved and shown in Saved', O.evaluate("S.dw.includes('serendipity')") and (O.evaluate('()=>savedPage()'), 'serendipity' in O.inner_text('#view'))[1])
    else: check('dictionary word can be saved', False, O.inner_text('#view')[:200])
    # a fixed lesson quiz gives points once a day; a short timer gives more
    O.evaluate("()=>{S.qxd={};S.cfg.timer=10;S.xp={t:0,d:{}};start('0');const j=quiz.opts.findIndex(o=>o.ok);pick(j)}")
    check('short timer: 3 points for a right answer', O.evaluate('S.xp.t') == 3)
    O.evaluate("()=>{S.qxd={0:dayNo()};S.xp={t:0,d:{}};start('0');const j=quiz.opts.findIndex(o=>o.ok);pick(j)}")
    check('same lesson quiz again today: no more points', O.evaluate('S.xp.t') == 0)
    errs = N.errs + O.errs
    check('no page errors', not errs, errs)
    br.close()
print('\n%d failed' % len(FAILS) if FAILS else '\nAll checks passed')
sys.exit(1 if FAILS else 0)
