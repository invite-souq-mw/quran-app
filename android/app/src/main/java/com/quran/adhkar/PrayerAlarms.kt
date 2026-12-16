package com.quran.adhkar

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import org.json.JSONArray

object PrayerAlarms {

    private const val PREFS = "prayer_alarms"
    private const val KEY = "list"

    fun schedule(ctx: Context, json: String) {
        try {
            JSONArray(json)
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(KEY, json).apply()
            scheduleStored(ctx, JSONArray(json))
        } catch (e: Exception) {
        }
    }

    fun rescheduleFromPrefs(ctx: Context) {
        val json = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(KEY, null) ?: return
        try { scheduleStored(ctx, JSONArray(json)) } catch (e: Exception) {}
    }

    private fun scheduleStored(ctx: Context, arr: JSONArray) {
        val am = ctx.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val now = System.currentTimeMillis()
        val count = minOf(arr.length(), 12)
        for (i in 0 until count) {
            val o = arr.getJSONObject(i)
            val ts = o.optLong("ts", 0L)
            val name = o.optString("name", "صلاة")
            val pi = pending(ctx, i, name)
            am.cancel(pi)
            if (ts <= now) continue
            try {
                if (Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ts, pi)
                else am.setExact(AlarmManager.RTC_WAKEUP, ts, pi)
            } catch (e: SecurityException) {
                am.set(AlarmManager.RTC_WAKEUP, ts, pi)
            }
        }
    }

    private fun pending(ctx: Context, id: Int, name: String): PendingIntent {
        val i = Intent(ctx, PrayerReceiver::class.java).apply { putExtra("name", name) }
        var flags = PendingIntent.FLAG_UPDATE_CURRENT
        if (Build.VERSION.SDK_INT >= 23) flags = flags or PendingIntent.FLAG_IMMUTABLE
        return PendingIntent.getBroadcast(ctx, id, i, flags)
    }
}
