package com.abrar.englishpractice;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.os.SystemClock;
import android.os.Handler;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.content.pm.PackageManager;
import org.json.JSONArray;
import org.json.JSONObject;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.Locale;
import android.view.View;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.SecureRandom;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Bolo English: a WebView shell around a single-page learning app.
 *
 * Over-the-air (OTA) updates: on start the app fetches docs/version.json from GitHub Pages.
 *  - If a newer content version exists (and this APK is new enough), it downloads the new
 *    index.html, validates it, stores it in private storage and offers a restart.
 *  - If a newer APK exists, the page shows a "new version available" banner.
 * Content is always loaded with the same base URL, so saved progress (localStorage) is kept.
 */
public class MainActivity extends Activity {
    // Google sign-in: the browser opens Google's account picker, Google returns to our
    // GitHub Pages /auth/ page, and that page hands the ID token back via boloenglish://auth
    static final String G_CLIENT = "147337014640-40ikj8cg2puc440pcs8miaf7m9iudmgo.apps.googleusercontent.com";
    static final String G_REDIRECT = "https://abrarkhan009.github.io/bolo-english/auth/";
    private String pendingAuthJs = null;
    // Text to speech for listening practice and word audio
    // Speech recognition for speaking practice
    private SpeechRecognizer recognizer;
    private static final int REQ_MIC = 7, REQ_NOTIF = 8;
    private void speechErr(String code) { js("window.onSpeechErr && window.onSpeechErr(" + JSONObject.quote(code) + ")"); }
    private void startListening() {
        if (Build.VERSION.SDK_INT >= 23 && checkSelfPermission("android.permission.RECORD_AUDIO") != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{"android.permission.RECORD_AUDIO"}, REQ_MIC); return;
        }
        if (!SpeechRecognizer.isRecognitionAvailable(this)) { speechErr("unavailable"); return; }
        micRetries = 0;
        if (tts != null) try { tts.stop(); } catch (Exception e) {}
        // give the audio system a moment (TTS / previous session) before opening the mic
        new Handler().postDelayed(new Runnable() { public void run() { openMic(); } }, 250);
    }
    private int micRetries = 0;
    private long micStartAt = 0;
    private void openMic() {
        try {
            if (recognizer != null) { try { recognizer.cancel(); recognizer.destroy(); } catch (Exception e) {} recognizer = null; }
            recognizer = SpeechRecognizer.createSpeechRecognizer(this);
            micStartAt = SystemClock.elapsedRealtime();
            recognizer.setRecognitionListener(new RecognitionListener() {
                public void onReadyForSpeech(Bundle b) {}
                public void onBeginningOfSpeech() {}
                public void onRmsChanged(float v) {}
                public void onBufferReceived(byte[] b) {}
                public void onEndOfSpeech() {}
                public void onError(int error) {
                    long dt = SystemClock.elapsedRealtime() - micStartAt;
                    // 5 = client, 8 = busy, 11 = server disconnected: usually the recognizer was not ready yet.
                    // Errors within the first second (before the user could speak) are retried silently too.
                    boolean early = dt < 1200 && error != SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS;
                    if ((error == 5 || error == 8 || error == 11 || early) && micRetries < 2) {
                        micRetries++;
                        new Handler().postDelayed(new Runnable() { public void run() { openMic(); } }, 450);
                        return;
                    }
                    speechErr(String.valueOf(error));
                }
                public void onResults(Bundle r) {
                    java.util.ArrayList<String> list = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    JSONArray arr = new JSONArray();
                    if (list != null) for (String x : list) arr.put(x);
                    js("window.onSpeech && window.onSpeech(" + JSONObject.quote(arr.toString()) + ")");
                }
                public void onPartialResults(Bundle b) {}
                public void onEvent(int t, Bundle b) {}
            });
            Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-US");
            i.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
            recognizer.startListening(i);
        } catch (Exception e) { speechErr("unavailable"); }
    }
    private int pendingRemH = -2;
    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        boolean ok = res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED;
        if (code == REQ_MIC) { if (ok) startListening(); else speechErr("perm"); }
        if (code == REQ_NOTIF && pendingRemH >= -1) { ReminderReceiver.schedule(this, pendingRemH, 0); pendingRemH = -2;
            if (!ok) js("window.toast && toast('Please allow notifications for Bolo English in phone settings.')"); }
    }
    private TextToSpeech tts;
    private volatile String ttsStatus = "init";
    private Voice vWoman, vMan, vDefault;
    private boolean voicesPicked = false, voicesGendered = false;
    private static boolean hasAny(String n, String[] keys) { for (String k : keys) if (n.contains(k)) return true; return false; }
    private Voice findVoice(List<Voice> list, String[] keys, String[] avoid) {
        Voice best = null; int bestScore = -1;
        for (Voice v : list) {
            String n = v.getName().toLowerCase(Locale.US);
            if (!hasAny(n, keys) || (avoid != null && hasAny(n, avoid))) continue;
            int sc = 0;
            if (!v.isNetworkConnectionRequired()) sc += 4;
            if ("US".equals(v.getLocale().getCountry())) sc += 2;
            if (sc > bestScore) { best = v; bestScore = sc; }
        }
        return best;
    }
    private void pickVoices() {
        voicesPicked = true;
        try {
            vDefault = tts.getVoice();
            Set<Voice> all = tts.getVoices();
            if (all == null) return;
            List<Voice> en = new ArrayList<Voice>();
            for (Voice v : all) {
                if (v.getLocale() == null || !"en".equals(v.getLocale().getLanguage())) continue;
                Set<String> f = v.getFeatures();
                if (f != null && f.contains("notInstalled")) continue;
                en.add(v);
            }
            // Known Google TTS voice codes (female / male) plus generic name hints
            String[] fem = {"female", "-sfg", "-tpf", "-iob", "-iog", "-tpc", "-gba", "-fis", "-cxx", "-tpg"};
            String[] mal = {"-iom", "-iol", "-tpd", "-rjs", "-gbd", "-gbc", "-gbb", "-tpe"};
            vWoman = findVoice(en, fem, null);
            vMan = findVoice(en, mal, null);
            if (vMan == null) vMan = findVoice(en, new String[]{"male"}, new String[]{"female"});
            voicesGendered = vWoman != null && vMan != null && !vWoman.getName().equals(vMan.getName());
        } catch (Exception e) { voicesGendered = false; }
    }
    private void initTts() {
        try {
            tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
                public void onInit(int status) {
                    if (status != TextToSpeech.SUCCESS || tts == null) { ttsStatus = "error"; return; }
                    int r = tts.setLanguage(Locale.US);
                    if (r < 0) r = tts.setLanguage(Locale.UK);
                    if (r < 0) r = tts.setLanguage(Locale.ENGLISH);
                    ttsStatus = r < 0 ? "nolang" : "ok";
                    tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                        public void onStart(String id) {}
                        public void onDone(String id) { ttsDone(id); }
                        public void onError(String id) { ttsDone(id); }
                    });
                }
            });
        } catch (Exception e) { ttsStatus = "error"; }
    }
    private void ttsDone(final String id) {
        runOnUiThread(new Runnable() { public void run() {
            if (id != null && id.matches("[A-Za-z0-9_]{1,40}")) js("window.ttsDone && window.ttsDone('" + id + "')");
        }});
    }
    private boolean pageReady = false;
    private static String rnd() {
        byte[] b = new byte[24]; new SecureRandom().nextBytes(b);
        StringBuilder sb = new StringBuilder(); for (byte x : b) sb.append(String.format("%02x", x)); return sb.toString();
    }
    private SharedPreferences prefs() { return getSharedPreferences("auth", MODE_PRIVATE); }
    private void startGoogle() {
        String state = rnd(), nonce = rnd();
        prefs().edit().putString("state", state).putString("nonce", nonce).putLong("at", System.currentTimeMillis()).apply();
        String url = "https://accounts.google.com/o/oauth2/v2/auth?client_id=" + Uri.encode(G_CLIENT)
            + "&redirect_uri=" + Uri.encode(G_REDIRECT) + "&response_type=id_token&scope=" + Uri.encode("openid email profile")
            + "&nonce=" + nonce + "&state=" + state + "&prompt=select_account";
        Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
        // Open as a Chrome Custom Tab (a sheet on top of the app, not the user's normal Chrome tabs).
        Bundle ct = new Bundle(); ct.putBinder("android.support.customtabs.extra.SESSION", null); i.putExtras(ct);
        i.putExtra("android.support.customtabs.extra.TOOLBAR_COLOR", Color.parseColor("#2f66f6"));
        try { startActivity(i); }
        catch (Exception e) { sendAuthJs("window.onGoogleError && window.onGoogleError('No browser found')"); }
    }
    private void handleAuthIntent(Intent it) {
        if (it == null || it.getData() == null) return;
        Uri u = it.getData();
        if (!"boloenglish".equals(u.getScheme()) || !"auth".equals(u.getHost())) return;
        it.setData(null);
        String want = prefs().getString("state", null), nonce = prefs().getString("nonce", "");
        long at = prefs().getLong("at", 0);
        prefs().edit().remove("state").remove("nonce").apply();
        String state = u.getQueryParameter("state"), tok = u.getQueryParameter("id_token"), err = u.getQueryParameter("error");
        if (want == null || !want.equals(state) || System.currentTimeMillis() - at > 15 * 60 * 1000) {
            sendAuthJs("window.onGoogleError && window.onGoogleError('Sign-in expired. Please try again.')"); return;
        }
        // 2.8: the token must also carry the nonce this phone sent to Google (Safety.googleTokenOk)
        if (tok != null && tok.matches("[A-Za-z0-9._-]{100,6000}") && Safety.googleTokenOk(tok, state, want, nonce)) sendAuthJs("window.onGoogleToken && window.onGoogleToken('" + tok + "')");
        else sendAuthJs("window.onGoogleError && window.onGoogleError('" + ("access_denied".equals(err) ? "cancel" : "Google did not sign you in") + "')");
    }
    private void sendAuthJs(String code) {
        if (pageReady) js(code); else pendingAuthJs = code;
    }

    static final String SITE = "https://abrarkhan009.github.io/bolo-english/";
    static final String APK_URL = SITE + "download/BoloEnglish.apk";
    static final String BASE_URL = "file:///android_asset/index.html";
    private static final Pattern P_VER = Pattern.compile("<meta name=\"content-version\" content=\"(\\d+)\"");
    private static final Pattern P_MIN = Pattern.compile("<meta name=\"min-apk\" content=\"(\\d+)\"");

    private WebView web;
    private int loadedContent = 0;
    private boolean checking = false;

    // ---------- helpers ----------
    private int myCode() {
        try { PackageInfo p = getPackageManager().getPackageInfo(getPackageName(), 0); return p.versionCode; } catch (Exception e) { return 0; }
    }
    private String myName() {
        try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return "?"; }
    }
    private static int find(Pattern p, String s) {
        Matcher m = p.matcher(s.length() > 4000 ? s.substring(0, 4000) : s);
        return m.find() ? Integer.parseInt(m.group(1)) : 0;
    }
    private static String readAll(InputStream in) throws Exception { return new String(readBytes(in, Safety.MAX_CONTENT), "UTF-8"); }
    /** Reads at most max bytes: a bigger download stops early instead of filling the phone's memory. */
    static byte[] readBytes(InputStream in, int max) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try {
            byte[] buf = new byte[16384]; int n;
            while ((n = in.read(buf)) > 0) { out.write(buf, 0, n); if (out.size() > max) throw new Exception("too large"); }
        } finally { in.close(); }
        return out.toByteArray();
    }
    // 2.8: signed updates live here; the old unsigned file (ota_index.html) is no longer used
    private File otaFile() { return new File(getFilesDir(), "content/index.html"); }
    private File otaSigFile() { return new File(getFilesDir(), "content/index.html.sig"); }
    /** The downloaded update, only if it is signed by the developer (checked each time it is loaded). */
    private String readSignedOta() {
        try {
            File f = otaFile(), sf = otaSigFile();
            if (!f.exists() || !sf.exists() || f.length() > Safety.MAX_CONTENT) return null;
            byte[] data = readBytes(new FileInputStream(f), Safety.MAX_CONTENT);
            String sig = new String(readBytes(new FileInputStream(sf), 4096), "UTF-8");
            return Safety.signedByDeveloper(data, sig) ? new String(data, "UTF-8") : null;
        } catch (Exception e) { return null; }
    }

    private static byte[] httpBytes(String url, int maxBytes) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000); c.setReadTimeout(20000);
        c.setRequestProperty("Cache-Control", "no-cache");
        c.setUseCaches(false);
        try {
            if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
            return readBytes(c.getInputStream(), maxBytes);
        } finally { c.disconnect(); }
    }
    private static String httpGet(String url, int maxBytes) throws Exception { return new String(httpBytes(url, maxBytes), "UTF-8"); }

    /** Pick the newest valid content: downloaded OTA copy or the one bundled in the APK. */
    private String pickContent() {
        String bundled = "";
        try { bundled = readAll(getAssets().open("index.html")); } catch (Exception e) { }
        int bVer = find(P_VER, bundled);
        new File(getFilesDir(), "ota_index.html").delete();   // unsigned file from app 2.7 or older
        String ota = readSignedOta();
        if (ota != null) {
            int oVer = find(P_VER, ota), oMin = find(P_MIN, ota);
            if (oVer > bVer && oMin <= myCode() && ota.contains("</html>")) { loadedContent = oVer; return ota; }
        }
        loadedContent = bVer;
        return bundled;
    }
    private void loadContent() {
        pageReady = false;
        web.loadDataWithBaseURL(BASE_URL, pickContent(), "text/html", "UTF-8", null);
    }
    private void js(final String code) {
        runOnUiThread(new Runnable() { public void run() { if (web != null) web.evaluateJavascript(code, null); } });
    }

    /** Background update check. manual=true reports the result to the About screen. */
    private void checkUpdates(final boolean manual) {
        if (checking) return;
        checking = true;
        new Thread(new Runnable() { public void run() {
            String status;
            try {
                JSONObject v = new JSONObject(httpGet(SITE + "version.json?t=" + System.currentTimeMillis(), 20000));
                JSONObject c = v.optJSONObject("content"), a = v.optJSONObject("apk");
                boolean newContent = false;
                if (c != null) {
                    int ver = c.optInt("version"), min = c.optInt("minApk");
                    // 2.8: fixed address (not from version.json), at most 1000 versions ahead, and a valid signature
                    if (Safety.versionOk(ver, loadedContent) && min <= myCode()) {
                        String url = SITE + "app/index.html";
                        byte[] data = httpBytes(url + "?v=" + ver, Safety.MAX_CONTENT);
                        String sig = new String(httpBytes(url + ".sig?v=" + ver, 4096), "UTF-8");
                        String html = new String(data, "UTF-8");
                        if (find(P_VER, html) == ver && html.contains("</html>") && html.length() > 50000 && Safety.signedByDeveloper(data, sig)) {
                            File f = otaFile(), sf = otaSigFile(); f.getParentFile().mkdirs();
                            File tmp = new File(f.getPath() + ".tmp"), stmp = new File(sf.getPath() + ".tmp");
                            FileOutputStream o = new FileOutputStream(stmp); o.write(sig.getBytes("UTF-8")); o.close();
                            o = new FileOutputStream(tmp); o.write(data); o.close();
                            if (!stmp.renameTo(sf) || !tmp.renameTo(f)) throw new Exception("save failed");
                            newContent = true;
                            js("window.otaReady && window.otaReady(" + ver + ")");
                        }
                    }
                }
                boolean newApk = a != null && a.optInt("code") > myCode();
                if (newApk) {   // the download link is fixed in the app, never taken from version.json
                    JSONObject info = new JSONObject().put("code", a.optInt("code")).put("name", a.optString("name")).put("notes", a.optString("notes")).put("url", APK_URL);
                    js("window.apkUpdate && window.apkUpdate(" + JSONObject.quote(info.toString()) + ")");
                }
                status = newContent ? "New content downloaded. Tap Restart." : newApk ? "A new app version is available." : "You have the latest version.";
            } catch (Exception e) {
                status = "Could not check for updates. Check your internet.";
            }
            checking = false;
            if (manual) js("window.otaStatus && window.otaStatus(" + JSONObject.quote(status) + ")");
        }}).start();
    }

    // ---------- theme ----------
    private boolean systemDark() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }
    private void applyBars(boolean dark) {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 21) {
            w.setStatusBarColor(Color.parseColor(dark ? "#121826" : "#F8FAFC"));
            w.setNavigationBarColor(Color.parseColor(dark ? "#0C1019" : "#E9EEF4"));
        }
        if (Build.VERSION.SDK_INT >= 23) {
            int f = dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
            if (!dark && Build.VERSION.SDK_INT >= 26) f |= 0x00000010; // light navigation bar
            w.getDecorView().setSystemUiVisibility(f);
        }
        if (web != null) web.setBackgroundColor(Color.parseColor(dark ? "#0F1420" : "#F7F9FB"));
    }
    private void pushSystemTheme() {
        if (web != null) web.evaluateJavascript("window.setSysDark && window.setSysDark(" + systemDark() + ")", null);
    }

    /** Methods the web page can call as window.AndroidApp.* */
    public class Bridge {
        @JavascriptInterface public void setDark(final boolean dark) {
            runOnUiThread(new Runnable() { public void run() { applyBars(dark); } });
        }
        @JavascriptInterface public String appInfo() {
            try { return new JSONObject().put("code", myCode()).put("name", myName()).put("content", loadedContent).toString(); }
            catch (Exception e) { return "{}"; }
        }
        @JavascriptInterface public String ttsState() { return ttsStatus; }
        @JavascriptInterface public void listen() {
            runOnUiThread(new Runnable() { public void run() { startListening(); } });
        }
        @JavascriptInterface public void setReminder(final int hour, final int minute) {
            runOnUiThread(new Runnable() { public void run() {
                if (hour >= 0 && Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) {
                    pendingRemH = hour; requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, REQ_NOTIF); return;
                }
                ReminderReceiver.schedule(MainActivity.this, hour, minute);
            }});
        }
        @JavascriptInterface public void speak(String text, float rate, float pitch, String id) {
            if (tts == null || !"ok".equals(ttsStatus) || text == null) { ttsDone(id); return; }
            try {
                if (!voicesPicked) pickVoices();
                if (vDefault != null) tts.setVoice(vDefault);
                tts.setSpeechRate(Math.max(0.4f, Math.min(1.5f, rate)));
                tts.setPitch(Math.max(0.5f, Math.min(1.6f, pitch)));
                tts.speak(text.length() > 600 ? text.substring(0, 600) : text, TextToSpeech.QUEUE_FLUSH, null, id);
            } catch (Exception e) { ttsDone(id); }
        }
        @JavascriptInterface public void speak2(String text, float rate, String who, String id) {
            if (tts == null || !"ok".equals(ttsStatus) || text == null) { ttsDone(id); return; }
            try {
                if (!voicesPicked) pickVoices();
                float pitch = 1f;
                if (voicesGendered && ("W".equals(who) || "M".equals(who))) {
                    tts.setVoice("W".equals(who) ? vWoman : vMan);
                } else {
                    if (vDefault != null) tts.setVoice(vDefault);
                    pitch = "W".equals(who) ? 1.18f : "M".equals(who) ? 0.75f : 1f;
                }
                tts.setSpeechRate(Math.max(0.4f, Math.min(1.5f, rate)));
                tts.setPitch(pitch);
                tts.speak(text.length() > 600 ? text.substring(0, 600) : text, TextToSpeech.QUEUE_FLUSH, null, id);
            } catch (Exception e) { ttsDone(id); }
        }
        @JavascriptInterface public void stopSpeak() { try { if (tts != null) tts.stop(); } catch (Exception e) {} }
        @JavascriptInterface public void openTtsSettings() {
            runOnUiThread(new Runnable() { public void run() {
                try { startActivity(new Intent("com.android.settings.TTS_SETTINGS")); }
                catch (Exception e) { try { startActivity(new Intent(android.provider.Settings.ACTION_SETTINGS)); } catch (Exception e2) {} }
            }});
        }
        @JavascriptInterface public void googleSignIn() {
            runOnUiThread(new Runnable() { public void run() { startGoogle(); } });
        }
        @JavascriptInterface public void checkUpdates() { MainActivity.this.checkUpdates(true); }
        @JavascriptInterface public void reloadApp() {
            runOnUiThread(new Runnable() { public void run() { loadContent(); } });
        }
        @JavascriptInterface public void openUrl(String url) { openExternal(url); }
        /** Dictionary files inside the app (the page has no file access since 2.8). */
        @JavascriptInterface public String dictLoad(String name) {
            if (!Safety.dictName(name)) return null;
            try { return new String(readBytes(getAssets().open("dict/" + name), 4 * 1024 * 1024), "UTF-8"); } catch (Exception e) { return null; }
        }
        /** The sign-in refresh token is stored only encrypted with a key from the Android key store (TokenBox). */
        @JavascriptInterface public String seal(String text) { return TokenBox.seal(getApplicationContext(), text); }
        @JavascriptInterface public String unseal(String box) { return TokenBox.unseal(getApplicationContext(), box); }
        /** "Download my data": saves the JSON as a file and opens Android's share menu (Drive, email, Files …). */
        @JavascriptInterface public boolean shareText(final String subject, final String text) {
            if (text == null || text.length() > 8000000) return false;
            try {
                File f = ExportFile.file(MainActivity.this); f.getParentFile().mkdirs();
                FileOutputStream o = new FileOutputStream(f); o.write(text.getBytes("UTF-8")); o.close();
            } catch (Exception e) { return false; }
            runOnUiThread(new Runnable() { public void run() {
                try {
                    Uri u = ExportFile.uri();
                    Intent i = new Intent(Intent.ACTION_SEND).setType("application/json")
                        .putExtra(Intent.EXTRA_STREAM, u).putExtra(Intent.EXTRA_SUBJECT, subject == null ? "" : subject)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    i.setClipData(android.content.ClipData.newRawUri(subject, u));
                    startActivity(Intent.createChooser(i, subject));
                } catch (Exception e) { js("window.toast && toast('No app found to save the file')"); }
            } });
            return true;
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        web = new WebView(this);
        applyBars(systemDark());
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        // follow the phone's font size (85–130 %, so the layout still fits)
        s.setTextZoom(Math.round(Math.max(0.85f, Math.min(1.3f, getResources().getConfiguration().fontScale)) * 100));
        s.setMediaPlaybackRequiresUserGesture(false);
        // 2.8: the page can't open files (file:///android_asset still works); dictionary files come through dictLoad()
        s.setAllowFileAccess(false);
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setAllowContentAccess(false);
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (Safety.ownPage(url, BASE_URL)) return false;   // only the app's own page loads inside the app
                openExternal(url);
                return true;
            }
            @Override
            public void onPageFinished(WebView view, String url) {
                pushSystemTheme();
                pageReady = true;
                if (pendingAuthJs != null) { String c = pendingAuthJs; pendingAuthJs = null; js(c); }
            }
        });
        setContentView(web);
        initTts();
        loadContent();
        handleAuthIntent(getIntent());
        checkUpdates(false);
        ExportFile.file(this).delete();   // an old "Download my data" file (personal data) doesn't stay on the phone
    }

    /** Opens allowed links (https, mailto, WhatsApp …) in another app; everything else is ignored. */
    private void openExternal(final String url) {
        if (!Safety.externalOk(url)) return;
        runOnUiThread(new Runnable() { public void run() {
            try {
                Intent i = url.startsWith("mailto:") ? new Intent(Intent.ACTION_SENDTO, Uri.parse(url)) : new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                startActivity(i);
            } catch (Exception e) { }
        }});
    }

    private long lastCheck = 0;
    @Override
    protected void onResume() {
        super.onResume();
        long now = System.currentTimeMillis();
        if (lastCheck != 0 && now - lastCheck > 5 * 60 * 1000) checkUpdates(false);   // also when the app comes back
        if (lastCheck == 0 || now - lastCheck > 5 * 60 * 1000) lastCheck = now;
    }

    @Override
    protected void onDestroy() {
        try { if (tts != null) { tts.stop(); tts.shutdown(); } } catch (Exception e) {}
        try { if (recognizer != null) recognizer.destroy(); } catch (Exception e) {}
        super.onDestroy();
    }

    @Override
    protected void onPause() {
        super.onPause();
        try { if (tts != null) tts.stop(); } catch (Exception e) {}
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleAuthIntent(intent);
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        pushSystemTheme();
    }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.appBack && window.appBack()) ? 'y' : 'n'", new ValueCallback<String>() {
            @Override
            public void onReceiveValue(String value) {
                if (value == null || !value.contains("y")) finish();
            }
        });
    }
}
