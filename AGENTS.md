# For AI assistants (Claude, Codex) working on Bolo English

Read `DESIGN.md` first, then `AI_HANDOVER.md` ("Working now" and "Resume project").

- Reply to Abrar in English, short and clear. He writes Roman Urdu, English or Hindi script.
- Build and test first, then ask "Should I publish?". Never commit, push, publish or sign a release without a yes.
- Free services only (Firebase Spark plan, GitHub Pages). Ask before anything that costs money or can't be undone.
- Never read, show, log or commit keys or passwords. Both signing keys stay outside the repo.
- Never lose a learner's progress; old app versions on phones must keep working.
- Never test writes on the real Firebase project.
- After a small change run the tests for that change; run all tests before a release:
  `for t in tests/test_*.py; do python3 "$t" || echo "FAILED: $t"; done`, `node tools/lint.js`, `ruff check tests tools scripts`.
- Clone with Unix line endings (`git clone -c core.autocrlf=false …`), otherwise the CSP script hash breaks.
