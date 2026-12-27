#!/usr/bin/env python3
"""Talk-back chats: the answer checker with many real answers (right and wrong), a whole chat by typing and by voice,
follow-up questions, "repeat", Urdu answers, microphone problems (never a mistake) and the summary.
Also: every model answer of every chat must pass its own check. Exits with code 1 if a check fails."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *  # noqa: F401,F403

def chk(pg, chat, turn, said): return pg.evaluate("([c,t,s])=>{const i=TALK.findIndex(x=>x.id===c);const r=talkCheck(TALK[i].turns[t],s);return [r.ok,r.why||'',r.name||'',r.alt||'',r.tips]}", [chat, turn, said])

CASES = [  # chat, turn, answer, should fit, why (when not)
 ('meet', 0, 'My name is Ali', True, ''), ('meet', 0, "I'm Sana Malik", True, ''), ('meet', 0, 'Ahmed', True, ''), ('meet', 0, 'mera naam Ali hai', False, 'urdu'),
 ('meet', 0, 'میرا نام علی ہے', False, 'urdu'), ('meet', 0, 'sorry can you repeat', False, 'repeat'), ('meet', 0, 'pardon', False, 'repeat'), ('meet', 0, "I don't know", False, 'help'),
 ('meet', 1, "I'm from Pakistan", True, ''), ('meet', 1, 'I live in Dubai', True, ''), ('meet', 1, 'Lahore', False, 'unclear'),
 ('meet', 4, 'since two years', True, ''), ('meet', 4, 'for 6 months', True, ''), ('meet', 4, 'banana', False, 'unclear'),
 ('meet', 5, 'thank you bye', True, ''), ('meet', 5, 'see you', True, ''),
 ('doctor', 0, 'I have a headache', True, ''), ('doctor', 0, 'my stomach hurts', True, ''), ('doctor', 0, 'I have a headace', True, ''),   # one typo is fine
 ('doctor', 0, 'yes', False, 'unclear'), ('doctor', 1, 'since monday', True, ''), ('doctor', 1, 'for three days', True, ''),
 ('doctor', 2, "no I don't", True, ''), ('doctor', 2, 'nahi', False, 'unclear'),
 ('bank', 2, "I'm not sure what is the difference", True, ''), ('bank', 4, 'it is 0300 1234567', True, ''), ('bank', 4, 'oh three double oh one two three', True, ''), ('bank', 4, 'yes', False, 'unclear'),
 ('airport', 2, 'just one', True, ''), ('airport', 2, '2 bags', True, ''), ('airport', 4, 'window please', True, ''), ('airport', 4, 'aisle', True, ''),
 ('food', 0, 'table for two please', True, ''), ('food', 4, 'it was too salty', True, ''),
 ('phone', 2, 'K for kilo H for hotel', True, ''), ('phone', 3, "sorry I can't on Thursday", True, ''),
 ('directions', 2, 'go straight and turn left at the lights', True, ''), ('directions', 2, 'turn right', False, 'unclear'),
 ('interview', 0, 'my name is Ali I studied business and I worked in sales', True, ''), ('interview', 0, 'hello', False, 'unclear'),
 ('leave', 2, 'my brother is getting married', True, ''),
]
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=CHROME)
    pg = phone(br, FakeFirebase())
    bad = []
    for c, t, said, ok, why in CASES:
        r = chk(pg, c, t, said)
        if r[0] != ok or (not ok and why and r[1] != why): bad.append((c, t, said, r))
    for x in bad: print('   ', x)
    check('checker: %d real answers judged right' % len(CASES), not bad)
    check('name is taken from the answer', chk(pg, 'meet', 0, 'my name is ali raza')[2] == 'Ali Raza' and chk(pg, 'meet', 0, "I'm Sana")[2] == 'Sana')
    check('other reply for a special answer', 'difference' not in chk(pg, 'bank', 2, 'a current account please')[3] and 'interest' in chk(pg, 'bank', 2, 'what is the difference')[3])
    check('typical mistakes give a tip', any('for two years' in x for x in chk(pg, 'meet', 4, 'since two years')[4]) and any('told me' in x for x in chk(pg, 'interview', 0, 'my manager said me to apply for this job last year')[4]))
    models = pg.evaluate("()=>{const b=[];TALK.forEach(c=>c.turns.forEach((t,i)=>t[1].forEach(x=>{if(!talkCheck(t,x).ok)b.push(c.id+' '+i+': '+x)})));return b}")
    for x in models: print('   idea fails its own check:', x)
    check('every idea of every chat passes its own check', not models)
    check('every chat has 5 or 6 questions and an icon', pg.evaluate("TALK.every(c=>c.turns.length>=5&&c.turns.length<=6&&c.icon&&c.goal)"))

    # a whole chat by typing, with a follow-up question, "repeat" and an Urdu answer
    pg.evaluate("()=>talkOpen(TALK.findIndex(x=>x.id==='meet'))"); pg.wait_for_timeout(300)
    def send(t): pg.fill('#tkx', t); pg.click('[data-tk="send"]'); pg.wait_for_timeout(150)
    send('mera naam Ali hai'); check('Urdu answer: asked in English, please', 'In English, please' in pg.inner_text('.tklog'))
    send('pardon'); check('"pardon": the question is asked again', pg.inner_text('.tklog').count("What's your name?") >= 2)
    send('My name is Ali'); check('name used in the reply', 'Nice to meet you, Ali!' in pg.inner_text('.tklog'))
    send("I'm from Pakistan"); send('student'); check('short answer: one follow-up question', 'Tell me a little more' in pg.inner_text('.tklog'))
    send('yes I like it a lot'); send('I like playing cricket'); send('since two years'); send('bye')
    done = pg.evaluate('tk.done'); check('chat finished with a summary', done and 'Model answers' in pg.inner_text('#view'))
    check('summary has the tip about for/since', 'for two years' in pg.inner_text('#view'))
    check('progress saved (best and XP)', pg.evaluate("S.tkd[TALK.findIndex(x=>x.id==='meet')]") >= 1 and pg.evaluate('(S.xp||{}).t') >= 15)
    # by voice: the phone's guesses, the first that fits counts; microphone problems are not mistakes
    pg.evaluate("()=>talkOpen(TALK.findIndex(x=>x.id==='doctor'))"); pg.wait_for_timeout(200)
    pg.evaluate("()=>{tk.mic=true;window.onSpeech(JSON.stringify(['I have a head egg','I have a headache']))}"); pg.wait_for_timeout(150)
    check('voice: the guess that fits is used', 'I have a headache' in pg.inner_text('.tklog') and pg.evaluate('tk.i') == 1)
    pg.evaluate("()=>{tk.mic=true;window.onSpeechErr('7')}"); pg.wait_for_timeout(150)
    check('microphone problem is not counted as a mistake', pg.evaluate('tk.tries') == 0 and pg.evaluate('tk.i') == 1)
    pg.fill('#tkx', 'banana'); pg.click('[data-tk="send"]'); pg.fill('#tkx', 'banana'); pg.click('[data-tk="send"]'); pg.wait_for_timeout(150)
    check('two wrong answers: the ideas open', pg.query_selector('.tkid') is not None)
    check('situation page links to its chat', (pg.evaluate("()=>sitShow(1)"), pg.query_selector('[data-tk^="open:"]') is not None)[1])
    check('no page errors', not pg.errs, pg.errs)
    br.close()
print('\n%d failed' % len(FAILS) if FAILS else '\nAll checks passed')
sys.exit(1 if FAILS else 0)
