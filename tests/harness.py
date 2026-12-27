"""Shared test helpers: the built app in Chrome against a FAKE Firebase (no real data is touched)."""
import base64, json, os, sys, urllib.parse
from playwright.sync_api import sync_playwright  # noqa: F401  (used by the tests)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else os.path.join(ROOT, 'docs', 'app', 'index.html')
# The app's code sits in one { block }. The test copy drops the braces so the test can call its functions.
SRC = open(APP, encoding='utf-8').read()
assert '<script>\n{\n' in SRC and '\n}\n</script>' in SRC, 'unexpected page layout'
TEST_APP = '/tmp/bolo_sync_test.html'
import re as _re
SRC = _re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>', '', SRC)   # its script hash fits only the real page
open(TEST_APP, 'w', encoding='utf-8').write(SRC.replace('<script>\n{\n', '<script>\n', 1).replace('\n}\n</script>', '\n</script>', 1))
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
FIXED_APK = 'https://abrarkhan009.github.io/bolo-english/download/BoloEnglish.apk'
ADMIN = 'engr.abrar096@gmail.com'

def b64(o): return base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip('=')
import time
def jwt(email, auth_time=None):
    c = {'email_verified': True, 'auth_time': int(auth_time if auth_time is not None else time.time())}
    if email: c['email'] = email
    return b64({'alg': 'none'}) + '.' + b64(c) + '.x'
def uid_of(email): return 'u_' + email.split('@')[0].replace('.', '_')

class FakeFirebase:
    """In-memory Firebase shared by all "phones" (browser contexts)."""
    def __init__(self):
        self.users, self.scores, self.n = {}, {}, 0
        self.fail_get = False      # every read of a user document fails (bad internet)
        self.race = None           # on the next read: another phone writes these words just after
        self.puts = 0
        self.accounts = {}         # email -> password
        self.calls = []            # (method, short path) of every request, for checks
        self.docs = {}             # other documents: path -> fields (fbmeta, feedback)
        self.anon_ok = True        # anonymous sign-in switched on in the console

    def stamp(self):
        self.n += 1
        return '2026-12-27T10:00:%02d.%06dZ' % (self.n // 1000000 % 60, self.n % 1000000)

    def put_words(self, uid, words, extra=None):
        data = {'lw': words, 'bw': [], 'bm': [], 'wr': [], 'st': {'q': 0, 'sum': 0, 'best': 0, 'days': []}}
        data.update(extra or {})
        self.users[uid] = {'fields': {'name': {'stringValue': uid}, 'words': {'integerValue': str(len(words))},
                                      'data': {'stringValue': json.dumps(data)}}, 'ut': self.stamp()}

    def data(self, uid):
        d = self.users.get(uid)
        return json.loads(d['fields']['data']['stringValue']) if d and 'data' in d['fields'] else None

    def doc(self, path, d):
        return {'name': 'projects/p/databases/(default)/documents/' + path, 'fields': d['fields'], 'updateTime': d['ut']}

    def handle(self, route):
        req, H = route.request, {'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*',
                                  'Access-Control-Allow-Methods': 'GET,POST,PATCH,OPTIONS'}
        def send(code, body): route.fulfill(status=code, headers=H, content_type='application/json', body=json.dumps(body))
        def err(code, status): send(code, {'error': {'code': code, 'status': status, 'message': status}})
        if req.method == 'OPTIONS': return route.fulfill(status=204, headers=H, body='')
        u = urllib.parse.urlparse(req.url); q = urllib.parse.parse_qs(u.query)
        self.calls.append((req.method, u.path.split('/documents/')[-1] if '/documents' in u.path else u.path.rsplit('/', 1)[-1]))
        if 'identitytoolkit' in u.netloc:
            b = json.loads(req.post_data or '{}'); e = b.get('email', ''); m = u.path.rsplit(':', 1)[-1]
            ok = lambda e: send(200, {'localId': uid_of(e) if e else 'anon_' + str(len(self.calls)), 'email': e, 'idToken': jwt(e), 'refreshToken': 'r', 'expiresIn': '3600'})
            if m == 'signUp':
                if not e: return ok('') if self.anon_ok else err(400, 'ADMIN_ONLY_OPERATION')
                if e in self.accounts: return err(400, 'EMAIL_EXISTS')
                self.accounts[e] = b.get('password'); return ok(e)
            if m == 'signInWithPassword':
                if self.accounts and self.accounts.get(e) != b.get('password'): return err(400, 'INVALID_LOGIN_CREDENTIALS')
                return ok(e)
            if m == 'update':
                if e:
                    old = next((k for k in self.accounts if uid_of(k) == uid_of(e) or k.split('@')[0] == e.split('@')[0]), None)
                    if old: self.accounts[e] = self.accounts.pop(old)
                    return send(200, {'localId': uid_of(e), 'email': e, 'idToken': jwt(e), 'refreshToken': 'r', 'expiresIn': '3600'})
                return send(200, {})
            if m == 'delete': self.deleted = True; return send(200, {})
            return send(200, {})
        if 'securetoken' in u.netloc:
            return send(200, {'id_token': jwt('x@x.com'), 'refresh_token': 'r', 'expires_in': '3600'})
        if u.path.endswith(':commit'):
            for w in json.loads(req.post_data)['writes']:
                name = w['update']['name'].split('/documents/')[1]
                f = dict(self.docs.get(name, {})) if 'updateMask' in w else {}
                f.update(w['update']['fields'])
                for t in w.get('updateTransforms', []): f[t['fieldPath']] = {'timestampValue': '2026-12-27T10:00:00Z'}
                self.docs[name] = f
            return send(200, {})
        path = u.path.split('/documents/', 1)[1] if '/documents/' in u.path else ''
        parts = path.split('/')
        if req.method == 'DELETE':
            (self.scores if parts[0] == 'weekly' else self.users).pop(parts[-1], None) if parts[0] in ('weekly', 'users') else self.docs.pop(path, None)
            return send(200, {})
        if parts[0] in ('fbmeta', 'feedback'):
            if len(parts) == 2:
                return send(200, {'name': path, 'fields': self.docs[path]}) if path in self.docs else err(404, 'NOT_FOUND')
            return send(200, {'documents': [{'name': 'x/' + k, 'fields': v} for k, v in self.docs.items() if k.startswith(parts[0] + '/')]})
        if parts[0] == 'users' and len(parts) == 1:
            return send(200, {'documents': [self.doc('users/' + k, v) for k, v in self.users.items()]})
        if parts[0] == 'weekly' and len(parts) == 3:
            return send(200, {'documents': [self.doc(path + '/' + k, v) for k, v in self.scores.items()]})
        if parts[0] == 'weekly' and len(parts) == 4:
            if req.method == 'PATCH':
                self.scores[parts[3]] = {'fields': json.loads(req.post_data)['fields'], 'ut': self.stamp()}
            return send(200, {})
        if parts[0] == 'users' and len(parts) == 2:
            uid = parts[1]
            if req.method == 'GET':
                if self.fail_get: return err(503, 'UNAVAILABLE')
                d = self.users.get(uid)
                if not d: return err(404, 'NOT_FOUND')
                body = self.doc(path, d)
                if self.race:   # another phone saves right after this phone read the document
                    data = self.data(uid); data['lw'] = data['lw'] + [w for w in self.race if w not in data['lw']]
                    d['fields']['data'] = {'stringValue': json.dumps(data)}; d['ut'] = self.stamp(); self.race = None
                return send(200, body)
            if req.method == 'PATCH':
                cur = self.users.get(uid)
                if 'currentDocument.exists' in q and q['currentDocument.exists'][0] == 'false' and cur:
                    return err(409, 'ALREADY_EXISTS')
                if 'currentDocument.updateTime' in q and (not cur or cur['ut'] != q['currentDocument.updateTime'][0]):
                    return err(400, 'FAILED_PRECONDITION')
                self.users[uid] = {'fields': json.loads(req.post_data)['fields'], 'ut': self.stamp()}; self.puts += 1
                return send(200, self.doc(path, self.users[uid]))
        return err(404, 'NOT_FOUND')

NAT = """window.__open=[];window.AndroidApp={appInfo:()=>JSON.stringify({code:18,name:'2.7',content:17}),checkUpdates(){},setDark(){},
  openUrl(u){window.__open.push(u)},reloadApp(){},setReminder(){},speak(){},stop(){}};
window.speechSynthesis=window.speechSynthesis||{speak(){},cancel(){},getVoices:()=>[]};"""

FAILS = []
def check(name, ok, info=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else '   ' + str(info)))
    if not ok: FAILS.append(name)

def phone(br, fb, seed=None):
    ctx = br.new_context(viewport={'width': 390, 'height': 844}); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.add_init_script(NAT)
    if seed is not None:
        pg.add_init_script('if(!sessionStorage.getItem("seeded")){sessionStorage.setItem("seeded",1);'
                           + ''.join('localStorage.setItem(%s,%s);' % (json.dumps(k), json.dumps(v)) for k, v in seed.items()) + '}')
    pg.route('**/*googleapis.com/**', fb.handle)
    pg.route('**/*goatcounter.com/**', lambda r: r.fulfill(status=200, body=''))
    pg.route('**/web3forms.com/**', lambda r: r.fulfill(status=200, body='{}'))
    pg.goto('file://' + TEST_APP); pg.wait_for_timeout(600)
    pg.errs = errs
    return pg

def login(pg, email, name=''):
    pg.evaluate('([e,t,n])=>afterLogin({localId:"%s",email:e,idToken:t,refreshToken:"r",expiresIn:"3600"},n)' % uid_of(email), [email, jwt(email), name])
    pg.wait_for_timeout(300)
def sync(pg): return pg.evaluate('()=>syncNow()')
def lw(pg): return sorted(pg.evaluate('S.lw'))
def learn(pg, *ids): pg.evaluate('ids=>{ids.forEach(i=>{if(!S.lw.includes(i))S.lw.push(i)});localStorage.setItem(K,JSON.stringify(S))}', list(ids))
def unlearn(pg, i): pg.evaluate('i=>{S.lw=S.lw.filter(x=>x!==i);localStorage.setItem(K,JSON.stringify(S))}', i)
def signout(pg): pg.evaluate('()=>acSignOut()'); pg.wait_for_timeout(300)

