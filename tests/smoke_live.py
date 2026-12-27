#!/usr/bin/env python3
"""Checks the LIVE site (GitHub Pages): version.json, the signed update, the home and privacy pages, and that the
live app starts in Chrome without errors. Read-only; run by .github/workflows/smoke.yml. Exits 1 on a failure."""
import base64, json, re, subprocess, sys, tempfile, pathlib, urllib.request
from playwright.sync_api import sync_playwright

SITE = 'https://abrarkhan009.github.io/bolo-english/'
ROOT = pathlib.Path(__file__).resolve().parent.parent
fails = []
def check(n, c, info=''): print(('PASS ' if c else 'FAIL ') + n + ('' if c else '  ' + str(info))); c or fails.append(n)
def get(path):
    with urllib.request.urlopen(SITE + path + ('&' if '?' in path else '?') + 'nocache=1', timeout=30) as r: return r.status, r.read()

st, v = get('version.json'); ver = json.loads(v)
check('version.json loads', st == 200 and ver['content']['version'] > 0)
st, html = get('app/index.html')
check('app update loads and has the announced version', st == 200 and ('name="content-version" content="%d"' % ver['content']['version']).encode() in html)
try:
    st, sig = get('app/index.html.sig')
    src = (ROOT / 'android/src/com/abrar/englishpractice/Safety.java').read_text(encoding='utf-8')
    key = re.search(r'CONTENT_KEY =\s*"([^"]+)"', src).group(1)
    with tempfile.TemporaryDirectory() as t:
        t = pathlib.Path(t)
        (t / 'pub.pem').write_text('-----BEGIN PUBLIC KEY-----\n' + '\n'.join(key[i:i + 64] for i in range(0, len(key), 64)) + '\n-----END PUBLIC KEY-----\n')
        (t / 'a.html').write_bytes(html); (t / 's.der').write_bytes(base64.b64decode(sig))
        r = subprocess.run(['openssl', 'dgst', '-sha256', '-verify', str(t / 'pub.pem'), '-signature', str(t / 's.der'), str(t / 'a.html')], capture_output=True, text=True)
    check('the live update is signed with the app\'s content key', 'Verified OK' in r.stdout, r.stdout + r.stderr)
except Exception as e:
    check('the live update is signed with the app\'s content key', False, e)
for page in ['', 'privacy/']:
    st, _ = get(page); check('page loads: /' + page, st == 200)
with sync_playwright() as p:
    import os
    br = p.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
    pg = br.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(SITE + 'app/'); pg.wait_for_timeout(2500)
    check('live app starts', pg.query_selector('#view') is not None and len(pg.inner_text('#view')) > 50)
    check('live app: no page errors', not errs, errs)
    br.close()
print('\n%d failed' % len(fails) if fails else '\nAll live checks passed')
sys.exit(1 if fails else 0)
