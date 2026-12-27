#!/usr/bin/env python3
"""Signs the content update docs/app/index.html -> docs/app/index.html.sig (run before every publish).

The Android app (2.8 and newer) only uses a downloaded update when this signature is valid (Safety.java).
Private key: BOLO_CONTENT_KEY (path), default ~/.boloenglish/content-sign-key.pem. Keep it OUTSIDE the repo;
never commit or share it, and keep an offline backup. The script checks the new signature with the public key
built into the app. Usage: python3 tools/sign_content.py [file]   (default docs/app/index.html)"""
import base64, os, pathlib, re, shutil, subprocess, sys, tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
KEY = pathlib.Path(os.environ.get("BOLO_CONTENT_KEY") or pathlib.Path.home() / ".boloenglish" / "content-sign-key.pem")

def openssl():
    for c in [shutil.which("openssl"), r"C:\Program Files\Git\usr\bin\openssl.exe", r"C:\Program Files\Git\mingw64\bin\openssl.exe"]:
        if c and pathlib.Path(c).exists(): return c
    sys.exit("openssl not found")

def app_public_key():
    src = (ROOT / "android/src/com/abrar/englishpractice/Safety.java").read_text(encoding="utf-8")
    b64 = re.search(r'CONTENT_KEY =\s*"([A-Za-z0-9+/=]+)"', src).group(1)
    return "-----BEGIN PUBLIC KEY-----\n" + "\n".join(b64[i:i + 64] for i in range(0, len(b64), 64)) + "\n-----END PUBLIC KEY-----\n"

def main():
    target = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "docs/app/index.html"
    if not KEY.exists(): sys.exit(f"Signing key not found: {KEY}\n(set BOLO_CONTENT_KEY to its path)")
    if target == ROOT / "docs/app/index.html":   # sign only what the reviewed source builds to
        before = target.read_bytes()
        subprocess.run([sys.executable, str(ROOT / "scripts/build_web.py")], check=True, cwd=ROOT, capture_output=True)
        if target.read_bytes() != before: sys.exit("docs/app/index.html was not the build of this source (now rebuilt). Check it, then sign again. Nothing signed.")
    ssl = openssl()
    with tempfile.TemporaryDirectory() as t:
        sig, pub = pathlib.Path(t) / "sig.der", pathlib.Path(t) / "pub.pem"
        subprocess.run([ssl, "dgst", "-sha256", "-sign", str(KEY), "-out", str(sig), str(target)], check=True, capture_output=True)
        pub.write_text(app_public_key(), encoding="ascii")
        v = subprocess.run([ssl, "dgst", "-sha256", "-verify", str(pub), "-signature", str(sig), str(target)], capture_output=True, text=True)
        if "Verified OK" not in v.stdout: sys.exit("The key does not match the public key in the app (Safety.java). Nothing written.")
        out = target.with_name(target.name + ".sig")
        out.write_text(base64.b64encode(sig.read_bytes()).decode() + "\n", encoding="ascii", newline="\n")
    print(f"signed {target.name} -> {out.name} (checked with the app's public key)")

if __name__ == "__main__":
    main()
