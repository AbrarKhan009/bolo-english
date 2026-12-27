#!/usr/bin/env python3
"""Phase 2 tests: usernames, leaderboard consent, download my data, delete account, feedback in Firebase.
Fake Firebase only. Exits with code 1 if a check fails."""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *  # noqa: F401,F403

def ui_login(pg, ident, pw, mode='in', name='Ali'):
    pg.evaluate("m=>{acMode=m;acShow()}", mode); pg.wait_for_timeout(100)
    if mode == 'up': pg.fill('#acn', name)
    pg.fill('#aci', ident); pg.fill('#acp', pw); pg.click('#acgo'); pg.wait_for_timeout(700)

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=CHROME)

    # 1. usernames: new sign-ups use the app's own domain; old accounts still sign in and are moved
    fb = FakeFirebase(); A = phone(br, fb)
    ui_login(A, 'sara_k', 'secret1', 'up', 'Sara')
    check('1 new username account uses the new domain', 'sara_k@users.bolo-english-2d94e.web.app' in fb.accounts, list(fb.accounts))
    fb.accounts['omar@users.boloenglish.app'] = 'pw1234'
    B = phone(br, fb); ui_login(B, 'omar', 'pw1234')
    check('1 old username account signs in', B.evaluate('!!AU'), B.evaluate('JSON.stringify(AU)'))
    check('1 old username account is moved to the new domain', B.evaluate('AU&&AU.email') == 'omar@users.bolo-english-2d94e.web.app', B.evaluate('AU&&AU.email'))
    check('1 username is shown without the domain', B.evaluate('shownId(AU.email)') == 'omar')

    # 2. leaderboard only with a yes, with a nickname; hiding deletes the entry
    fb = FakeFirebase(); L = phone(br, fb); login(L, 'lena@x.com', 'Lena Ahmed')
    L.evaluate("()=>{const p=proS();p.wk={id:weekId(),score:900}}")
    check('2 nothing is saved before the learner agrees', not L.evaluate('()=>lbSave(900,5)') and not fb.scores)
    L.evaluate('()=>lbAsk()'); L.wait_for_timeout(100)
    check('2 suggested name is only the first name', L.input_value('#lbnm') == 'Lena', L.input_value('#lbnm'))
    L.fill('#lbnm', 'Tiger'); L.click('[data-acct="lbyes"]'); L.wait_for_timeout(500)
    sc = fb.scores.get('u_lena', {}).get('fields', {})
    check('2 after yes: saved with the nickname', sc.get('name', {}).get('stringValue') == 'Tiger', sc)
    L.evaluate('()=>lbHide()'); L.wait_for_timeout(400)
    check('2 hiding deletes the entry', 'u_lena' not in fb.scores and L.evaluate('S.cfg.lbOn') is False)
    L.evaluate("()=>{const p=proS();p.lbw=null}")
    check('2 hidden: a later save does nothing', not L.evaluate('()=>lbSave(900,5)') and not fb.scores)
    # a different account on the same phone doesn't inherit the yes and the nickname
    L.evaluate("()=>{S.cfg.lbOn=true;S.cfg.lbName='Tiger'}"); signout(L); login(L, 'zed@x.com', 'Zed')
    check('2 another account starts without leaderboard consent', L.evaluate('S.cfg.lbOn') is None and L.evaluate('S.cfg.lbName') == '')

    # 3. Download my data
    fb = FakeFirebase(); fb.put_words('u_mia', ['w0-1']); D = phone(br, fb); login(D, 'mia@x.com', 'Mia')
    D.evaluate('()=>exportData()'); D.wait_for_timeout(500)
    exp = json.loads(D.evaluate('EXP'))
    check('3 export has the phone data, the account and the online copy',
          'onThisPhone' in exp and exp['account']['email'] == 'mia@x.com' and exp['online']['progress']['data']['lw'] == ['w0-1'], list(exp))
    check('3 export has no sign-in tokens', 'idToken' not in D.evaluate('EXP') and 'refresh' not in json.dumps(exp['account']))

    # 4. Delete account
    D.evaluate('()=>delAsk()'); D.click('#delgo'); D.wait_for_timeout(800)
    check('4 account, online progress and leaderboard entries deleted',
          getattr(fb, 'deleted', False) and 'u_mia' not in fb.users and D.evaluate('AU') is None, fb.calls[-5:])
    check('4 progress on the phone stays', lw(D) == ['w0-1'], lw(D))
    # an old sign-in must sign in again first
    fb = FakeFirebase(); E = phone(br, fb)
    E.evaluate("e=>afterLogin({localId:'u_old',email:'old@x.com',idToken:e,refreshToken:'r',expiresIn:'3600'},'Old')", jwt('old@x.com', time.time() - 3600))
    fb_tok = jwt('old@x.com', time.time() - 3600)
    E.route('**/securetoken.googleapis.com/**', lambda r: r.fulfill(status=200, headers={'Access-Control-Allow-Origin': '*'}, content_type='application/json',
            body=json.dumps({'id_token': fb_tok, 'refresh_token': 'r', 'expires_in': '3600'})))
    E.evaluate('()=>delAsk()'); E.click('#delgo'); E.wait_for_timeout(500)
    check('4 sign-in older than 4 minutes: asked to sign in again, nothing deleted',
          'sign in again' in E.inner_text('#delerr') and not getattr(fb, 'deleted', False), E.inner_text('#delerr'))

    # 5. Feedback in Firebase (no account: hidden anonymous account), limits, developer list cleans HTML
    fb = FakeFirebase(); F = phone(br, fb)
    def feedback(pg, msg):
        pg.evaluate('()=>fbShow()'); pg.fill('#fbx', msg); pg.click('#fbsend'); pg.wait_for_timeout(700); return pg.inner_text('#fbs')
    t = feedback(F, 'Please add more stories <img src=x onerror="window.__xss=1">')
    saved = [k for k in fb.docs if k.startswith('feedback/')]
    check('5 feedback without an account is saved in Firebase', len(saved) == 1 and 'Thank you' in t, (t, list(fb.docs)))
    t2 = feedback(F, 'Second message right away')
    check('5 second message within a minute is stopped', 'wait a minute' in t2 and len([k for k in fb.docs if k.startswith('feedback/')]) == 1, t2)
    check('5 no Web3Forms request any more', not any('web3forms' in c[1] for c in fb.calls))
    fb.anon_ok = False; G = phone(br, fb)
    t3 = feedback(G, 'Hello there')
    check('5 if Firebase refuses: clear message and the email app button', 'switched on' in t3 and G.query_selector('.mailbtn') is not None, t3)
    X = phone(br, fb); login(X, ADMIN, 'Abrar'); X.evaluate('()=>fbList()'); X.wait_for_timeout(500)
    check('5 developer sees feedback, HTML is not run', 'more stories' in X.inner_text('#view') and not X.evaluate('!!window.__xss') and X.query_selector('#view img') is None)

    errs = [e for pg in (A, B, L, D, E, F, G, X) for e in pg.errs]
    check('no page errors', not errs, errs)
    br.close()
print('\n%d failed' % len(FAILS) if FAILS else '\nAll checks passed')
sys.exit(1 if FAILS else 0)
