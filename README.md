<p align="center">
  <img src="docs/logo-180.png" width="110" alt="Bolo English logo">
</p>

<h1 align="center">Bolo English</h1>

<p align="center">
  <b>English seekhein, apni zubaan mein.</b><br>
  A free Android app that teaches English to Urdu and Roman Urdu speakers — every rule, example and mistake explained in Roman Urdu and English — plus an English-only <b>English Pro</b> section with a level test (A2–C1), a weekly challenge with a leaderboard and listening practice. Also: smart review, daily missions, real-life dialogues, graded stories, speaking practice and a 26,000-word offline dictionary.
</p>

<p align="center">
  <a href="https://abrarkhan009.github.io/bolo-english/download/BoloEnglish.apk"><img alt="Download APK" src="https://img.shields.io/badge/Download-Android%20APK-1F7A4D?style=for-the-badge&logo=android&logoColor=white"></a>
  <a href="https://abrarkhan009.github.io/bolo-english/app/"><img alt="Try in browser" src="https://img.shields.io/badge/Try%20it-in%20your%20browser-F2B705?style=for-the-badge"></a>
  <a href="https://abrarkhan009.github.io/bolo-english/"><img alt="Website" src="https://img.shields.io/badge/Website-GitHub%20Pages-2563EB?style=for-the-badge"></a>
  <img alt="Version" src="https://img.shields.io/badge/version-2.7-6B7280?style=for-the-badge">
</p>

<p align="center">
  <img src="docs/screenshots/home.png?v=27" width="190" alt="Home">&nbsp;
  <img src="docs/screenshots/pro.png?v=27" width="190" alt="English Pro">&nbsp;
  <img src="docs/screenshots/listening.png?v=27" width="190" alt="Listening">&nbsp;
  <img src="docs/screenshots/speaking.png?v=27" width="190" alt="Speaking practice"><br>
  <img src="docs/screenshots/story.png?v=27" width="190" alt="Reading stories">&nbsp;
  <img src="docs/screenshots/situation.png?v=27" width="190" alt="Real-life English">&nbsp;
  <img src="docs/screenshots/dictionary.png?v=27" width="190" alt="Offline dictionary">&nbsp;
  <img src="docs/screenshots/review.png?v=27" width="190" alt="Smart review"><br>
  <img src="docs/screenshots/lesson.png?v=27" width="190" alt="Tense lesson">&nbsp;
  <img src="docs/screenshots/quiz.png?v=27" width="190" alt="Quiz with explanation">&nbsp;
  <img src="docs/screenshots/words.png?v=27" width="190" alt="Vocabulary">&nbsp;
  <img src="docs/screenshots/dark.png?v=27" width="190" alt="Dark mode">
</p>

---

## 💡 Why

Millions of Urdu speakers know some English but struggle with grammar rules, word meanings and the confidence to speak. Most learning apps explain everything in English only. **Bolo English** explains every rule, example and mistake in **Roman Urdu and English**, and links grammar to patterns learners already know from Urdu (for example *"ta hai, raha hai, chuka hai"* for the present tenses).

## ✨ Features

| | |
|---|---|
| 📚 **3,010 words** | 38 categories with Urdu script, Roman Urdu, synonyms, opposites and an example sentence; learned words disappear, daily goal of 5–20 new words |
| ⏱ **12 tenses** | "When to use", formulas (positive, negative, question), Roman Urdu examples, common mistakes and a quiz for each |
| 🧩 **Grammar** | 8 parts of speech, plus articles, prepositions, active/passive voice and direct/indirect speech |
| ✅ **Quizzes that teach** | Every answer explains why it is right or wrong, in Roman Urdu and English; wrong and starred questions are saved for review |
| 🚀 **English Pro** | English-only section for intermediate and advanced learners: **level test A2–C1** (32 questions, new questions first), **weekly challenge** with a **leaderboard**, practice by level, a timer on every question and a **My mistakes** list |
| 🎧 **Listening & dictation** | 60 dialogues and announcements read by a man's and a woman's voice (phone text-to-speech), plus 60 listen-and-type sentences with Roman Urdu meanings |
| 💬 **Explanations** | Every English Pro answer explains *why* it is right and the others are wrong, with a Roman Urdu translation |
| 🔁 **Smart review** | Spaced repetition: learned words come back after 1, 3, 7, 21 and 60 days until they are mastered |
| 🎯 **Daily mission & XP** | Learn today's words, review what's due and earn 50 XP — XP for every word, review, quiz and story |
| 💬 **Real-life English** | 8 situations (job interview, doctor, bank, airport, phone call…) with two-voice dialogues, key phrases in Roman Urdu and a quiz |
| 📖 **Reading stories** | Graded stories A2–C1 — tap any word for its meaning, listen, Roman Urdu summary and 3 questions |
| 🎤 **Speaking practice** | Read sentences aloud; Android speech recognition shows which words were understood (APK 2.7+) |
| 🔔 **Daily reminder** | Optional notification at a time you choose (APK 2.7+) |
| 📖 **Offline dictionary** | 26,000+ English words with English definitions, examples and synonyms (WordNet 3.1, © Princeton University), plus the app's 3,010 words with Urdu |
| 📈 **Progress** | Words learned, quizzes taken, average score and a daily streak |
| 🔊 **Sound & feel** | Correct, wrong and lesson-complete sounds made with the Web Audio API (no audio files), 🔊 pronunciation on every word and example, confetti and optional vibration |
| 🗣 **Urdu help levels** | *Full* (everything in Roman Urdu and English) or *Some* (English first, Urdu one tap away) — good learners get a gentle nudge to try *Some* |
| ⚙️ **Settings** | Light, dark or system theme, text size, Urdu help level, quiz length, Urdu script on/off, progress reset |
| ☁️ **Accounts & online progress** | Sign in with Google, email or a username — progress saves online automatically and comes back on any phone |
| ✉️ **In-app feedback** | Feedback is emailed straight to the developer |
| 📴 **Offline & self-updating** | Works without internet; new lessons arrive over the air from GitHub Pages — no Play Store needed |

## 🔄 How updates work

```mermaid
flowchart LR
    A[App starts] --> B{Fetch version.json<br/>GitHub Pages}
    B -->|content.version newer<br/>and minApk ≤ installed| C[Download app/index.html]
    C --> D{Valid?<br/>version tag · size · &lt;/html&gt;}
    D -->|yes| E[Save to private storage]
    E --> F[Banner: Restart to update]
    D -->|no| G[Keep bundled content]
    B -->|apk.code newer| H[Banner: New version → Download APK]
    B -->|offline / error| G
```

- Lessons, words, design and bug fixes ship as **content updates** that apply without reinstalling.
- Content always loads from the same base URL, so **saved progress is kept** across updates.
- Each content build declares the minimum APK it needs (`minApk`), so an old APK never loads content it cannot run.
- If the download fails or is invalid, the app keeps using the copy bundled in the APK.

## ☁️ Accounts and online progress

- **Firebase Auth + Firestore over REST** straight from the WebView — no Firebase SDK, no Gradle.
- Sign in with **Google** (Chrome Custom Tab → `docs/auth/` page → `boloenglish://auth` back into the app), **email**, or a **username** (stored as a hidden `name@users.boloenglish.app` address).
- Progress is saved **automatically** a few seconds after each change and restored on a new phone.
- One document per learner at `users/{uid}`. Security rules: learners can only read and write their own document; the developer's verified emails can read all of them.
- A **Learner progress** page (developer only) shows everyone who signed in — learners are told this when they sign in.

```mermaid
flowchart LR
    A[App] -- email / username --> B[Firebase Auth REST]
    A -- Google --> C[Custom Tab: Google sign-in] --> D[GitHub Pages /auth] -- boloenglish://auth --> A
    A -- id_token --> B
    B -- ID token --> A
    A -- auto-save / restore --> E[(Firestore users/uid)]
    F[Developer: Learner progress] -- verified admin email --> E
```

## 🚀 English Pro

| | |
|---|---|
| **Level test** | 32 questions, 8 each at A2, B1, B2 and C1 (grammar, listening, listen & type). Your level is the highest one where you score at least 60% and every level below it too. Results by level and by skill. |
| **Weekly challenge** | 15 questions chosen from a seed of the ISO week, so everyone gets the same set. 100 points per correct answer plus a speed bonus; the first try of the week goes to the leaderboard (`weekly/{week}/scores/{uid}` in Firestore). |
| **Practice** | Fill the blanks (120), listening (60) and listen & type (60), filterable by level. New questions are shown first; once all are done the oldest come back. |
| **Timer** | 30 s for grammar (40 s at C1), 75 s for audio questions. It keeps running in the background, so there is no time to look answers up. |
| **My mistakes** | Every wrong answer is saved with its explanation and Roman Urdu meaning, and leaves the list once answered correctly. |
| **Voices** | Native Android `TextToSpeech` through the JS bridge, picking a female and a male English voice for dialogues (falls back to two pitches). |

## 🛠 Tech stack

| Layer | Technology |
|---|---|
| App | Single-page app in plain **HTML, CSS and JavaScript** (no framework) |
| Android | **Java WebView** shell with a small JS bridge (theme, updates, links, Google sign-in, text-to-speech, speech recognition, daily reminders via `AlarmManager`) |
| Build | `aapt`, `javac`, `d8/dx`, `zipalign`, `apksigner` — **no Gradle** |
| Target | `minSdk 21` (Android 5.0) · `targetSdk 34` · adaptive launcher icon |
| Sound | **Web Audio API** for effects, Android **TextToSpeech** for speech |
| Hosting | **GitHub Pages** (`docs/`) for the project page, web version, APK and `version.json` |
| Accounts | **Firebase Auth + Firestore** via REST (`identitytoolkit`, `securetoken`, `firestore.googleapis.com`) |
| Feedback | **Web3Forms** API |
| Analytics | **GoatCounter** — anonymous and cookie-free |

## 📁 Project structure

```
bolo-english/
├── web/
│   ├── template.html        # page shell, styles
│   └── src/
│       ├── app.js           # navigation, quiz engine, settings, sounds, OTA hooks
│       ├── acct.js          # accounts, online progress, learner page (Firebase REST)
│       ├── pro.js, prox.js  # English Pro questions, explanations and Roman Urdu
│       ├── proapp.js        # English Pro: level test, weekly challenge, leaderboard, audio
│       ├── en.js, pos.js    # tenses and parts of speech
│       └── vocab*.js, vb*.js# 3,000+ words
├── android/
│   ├── AndroidManifest.xml
│   ├── res/                 # adaptive icon, strings
│   ├── src/.../MainActivity.java
│   └── build.sh             # build + sign the APK
├── docs/                    # GitHub Pages
│   ├── index.html           # project page
│   ├── app/index.html       # latest app content (OTA)
│   ├── auth/                # Google sign-in redirect page
│   ├── download/            # latest APK
│   ├── screenshots/
│   └── version.json         # what installed apps check
├── scripts/build_web.py     # assembles web/src into the app
└── release.json             # version numbers for the next release
```

## 🚀 How to release

```bash
# 1. Edit web/src/ (or android/ for native changes)

# 2. In release.json: bump content.version
#    Native change? also bump apk.code + apk.name and set content.minApk = apk.code

# 3. Build the app content
python3 scripts/build_web.py

# 4. New APK only
KEYSTORE=... KEY_ALIAS=... KEY_PASS=... ./android/build.sh
cp dist/BoloEnglish.apk docs/download/BoloEnglish.apk

# 5. Commit and push — GitHub Pages publishes docs/, phones update on next launch
```

> The signing key is **never** stored in this repository. Every future APK must be signed with the same key.

## 👤 Author

**Muhammad Abrar Khan** — MSc Embedded Systems, TU Chemnitz

[![LinkedIn](https://img.shields.io/badge/LinkedIn-abrar--khan-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/abrar-khan-35b456b0)
[![GitHub](https://img.shields.io/badge/GitHub-AbrarKhan009-181717?logo=github)](https://github.com/AbrarKhan009)
[![Email](https://img.shields.io/badge/Email-engr.abrar096%40gmail.com-EA4335?logo=gmail&logoColor=white)](mailto:engr.abrar096@gmail.com)

Also by me: **[Deutsch Daily](https://github.com/AbrarKhan009/deutsch-daily)** — learn German from A1 to B1 · **[Habit Tracker](https://github.com/AbrarKhan009/Habit-Tracker)** — namaz, qaza and daily habits.

---

<sub>Feedback and suggestions are welcome through the app (Settings → Feedback) or GitHub issues.</sub>
