#!/usr/bin/env python3
"""Assemble the single-page app from web/src into:
   - docs/app/index.html      (served by GitHub Pages, used for over-the-air updates)
   - android/assets/index.html (bundled inside the APK)
   - docs/version.json         (what installed apps check for updates)
and stamp version numbers into the Android manifest."""
import json, re, glob, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rel = json.load(open(os.path.join(ROOT, 'release.json')))
src = os.path.join(ROOT, 'web', 'src')
order = ['data.js', 'pos.js', 'vocab.js', 'vocab2.js', 'xdef.js']
order += sorted((os.path.basename(f) for f in glob.glob(os.path.join(src, 'vb*.js'))), key=lambda f: int(re.findall(r'\d+', f)[0]))
order += ['en.js', 'pro.js', 'prox.js', 'acct.js', 'acct2.js', 'proapp.js', 'growdata.js', 'stories2.js', 'grow.js', 'ui2.js', 'hub.js', 'learn.js', 'talkdata.js', 'talk.js', 'listen.js', 'extras.js', 'app.js']
js = '\n'.join(open(os.path.join(src, f), encoding='utf-8').read() for f in order)
tpl = open(os.path.join(ROOT, 'web', 'template.html'), encoding='utf-8').read()
import base64, hashlib
# Fonts are inside the page (no Google Fonts request; the app looks right without internet). SIL Open Font License: web/fonts/OFL.txt
def font(fam, f, w):
    b = base64.b64encode(open(os.path.join(ROOT, 'web', 'fonts', f), 'rb').read()).decode()
    return "@font-face{font-family:'%s';font-style:normal;font-display:swap;font-weight:%s;src:url(data:font/woff2;base64,%s) format('woff2')}" % (fam, w, b)
fonts = font('Plus Jakarta Sans', 'plus-jakarta-sans-latin-wght-normal.woff2', '200 800') + font('Noto Nastaliq Urdu', 'noto-nastaliq-urdu-arabic-500-normal.woff2', '400 700')
tpl = tpl.replace('/*__FONTS__*/', fonts)
qr = open(os.path.join(ROOT, 'web', 'qr.svg'), encoding='utf-8').read().strip()   # download link as a QR code (made once with the qrcode package)
js = js.replace('/*__QR__*/', 'const QR_SVG=' + json.dumps(qr) + ';')
html = tpl.replace('/*__SCRIPTS__*/', js)
rep = {'__CONTENT_VER__': str(rel['content']['version']), '__CONTENT_DATE__': rel['content']['date'],
       '__MIN_APK__': str(rel['content']['minApk']), '__APK_NAME__': rel['apk']['name']}
for k, v in rep.items():
    html = html.replace(k, v)
assert '__' + 'CONTENT_VER__' not in html
# Content-Security-Policy: only this page's own script (by its hash) may run, and the page may talk only to these hosts
scripts = re.findall(r'<script>(.*?)</script>', html, re.S)
assert len(scripts) == 1 and '<script' not in html.replace('<script>' + scripts[0] + '</script>', ''), 'exactly one inline script expected'
h = base64.b64encode(hashlib.sha256(scripts[0].encode('utf-8')).digest()).decode()
csp = ("default-src 'none'; script-src 'sha256-%s'; style-src 'unsafe-inline'; font-src data:; img-src data: blob:; media-src data: blob:; "
       "connect-src https://firestore.googleapis.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com "
       "https://boloenglish.goatcounter.com https://abrarkhan009.github.io; base-uri 'none'; form-action 'none'; object-src 'none'; frame-src 'none'" % h)
assert html.count('__CSP__') == 1
html = html.replace('__CSP__', csp)
for out in ['docs/app/index.html', 'android/assets/index.html']:
    p = os.path.join(ROOT, out); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(html)
site = rel['site'].rstrip('/') + '/'
version = {'content': {'version': rel['content']['version'], 'url': site + 'app/index.html', 'minApk': rel['content']['minApk']},
           'apk': {'code': rel['apk']['code'], 'name': rel['apk']['name'], 'url': rel['apkUrl'], 'notes': rel['apk']['notes']}}
json.dump(version, open(os.path.join(ROOT, 'docs', 'version.json'), 'w'), indent=2)
man = os.path.join(ROOT, 'android', 'AndroidManifest.xml'); m = open(man).read()
m = re.sub(r'android:versionCode="\d+"', 'android:versionCode="%d"' % rel['apk']['code'], m)
m = re.sub(r'android:versionName="[^"]*"', 'android:versionName="%s"' % rel['apk']['name'], m)
open(man, 'w').write(m)
print('Built content v%s (%d KB), APK %s (%d)' % (rel['content']['version'], len(html) // 1024, rel['apk']['name'], rel['apk']['code']))
