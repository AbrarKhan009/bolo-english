"""Checks firebase/firestore.rules in the local Firestore emulator (no real data is touched).
Run (needs Java and internet once, to download the emulator):
  npx firebase-tools@15.39.0 emulators:exec --config firebase/firebase.json --only firestore --project demo-bolo "python3 tests/rules_emulator.py"
Tests a stranger, a cheater, a user without an account and huge data. Exits with code 1 if a check fails.
"""
import base64, datetime, json, sys, urllib.error, urllib.request

P = "demo-bolo"; HOST = "http://127.0.0.1:8085"
BASE = f"{HOST}/v1/projects/{P}/databases/(default)/documents"
ADMIN_UID = "ADMIN_UID_1"   # the same placeholder as in the rules (the real IDs are filled in before publishing)
fails = []
def check(n, c): print(("OK   " if c else "FAIL ") + n); c or fails.append(n)
def tok(uid, email=None, verified=False):
    b = lambda o: base64.urlsafe_b64encode(json.dumps(o).encode()).decode().rstrip("=")
    claims = {"sub": uid, "user_id": uid, "aud": P, "iss": f"https://securetoken.google.com/{P}", "iat": 1, "exp": 9999999999, "auth_time": 1}
    if email: claims.update(email=email, email_verified=verified)
    return b({"alg": "none", "typ": "JWT"}) + "." + b(claims) + "."
def req(method, url, body=None, token=None):
    r = urllib.request.Request(url, method=method, data=json.dumps(body).encode() if body is not None else None, headers={"Content-Type": "application/json"})
    if token: r.add_header("Authorization", "Bearer " + token)
    try:
        with urllib.request.urlopen(r) as f: return f.status
    except urllib.error.HTTPError as e: return e.code
def val(v):
    if isinstance(v, bool): return {"booleanValue": v}
    if isinstance(v, int): return {"integerValue": str(v)}
    if isinstance(v, datetime.datetime): return {"timestampValue": v.isoformat().replace("+00:00", "Z")}
    return {"stringValue": v}
def put(path, d, token): return req("PATCH", f"{BASE}/{path}", {"fields": {k: val(v) for k, v in d.items()}}, token)
now = lambda: datetime.datetime.now(datetime.timezone.utc)
def user(**x):
    d = {"name": "Ali", "email": "ali@x.com", "words": 12, "quizzes": 3, "avg": 80, "best": 90, "streak": 2, "days": 5, "level": "B1",
         "xp": 300, "saved": 4, "wrong": 1, "last": now(), "app": "2.7 / content 19", "data": json.dumps({"lw": ["w0-1"]})}
    d.update(x); return d
ALI, BOB, ANON = tok("ali", "ali@x.com", True), tok("bob", "bob@x.com", True), tok("anon1")
ADMIN = tok(ADMIN_UID, "dev@x.com", True)
FAKE_DEV = tok("eve", "engr.abrar096@gmail.com", True)   # someone with the developer's email but another account
req("DELETE", f"{HOST}/emulator/v1/projects/{P}/databases/(default)/documents")

# ---- users/{uid}
check("learner saves own progress", put("users/ali", user(), ALI) == 200)
check("learner reads own progress", req("GET", f"{BASE}/users/ali", token=ALI) == 200)
check("stranger can't read someone's progress", req("GET", f"{BASE}/users/ali", token=BOB) == 403)
check("no account: can't read", req("GET", f"{BASE}/users/ali") in (401, 403))
check("stranger can't write someone's progress", put("users/ali", user(email="bob@x.com"), BOB) == 403)
check("developer reads every learner", req("GET", f"{BASE}/users/ali", token=ADMIN) == 200)
check("developer lists learners", req("GET", f"{BASE}/users", token=ADMIN) == 200)
check("a learner can't list everyone", req("GET", f"{BASE}/users", token=ALI) == 403)
check("the developer's email on another account is not the developer", req("GET", f"{BASE}/users", token=FAKE_DEV) == 403)
check("HTML as 'words' (text instead of a number) refused", put("users/ali", user(words='<img src=x onerror=alert(1)>'), ALI) == 403)
check("unknown field refused", put("users/ali", dict(user(), evil="x"), ALI) == 403)
check("someone else's email refused", put("users/ali", user(email="boss@x.com"), ALI) == 403)
check("huge data (over 900 KB) refused", put("users/ali", user(data="x" * 950000), ALI) == 403)
check("negative numbers refused", put("users/ali", user(xp=-5), ALI) == 403)
check("'last' as text refused", put("users/ali", user(last="yesterday"), ALI) == 403)
check("old app version (content 17) fields still accepted", put("users/ali", user(), ALI) == 200)
check("stranger can't delete", req("DELETE", f"{BASE}/users/ali", token=BOB) == 403)
check("learner deletes own progress", req("DELETE", f"{BASE}/users/ali", token=ALI) == 200)

# ---- weekly/{week}/scores/{uid}
W = "weekly/2026-W52/scores/"
check("first result of the week saved", put(W + "ali", {"name": "Ali", "score": 1200, "correct": 9, "at": now()}, ALI) == 200)
check("signed-in learner reads the leaderboard", req("GET", f"{BASE}/weekly/2026-W52/scores", token=BOB) == 200)
check("no account: can't read the leaderboard", req("GET", f"{BASE}/weekly/2026-W52/scores") in (401, 403))
check("changing the name keeps the score: allowed", put(W + "ali", {"name": "Lion", "score": 1200, "correct": 9, "at": now()}, ALI) == 200)
check("raising the score later refused (first result counts)", put(W + "ali", {"name": "Lion", "score": 1500, "correct": 9, "at": now()}, ALI) == 403)
check("impossible score (over 3000) refused", put(W + "bob", {"name": "Bob", "score": 99999, "correct": 15, "at": now()}, BOB) == 403)
check("score with HTML refused", put(W + "bob", {"name": "Bob", "score": "<img src=x>", "correct": 15}, BOB) == 403)
check("more than 15 correct refused", put(W + "bob", {"name": "Bob", "score": 100, "correct": 40}, BOB) == 403)
check("very long name refused", put(W + "bob", {"name": "B" * 41, "score": 100, "correct": 1}, BOB) == 403)
check("writing someone else's entry refused", put(W + "ali", {"name": "Ali", "score": 0, "correct": 0}, BOB) == 403)
check("wrong week format refused", put("weekly/hack/scores/bob", {"name": "Bob", "score": 1, "correct": 1}, BOB) == 403)
check("stranger can't delete someone's entry", req("DELETE", f"{BASE}/{W}ali", token=BOB) == 403)
check("learner hides (deletes) own entry", req("DELETE", f"{BASE}/{W}ali", token=ALI) == 200)
check("developer can remove an entry", (put(W + "bob", {"name": "Bob", "score": 10, "correct": 1}, BOB), req("DELETE", f"{BASE}/{W}bob", token=ADMIN))[1] == 200)

# ---- feedback
def commit(writes, token): return req("POST", f"{BASE}:commit", {"writes": writes}, token)
T = lambda *f: [{"fieldPath": x, "setToServerValue": "REQUEST_TIME"} for x in f]
DN = lambda p: f"projects/{P}/databases/(default)/documents/{p}"
def send(uid, token, n, w=1, first=False, msg="The app is great"):
    meta = ({"update": {"name": DN("fbmeta/" + uid), "fields": {"n": val(1), "w": val(1)}}, "updateTransforms": T("start", "last")} if first
            else {"update": {"name": DN("fbmeta/" + uid), "fields": {"n": val(n)}}, "updateMask": {"fieldPaths": ["n"]}, "updateTransforms": T("last")})
    fb = {"update": {"name": DN(f"feedback/{uid}_{w}_{n}"), "fields": {"type": val("Suggestion"), "message": val(msg)}}, "updateTransforms": T("at"), "currentDocument": {"exists": False}}
    return commit([meta, fb], token)
check("learner without account (anonymous) sends feedback", send("anon1", ANON, 1, first=True) == 200)
check("second message right away refused (1 a minute)", send("anon1", ANON, 2) == 403)
check("feedback without account at all refused", send("x", None, 1, first=True) in (401, 403))
check("learner can't read feedback", req("GET", f"{BASE}/feedback/anon1_1_1", token=ANON) == 403)
check("developer reads feedback", req("GET", f"{BASE}/feedback/anon1_1_1", token=ADMIN) == 200)
check("message too long refused", send("ali", ALI, 1, first=True, msg="x" * 3001) == 403)
check("message without counter refused", commit([{"update": {"name": DN("feedback/bob_9_9"), "fields": {"type": val("x"), "message": val("hello there")}}, "updateTransforms": T("at")}], BOB) == 403)
# a minute later the next message is fine (move the counter back in time as the emulator owner)
req("PATCH", f"{BASE}/fbmeta/anon1", {"fields": {"n": val(1), "w": val(1), "start": val(now() - datetime.timedelta(minutes=5)), "last": val(now() - datetime.timedelta(minutes=2))}}, "owner")
check("a minute later the next message works", send("anon1", ANON, 2) == 200)
req("PATCH", f"{BASE}/fbmeta/anon1", {"fields": {"n": val(5), "w": val(1), "start": val(now() - datetime.timedelta(hours=1)), "last": val(now() - datetime.timedelta(minutes=2))}}, "owner")
check("a 6th message in 24 hours refused", send("anon1", ANON, 6) == 403)

# ---- everything else is closed
check("other collections closed", put("secret/x", {"a": 1}, ALI) == 403)
print("\n%d failed" % len(fails) if fails else "\nAll rules checks passed")
sys.exit(1 if fails else 0)
