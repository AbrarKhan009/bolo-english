#!/usr/bin/env python3
"""Design checks on every main screen, light and dark, at 320, 360, 600 and 900 px:
no page scrolls sideways, text contrast at least 4.5:1 (3:1 for large text), buttons at least 44 x 44 px,
and labels not in CAPITALS. Screenshots go to /tmp/bolo-shots. Exits with code 1 if a check fails."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *  # noqa: F401,F403

OUT = '/tmp/bolo-shots'; os.makedirs(OUT, exist_ok=True)
SEED = {'eng-a2-proto-v3': json.dumps({'lw': ['w%d-%d' % (c, i) for c in range(6) for i in range(20)], 'cfg': {'nudged': 1, 'welcomed': 1},
        'wr': [], 'bw': ['w0-1', 'w0-2'], 'st': {'q': 14, 'sum': 1100, 'best': 100, 'days': []}, 'xp': {'t': 1240, 'd': {}}, 'wnSeen': 0})}
SCREENS = [('home', '()=>home()'), ('practice', '()=>practice()'), ('saved', '()=>savedPage()'), ('me', '()=>mePage()'), ('settings', '()=>settings()'),
           ('mistakes', '()=>mistakesPage()'), ('grammar', "()=>openHub('grammar')"), ('speak', "()=>openHub('speak')"), ('read', "()=>openHub('read')"),
           ('games', "()=>openHub('games')"), ('words', '()=>vocab()'), ('category', "()=>vCat('3')"), ('pro', '()=>proHome()'), ('quiz', "()=>start('mix')"),
           ('lesson', '()=>lesson(0)'), ('talklist', '()=>talkList()'), ('talk', '()=>talkOpen(0)'), ('listen', '()=>ltList()'), ('listenq', "()=>ltStart('time')"),
           ('tricks', '()=>tricksPage()'), ('writing', '()=>writeShow(0)'), ('rain', "()=>{rainStart('aan');clearInterval(gmT)}"), ('pairs', '()=>pairsStart()'), ('wordle', '()=>wordle()'),
           ('job', '()=>jobShow(0)'), ('exam', '()=>examPage()'), ('welcome', "()=>{wel={step:0};welcome()}"), ('stories', '()=>stoList()'), ('story', '()=>stoShow(0)'), ('situation', '()=>sitShow(0)'), ('dictionary', "()=>dict('')")]
MEASURE = r"""()=>{const out={contrast:[],small:[],caps:[],wide:document.documentElement.scrollWidth>innerWidth+1};
  const L=c=>{const m=c.match(/[\d.]+/g);if(!m)return null;const [r,g,b,a]=m.map(Number);return {r,g,b,a:a==null?1:a}};
  const lum=({r,g,b})=>{const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};
  const bgOf=el=>{for(let e=el;e;e=e.parentElement){const cs=getComputedStyle(e);if(cs.backgroundImage&&cs.backgroundImage!=='none'&&e!==document.body)return null;
      const c=L(cs.backgroundColor);if(c&&c.a>.9)return c}const v=getComputedStyle(document.documentElement).getPropertyValue('--bg2').trim();const h=v.replace('#','');return {r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16),a:1}};   // the darker end of the page background
  const vis=el=>{const r=el.getBoundingClientRect();const cs=getComputedStyle(el);return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>.6&&!el.closest('[hidden],.urx,.mean:not(.open)')};
  document.querySelectorAll('#view *,#title,.bnav button,.sheet *').forEach(el=>{
    const own=[...el.childNodes].filter(n=>n.nodeType===3&&n.data.trim()).map(n=>n.data.trim()).join(' ');
    if(own&&vis(el)&&!el.closest('button:disabled,.opt:disabled')){const cs=getComputedStyle(el),fg=L(cs.color),bg=bgOf(el);
      if(fg&&bg&&!/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(own)){const a=lum(fg),b=lum(bg),cr=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),px=parseFloat(cs.fontSize),bold=+cs.fontWeight>=700;
        const need=(px>=24||(px>=18.6&&bold))?3:4.5;if(cr<need-0.05)out.contrast.push(own.slice(0,40)+' '+cr.toFixed(2)+':1')}
      if(own.length>3&&/[A-Z]{3}/.test(own)&&!/[a-z]/.test(own)&&!/^[A-Z0-9 .:·/+-]+$/.test(own.replace(/[A-C][12]|XP|OK|SMS|URL/g,''))===false&&own.replace(/[^A-Za-z]/g,'').length>3&&!/^(XP|OK|A2|B1|B2|C1)$/.test(own))out.caps.push(own.slice(0,40))}
    if(el.matches('button,a,[role=switch]')&&vis(el)&&!el.matches('.lnk,a,.tw')){const r=el.getBoundingClientRect();if(r.width<43.5||r.height<43.5)out.small.push((el.className||el.tagName)+' '+Math.round(r.width)+'x'+Math.round(r.height)+' '+(el.textContent||el.getAttribute('aria-label')||'').trim().slice(0,20))}});
  return out}"""

with sync_playwright() as p:
    br = p.chromium.launch(executable_path=CHROME)
    problems = {}
    for dark in (False, True):
        for w in (320, 360, 600, 900):
            ctx = br.new_context(viewport={'width': w, 'height': 800}, color_scheme='dark' if dark else 'light')
            pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e, errs=errs: errs.append(str(e)))
            pg.add_init_script(NAT)
            pg.add_init_script('if(!sessionStorage.getItem("s")){sessionStorage.setItem("s",1);' + ''.join('localStorage.setItem(%s,%s);' % (json.dumps(k), json.dumps(v)) for k, v in SEED.items()) + '}')
            fb = FakeFirebase(); pg.route('**/*googleapis.com/**', fb.handle); pg.route('**/*goatcounter.com/**', lambda r: r.fulfill(status=200, body=''))
            pg.goto('file://' + TEST_APP); pg.wait_for_timeout(700)
            pg.evaluate("d=>{S.cfg.theme=d?'dark':'light';applyTheme()}", dark)
            for name, js in SCREENS:
                pg.evaluate(js); pg.wait_for_timeout(250)
                m = pg.evaluate(MEASURE)
                key = '%s %s %dpx' % (name, 'dark' if dark else 'light', w)
                if w == 360: pg.screenshot(path='%s/%s-%s.png' % (OUT, name, 'dark' if dark else 'light'), full_page=False)
                for kind in ('contrast', 'small', 'caps'):
                    for x in m[kind]: problems.setdefault(kind, {}).setdefault(x, set()).add(key)
                if m['wide']: problems.setdefault('wide', {}).setdefault(name, set()).add(key)
            check('no page errors (%s, %dpx)' % ('dark' if dark else 'light', w), not errs, errs)
            ctx.close()
    for kind, label in (('wide', 'no page scrolls sideways'), ('contrast', 'text contrast'), ('small', 'buttons at least 44 x 44 px'), ('caps', 'no labels in CAPITALS')):
        found = problems.get(kind, {})
        for x, where in list(found.items())[:25]: print('   %s  [%s%s]' % (x, sorted(where)[0], ' +%d' % (len(where) - 1) if len(where) > 1 else ''))
        check(label, not found, '%d problems' % len(found))
    br.close()
print('\n%d failed' % len(FAILS) if FAILS else '\nAll checks passed')
sys.exit(1 if FAILS else 0)
