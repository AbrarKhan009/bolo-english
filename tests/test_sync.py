#!/usr/bin/env python3
"""Phase 1 tests: online progress, accounts and cloud data safety.

Runs the built app (docs/app/index.html, or the path given as the first argument) in Chrome
against a FAKE Firebase (sign-in + Firestore) inside this script. Nothing touches the real project.
Exits with code 1 if any check fails.

    python3 tests/test_sync.py                 # test the current build
    python3 tests/test_sync.py /tmp/old.html   # prove the checks fail on an older build
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *  # noqa: F401,F403

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=CHROME)

    # 1. A failed read on a new phone must not delete the online progress
    fb = FakeFirebase(); fb.put_words('u_alice', ['w0-1', 'w0-2', 'w0-3'])
    a = phone(br, fb); fb.fail_get = True; login(a, 'alice@x.com', 'Alice')
    check('1 failed read does not overwrite online progress', len(fb.data('u_alice')['lw']) == 3, fb.data('u_alice')['lw'])
    fb.fail_get = False; sync(a)
    check('1 progress arrives once the internet works', lw(a) == ['w0-1', 'w0-2', 'w0-3'], lw(a))

    # 2. Two phones on one account must not overwrite each other
    fb = FakeFirebase(); A = phone(br, fb); B = phone(br, fb)
    login(A, 'alice@x.com'); login(B, 'alice@x.com')
    learn(A, 'w1-1', 'w1-2'); sync(A)
    learn(B, 'w1-3'); sync(B)
    check('2 both phones\' words are kept online', sorted(fb.data('u_alice')['lw']) == ['w1-1', 'w1-2', 'w1-3'], fb.data('u_alice')['lw'])
    sync(A); check('2 phone A gets phone B\'s word', lw(A) == ['w1-1', 'w1-2', 'w1-3'], lw(A))
    # a write from the other phone between read and save: the save must retry and keep both
    fb.race = ['w9-9']; learn(A, 'w1-4'); sync(A)
    check('2 a save in between is not lost', {'w9-9', 'w1-4'} <= set(fb.data('u_alice')['lw']), fb.data('u_alice')['lw'])

    # 3. Removing a word on one phone stays removed (it must not come back from the other phone)
    unlearn(A, 'w1-1'); sync(A); sync(B)
    check('3 removed word stays removed on the other phone', 'w1-1' not in lw(B), lw(B))
    check('3 removed word stays removed online', 'w1-1' not in fb.data('u_alice')['lw'], fb.data('u_alice')['lw'])
    # reset on phone A reaches phone B
    A.evaluate("()=>{S.rst=Date.now();S.lw=[];S.bw=[];S.bm=[];S.wr=[];S.st={q:0,sum:0,best:0,days:[]};localStorage.setItem(K,JSON.stringify(S))}")
    sync(A); sync(B)
    check('3 reset on one phone resets the other', lw(B) == [] and fb.data('u_alice')['lw'] == [], (lw(B), fb.data('u_alice')['lw']))

    # 4. Account switching on one phone
    fb = FakeFirebase(); P = phone(br, fb)
    learn(P, 'w2-1')                               # guest progress
    login(P, 'carol@x.com', 'Carol')
    check('4 guest progress goes to the first account', fb.data('u_carol')['lw'] == ['w2-1'], fb.data('u_carol'))
    learn(P, 'w2-2'); sync(P); signout(P)
    login(P, 'bob@x.com', 'Bob')
    check('4 a different account does not get the other person\'s words (online)', fb.data('u_bob')['lw'] == [], fb.data('u_bob'))
    check('4 a different account starts empty on the phone', lw(P) == [], lw(P))
    learn(P, 'w3-1'); sync(P); signout(P)
    login(P, 'carol@x.com', 'Carol')
    check('4 first account gets its own words back', lw(P) == ['w2-1', 'w2-2'], lw(P))
    check('4 first account did not get the second account\'s words', 'w3-1' not in fb.data('u_carol')['lw'], fb.data('u_carol')['lw'])

    # 5. Phones signed in before this update keep their progress and owner
    fb = FakeFirebase(); fb.put_words('u_dan', ['w4-1'])
    old = {'eng-a2-proto-v3': json.dumps({'lw': ['w4-2'], 'cfg': {'nudged': 1}}),
           'bolo-auth': json.dumps({'uid': 'u_dan', 'email': 'dan@x.com', 'name': 'Dan', 'idToken': jwt('dan@x.com'), 'refresh': 'r', 'exp': 9e15})}
    O = phone(br, fb, old); O.wait_for_timeout(6000)   # the app syncs by itself a few seconds after start
    check('5 old signed-in phone: owner is set', O.evaluate("localStorage.getItem('bolo-owner')") == 'u_dan')
    check('5 old signed-in phone: local and online words merged', lw(O) == ['w4-1', 'w4-2'] and sorted(fb.data('u_dan')['lw']) == ['w4-1', 'w4-2'], (lw(O), fb.data('u_dan')))

    # 6. Values from other users can't run code (learner page and leaderboard)
    fb = FakeFirebase(); bad = '<img src=x onerror="window.__xss=1">'
    fb.users['u_eve'] = {'fields': {'name': {'stringValue': 'Eve'}, 'words': {'stringValue': bad}, 'xp': {'stringValue': bad},
                                    'quizzes': {'stringValue': bad}, 'avg': {'stringValue': bad}, 'streak': {'stringValue': bad},
                                    'level': {'stringValue': bad}, 'last': {'stringValue': bad}}, 'ut': fb.stamp()}
    fb.scores['u_eve'] = {'fields': {'name': {'stringValue': 'Eve'}, 'score': {'stringValue': bad}, 'correct': {'integerValue': '3'}}, 'ut': fb.stamp()}
    X = phone(br, fb); login(X, ADMIN, 'Abrar')
    X.evaluate('()=>family(true)'); X.wait_for_timeout(500)
    check('6 learner page: cloud text is not run as code', not X.evaluate('!!window.__xss') and X.query_selector('#view img') is None)
    X.evaluate('()=>proLb()'); X.wait_for_timeout(600)
    check('6 leaderboard: cloud score is not run as code', not X.evaluate('!!window.__xss') and X.query_selector('#view img') is None)
    # bad data inside the own online copy is cleaned before it is used
    fb.put_words(uid_of(ADMIN), ['w5-1', bad, 7], {'xp': {'t': bad, 'd': {}}, 'st': {'q': '1e99', 'sum': bad, 'best': 5, 'days': [bad]}})
    sync(X)
    check('6 own online copy is cleaned', X.evaluate("S.lw.every(x=>/^[\\w.:-]+$/.test(x))&&typeof S.st.q==='number'&&S.st.q<1e10"), X.evaluate('JSON.stringify([S.lw,S.st])'))

    # 7. The update button always opens the fixed APK link, never one from version.json
    U = phone(br, fb)
    U.evaluate("()=>window.apkUpdate({code:99,name:'9.9',notes:'x',url:'https://evil.example/fake.apk'})"); U.wait_for_timeout(200)
    U.click('[data-ota="apk"]'); U.wait_for_timeout(200)
    check('7 update downloads only from the fixed link', U.evaluate('window.__open') == [FIXED_APK], U.evaluate('window.__open'))

    errs = [e for pg in (a, A, B, P, O, X, U) for e in pg.errs]
    check('no page errors', not errs, errs)
    br.close()

print('\n%d failed' % len(FAILS) if FAILS else '\nAll checks passed')
sys.exit(1 if FAILS else 0)
