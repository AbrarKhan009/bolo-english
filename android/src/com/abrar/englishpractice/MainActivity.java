package com.abrar.englishpractice;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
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
    static final String SITE = "https://abrarkhan009.github.io/bolo-english/";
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
    private static String readAll(InputStream in) throws Exception {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[16384]; int n;
        while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
        in.close();
        return out.toString("UTF-8");
    }
    private File otaFile() { return new File(getFilesDir(), "ota_index.html"); }

    private static String httpGet(String url, int maxBytes) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(10000); c.setReadTimeout(20000);
        c.setRequestProperty("Cache-Control", "no-cache");
        c.setUseCaches(false);
        if (c.getResponseCode() != 200) { c.disconnect(); throw new Exception("HTTP " + c.getResponseCode()); }
        String s = readAll(c.getInputStream());
        c.disconnect();
        if (s.length() > maxBytes) throw new Exception("too large");
        return s;
    }

    /** Pick the newest valid content: downloaded OTA copy or the one bundled in the APK. */
    private String pickContent() {
        String bundled = "";
        try { bundled = readAll(getAssets().open("index.html")); } catch (Exception e) { }
        int bVer = find(P_VER, bundled);
        File f = otaFile();
        if (f.exists()) {
            try {
                String ota = readAll(new FileInputStream(f));
                int oVer = find(P_VER, ota), oMin = find(P_MIN, ota);
                if (oVer > bVer && oMin <= myCode() && ota.contains("</html>")) { loadedContent = oVer; return ota; }
            } catch (Exception e) { }
            f.delete();
        }
        loadedContent = bVer;
        return bundled;
    }
    private void loadContent() {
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
                    String url = c.optString("url");
                    if (ver > loadedContent && min <= myCode() && url.startsWith(SITE)) {
                        String html = httpGet(url + "?v=" + ver, 3000000);
                        if (find(P_VER, html) == ver && html.contains("</html>") && html.length() > 50000) {
                            File tmp = new File(getFilesDir(), "ota_tmp.html");
                            FileOutputStream fo = new FileOutputStream(tmp);
                            fo.write(html.getBytes("UTF-8")); fo.close();
                            if (!tmp.renameTo(otaFile())) throw new Exception("save failed");
                            newContent = true;
                            js("window.otaReady && window.otaReady(" + ver + ")");
                        }
                    }
                }
                boolean newApk = a != null && a.optInt("code") > myCode();
                if (newApk) js("window.apkUpdate && window.apkUpdate(" + JSONObject.quote(a.toString()) + ")");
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
        @JavascriptInterface public void checkUpdates() { MainActivity.this.checkUpdates(true); }
        @JavascriptInterface public void reloadApp() {
            runOnUiThread(new Runnable() { public void run() { loadContent(); } });
        }
        @JavascriptInterface public void openUrl(String url) {
            if (url == null || !url.startsWith("https://")) return;
            try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (Exception e) { }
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
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowUniversalAccessFromFileURLs(true);
        web.addJavascriptInterface(new Bridge(), "AndroidApp");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String url) {
                if (url.startsWith("file:") || url.startsWith("data:")) return false;
                try {
                    Intent i = url.startsWith("mailto:") ? new Intent(Intent.ACTION_SENDTO, Uri.parse(url)) : new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    startActivity(i);
                } catch (Exception e) { }
                return true;
            }
            @Override
            public void onPageFinished(WebView view, String url) { pushSystemTheme(); }
        });
        setContentView(web);
        loadContent();
        checkUpdates(false);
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
