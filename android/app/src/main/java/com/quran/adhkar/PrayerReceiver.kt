package com.quran.adhkar

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.net.Uri
import android.os.Build

class PrayerReceiver : BroadcastReceiver() {

    override fun onReceive(ctx: Context, intent: Intent) {
        val name = intent.getStringExtra("name") ?: "صلاة"
        try { show(ctx, name) } catch (e: Exception) {}
    }

    private fun show(ctx: Context, name: String) {
        val nm = ctx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val sound = Uri.parse("android.resource://${ctx.packageName}/${R.raw.adhan}")

        if (Build.VERSION.SDK_INT >= 26) {
            val ch = NotificationChannel("adhan", "الأذان", NotificationManager.IMPORTANCE_HIGH).apply {
                setSound(sound, AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build())
                enableVibration(true)
                description = "تنبيه وقت الصلاة بصوت الأذان"
            }
            nm.createNotificationChannel(ch)
        }

        var flags = PendingIntent.FLAG_UPDATE_CURRENT
        if (Build.VERSION.SDK_INT >= 23) flags = flags or PendingIntent.FLAG_IMMUTABLE
        val open = PendingIntent.getActivity(ctx, 0, Intent(ctx, MainActivity::class.java), flags)

        val builder = if (Build.VERSION.SDK_INT >= 26) Notification.Builder(ctx, "adhan")
        else @Suppress("DEPRECATION") Notification.Builder(ctx)

        builder.setSmallIcon(R.drawable.ic_stat_adhan)
            .setContentTitle("حان وقت صلاة $name")
            .setContentText("الله أكبر — اضغط لفتح التطبيق")
            .setAutoCancel(true)
            .setContentIntent(open)
        if (Build.VERSION.SDK_INT < 26) builder.setSound(sound)
        nm.notify(name.hashCode(), builder.build())
    }
}
