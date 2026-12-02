<p align="center">
  <img src="docs/logo-180.png" width="110" alt="Bolo English logo">
</p>

<h1 align="center">Bolo English</h1>

<p align="center">
  <b>English seekhein, apni zubaan mein.</b><br>
  A free Android app that teaches English to Urdu and Roman Urdu speakers.
</p>

<p align="center">
  <a href="https://abrarkhan009.github.io/bolo-english/download/BoloEnglish.apk"><b>Download APK</b></a> ·
  <a href="https://abrarkhan009.github.io/bolo-english/">Project page</a> ·
  <a href="https://abrarkhan009.github.io/bolo-english/app/">Try in browser</a>
</p>

<p align="center">
  <img src="docs/screenshots/home.png" width="200" alt="Home screen">
  <img src="docs/screenshots/lesson.png" width="200" alt="Tense lesson">
  <img src="docs/screenshots/quiz.png" width="200" alt="Quiz with explanation">
  <img src="docs/screenshots/dark.png" width="200" alt="Dark mode">
</p>

## Why

Millions of Urdu speakers know some English but struggle with grammar rules, word meanings and the confidence to speak. Most learning apps explain everything in English only. **Bolo English** explains every rule, example and mistake in **Roman Urdu and English**, and links grammar to patterns learners already know from Urdu (for example *"ta hai, raha hai, chuka hai"* for the present tenses).

## Features

- **3,010 vocabulary words** in 38 categories: Urdu script, Roman Urdu, synonyms, opposites and an example sentence for each. Learned words disappear and new ones take their place; a daily goal of 5 to 20 new words.
- **12 tenses** with "when to use", formulas (positive, negative, question), Roman Urdu examples, common mistakes and a quiz for each.
- **8 parts of speech** (noun to interjection), plus articles, prepositions, active/passive voice and direct/indirect speech.
- **Quizzes with explanations**: every answer explains why it is right or wrong, in Roman Urdu and English. Wrong answers and starred questions are saved for review.
- **Progress**: words learned, quizzes taken, average score and a daily streak.
- **Sound and feel**: correct, wrong and lesson-complete sounds synthesised with the Web Audio API (no audio files), confetti and optional vibration.
- **Urdu help levels**: *Full* (default, everything in Roman Urdu and English) or *Some* (lessons, hints and explanations in English, with Urdu meanings one tap away). Learners who are doing well get a gentle suggestion to try *Some*.
- **Settings**: light, dark or system theme, text size, Urdu help level, quiz length, Urdu script on/off and progress reset.
- **Accounts and online progress**: sign in with Google, email or just a username. Progress is saved to Firestore automatically and restored on any phone. The developer sees a *Learner progress* overview of everyone who signed in (users are told this when they sign in).
- **In-app feedback** that is emailed to the developer.
- **Works offline** and **updates itself** (see below).

## Over-the-air updates

The app does not need the Play Store to stay up to date.

```
 App starts ──► GET docs/version.json (GitHub Pages)
                 │
                 ├─ newer content? ──► download docs/app/index.html
                 │                      validate (version tag, size, </html>)
                 │                      save to private storage ──► "Restart" banner
                 │
                 └─ newer APK? ───────► "New version available" banner
                                        └─► docs/download/BoloEnglish.apk
```

- Lessons, words, design and bug fixes ship as **content updates** that apply without reinstalling.
- Content is always loaded with the same base URL, so **saved progress is kept** across updates.
- Each content build declares the minimum APK it needs (`min-apk`), so an old APK never loads content it cannot run.
- If the download fails or is invalid, the app keeps using the copy bundled in the APK.

## How it's built

| Part | Tech |
|---|---|
| App UI | Single-page app in plain HTML, CSS and JavaScript (no framework) |
| Android shell | Java `WebView` activity with a small JavaScript bridge (theme, updates, links) |
| Build | `aapt`, `javac`, `d8/dx`, `zipalign`, `apksigner`: no Gradle needed |
| Updates | GitHub Pages (`docs/`) for content, `version.json` and the APK download |
| Feedback | Web3Forms API |
| Icon | Adaptive icon (separate background and foreground layers) |

```
bolo-english/
├── web/
│   ├── template.html        # page shell, styles
│   └── src/                 # lessons, quizzes, 3,000 words, app logic
├── android/
│   ├── AndroidManifest.xml
│   ├── res/                 # adaptive icon, strings
│   ├── src/.../MainActivity.java
│   └── build.sh             # build + sign the APK
├── docs/                    # GitHub Pages site
│   ├── index.html           # project page
│   ├── app/index.html       # latest app content (OTA)
│   ├── download/            # latest APK
│   └── version.json         # what installed apps check
├── scripts/build_web.py     # assembles web/src into the app
└── release.json             # version numbers for the next release
```

## Releasing an update

1. Make changes in `web/src/` (or `android/` for native changes).
2. In `release.json`, increase `content.version`. If you changed anything in `android/`, also increase `apk.code`, `apk.name` and set `content.minApk` to the new `apk.code`.
3. Run `python3 scripts/build_web.py`.
4. For a new APK: `KEYSTORE=... KEY_ALIAS=... KEY_PASS=... ./android/build.sh`, then copy `dist/BoloEnglish.apk` to `docs/download/BoloEnglish.apk`.
5. Commit and push. GitHub Pages publishes `docs/`, and installed apps pick up the update on their next launch.

The signing key is **not** stored in this repository. Keep it safe: every future APK must be signed with the same key.

## Author

**Muhammad Abrar Khan**, MSc Embedded Systems (TU Chemnitz)
[LinkedIn](https://www.linkedin.com/in/abrar-khan-35b456b0) · [GitHub](https://github.com/AbrarKhan009)

Feedback and suggestions are welcome through the app (Settings → Feedback) or GitHub issues.
