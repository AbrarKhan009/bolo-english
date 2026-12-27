# Bolo English: design and code rules

## The app
- One page, plain JavaScript in `web/src/*.js`, joined in a fixed order by `scripts/build_web.py` into
  `docs/app/index.html` (over-the-air update) and `android/assets/index.html` (inside the APK).
- All state is in `S` (localStorage `eng-a2-proto-v3`). Every new field needs a default, must survive an upgrade
  from an old saved state, a reset, an account switch, saving and merging (`acct.js`: `snap`, `cleanCloud`, `mergeCloud`).
- **Ids are positions.** Words (`w3-12`), lessons, stories, situations, chats, tricks and writing tasks are saved by
  position. Only add at the end. `tests/ids.json` freezes them; `tests/test_content.py` fails if one moves.

## Look
1. One main action per screen, visible without scrolling.
2. English big and bold, Urdu help smaller under it.
3. Colours, sizes and shadows as CSS variables (`web/template.html`, `:root`), never a colour code in a component.
4. Never colour alone: right and wrong always also show ✓ and ✗.
5. Same thing, same look: `.pill` (main button), `.hcard` (row with icon and ›), `.card`, `.sheet` (bottom sheet).
6. Pop-ups are bottom sheets. Deleting always asks first; the safe choice is the first button.
7. An empty screen has one sentence and one button that helps.
8. Every screen works in light and dark, from 320 px to tablets (600 and 900 px), and without internet.
9. Sentence case everywhere (a small observer in `hub.js` turns old CAPITAL labels into sentence case).
10. Text contrast at least 4.5:1, buttons at least 44 × 44 px. `tests/test_design.py` measures all of this.

## Menu
Home (six tiles: Words · Grammar & tenses · Speak · Read & listen · Games · English Pro) · Practice · Saved · Me · Settings.
Hubs live in `hub.js`; a page opened from a hub goes back to it (`upHub()`).

## Rules for changes
- Fix a bug everywhere it happens and add a test that fails without the fix.
- Never test writes on the real Firebase project: the tests use a fake server (`tests/harness.py`) or the emulator.
- Pop-ups and updates never appear in the middle of a quiz or game (`later()` in `learn.js`).
- Every value from the cloud is cleaned (`cleanDoc`, `cleanCloud`) and every text is shown through `esc()`.
- Never build a CSS class name from content.
