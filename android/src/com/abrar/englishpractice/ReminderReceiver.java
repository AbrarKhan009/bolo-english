package com.abrar.englishpractice;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import java.util.Calendar;

/** Daily practice reminder: scheduled with AlarmManager, re-scheduled after reboot or app update. */
public class ReminderReceiver extends BroadcastReceiver {
    static final String ACTION = "com.abrar.englishpractice.REMIND";
    static final String CHANNEL = "daily";
    static final String[] TEXTS = {
        "Your daily English is waiting. Keep your streak going! 🔥",
        "5 minutes of English today? Your words are ready. 📚",
        "Time for a quick review: your words want to see you again! 🔁",
        "Practise a little every day. Open Bolo English now. 💪"
    };

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("reminder", Context.MODE_PRIVATE); }

    static PendingIntent alarmIntent(Context c) {
        Intent i = new Intent(c, ReminderReceiver.class).setAction(ACTION);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(c, 4711, i, flags);
    }

    static void schedule(Context c, int hour, int minute) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = alarmIntent(c);
        am.cancel(pi);
        prefs(c).edit().putInt("h", hour).putInt("m", minute).apply();
        if (hour < 0) return;
        Calendar cal = Calendar.getInstance();
        cal.set(Calendar.HOUR_OF_DAY, hour);
        cal.set(Calendar.MINUTE, minute);
        cal.set(Calendar.SECOND, 0);
        if (cal.getTimeInMillis() <= System.currentTimeMillis() + 60000) cal.add(Calendar.DAY_OF_YEAR, 1);
        am.setInexactRepeating(AlarmManager.RTC_WAKEUP, cal.getTimeInMillis(), AlarmManager.INTERVAL_DAY, pi);
    }

    static void ensureChannel(Context c, NotificationManager nm) {
        if (Build.VERSION.SDK_INT < 26) return;
        try { // NotificationChannel is API 26; we compile against an older SDK, so use reflection
            Class<?> ch = Class.forName("android.app.NotificationChannel");
            Object channel = ch.getConstructor(String.class, CharSequence.class, int.class)
                .newInstance(CHANNEL, "Daily reminder", 3 /* IMPORTANCE_DEFAULT */);
            nm.getClass().getMethod("createNotificationChannel", ch).invoke(nm, channel);
        } catch (Exception e) { }
    }

    static void show(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        ensureChannel(c, nm);
        Intent open = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pi = PendingIntent.getActivity(c, 4712, open, flags);
        String text = TEXTS[(int) ((System.currentTimeMillis() / 86400000L) % TEXTS.length)];
        Notification.Builder b = new Notification.Builder(c)
            .setSmallIcon(R.drawable.ic_notif)
            .setContentTitle("Bolo English")
            .setContentText(text)
            .setStyle(new Notification.BigTextStyle().bigText(text))
            .setContentIntent(pi)
            .setAutoCancel(true);
        if (Build.VERSION.SDK_INT >= 26) {
            try { b.getClass().getMethod("setChannelId", String.class).invoke(b, CHANNEL); } catch (Exception e) { }
        }
        try { nm.notify(4713, b.build()); } catch (Exception e) { }
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        String a = intent == null ? null : intent.getAction();
        if (ACTION.equals(a)) { show(c); return; }
        // boot completed or app updated: restore the schedule
        int h = prefs(c).getInt("h", -1), m = prefs(c).getInt("m", 0);
        if (h >= 0) schedule(c, h, m);
    }
}
