# Handover

## Working now
Nobody. Last change: content v18 and APK 2.8 (December 2026).

## Resume project
- Content v18: safe online progress (merge before save, owner per phone), privacy tools, new home and menu,
  welcome, one mistakes list, streak/badges/levels, talk-back chats, listening trainer, more stories, games,
  tricks, writing, English at work, exam practice.
- APK 2.8 (code 19): signed content updates, no file access in the WebView, dictionary through the app,
  sign-in token in the Android key store, "Download my data" share, phone text size, no backups.
- Release steps: README → "How to release". Sign every content update with `tools/sign_content.py`.
- Database rules: `firebase/firestore.rules`. Publish them in the Firebase console only after most phones have
  content v18, and with the two developer user IDs filled in (also `ADMIN_UIDS` in `web/src/acct.js`).
- Ideas not done yet: Google sign-in with the code flow (needs a return page on Firebase Hosting),
  offline voices, an "English only" Urdu help level.
