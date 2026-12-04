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
order += ['en.js', 'pro.js', 'prox.js', 'acct.js', 'proapp.js', 'growdata.js', 'grow.js', 'ui2.js', 'app.js']
js = '\n'.join(open(os.path.join(src, f), encoding='utf-8').read() for f in order)
tpl = open(os.path.join(ROOT, 'web', 'template.html'), encoding='utf-8').read()
html = tpl.replace('/*__SCRIPTS__*/', js)
rep = {'__CONTENT_VER__': str(rel['content']['version']), '__CONTENT_DATE__': rel['content']['date'],
       '__MIN_APK__': str(rel['content']['minApk']), '__APK_NAME__': rel['apk']['name']}
for k, v in rep.items():
    html = html.replace(k, v)
assert '__' + 'CONTENT_VER__' not in html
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
