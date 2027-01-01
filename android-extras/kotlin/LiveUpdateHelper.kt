package com.adiii.timetable

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.graphics.Color
import android.os.Build
import androidx.core.app.NotificationCompat

/**
 * Android 16 (API 36) Live Updates + Status Bar Live Chip helper.
 * Uses Notification.ProgressStyle with colored segments & milestones on API 36+,
 * and gracefully falls back to a clean ongoing progress card on Android 8-15.
 */
object LiveUpdateHelper {
    private const val CHANNEL_ID = "live_class_updates"
    private const val LIVE_NOTIF_ID = 6001

    fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val ch = NotificationChannel(
                CHANNEL_ID,
                "Live Class Progress",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = "Ongoing live progress bar & status bar chip for current lecture/lab"
                setSound(null, null)
                enableVibration(false)
            }
            nm.createNotificationChannel(ch)
        }
    }

    fun postLiveClass(
        context: Context,
        title: String,
        subtitle: String,
        shortChipText: String,
        progressPct: Int,
        accentHex: String = "#F96945"
    ) {
        ensureChannel(context)
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        val accent = Color.parseColor(accentHex)
        val pct = progressPct.coerceIn(0, 100)

        if (Build.VERSION.SDK_INT >= 36) {
            // Android 16 Promoted Ongoing Live Update with ProgressStyle + Status Bar Chip
            val style = Notification.ProgressStyle()
                .setProgress(pct)
                .setStyledByProgress(true)
                .addProgressSegment(Notification.ProgressStyle.Segment(50).setColor(accent))
                .addProgressSegment(Notification.ProgressStyle.Segment(50).setColor(Color.parseColor("#E2E8F0")))
                .addProgressPoint(Notification.ProgressStyle.Point(50).setColor(accent))

            val notif = Notification.Builder(context, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.ic_menu_today)
                .setContentTitle(title)
                .setContentText(subtitle)
                .setOngoing(true)
                .setColor(accent)
                .setShortCriticalText(shortChipText) // Pins "HP · 1h10m" chip next to camera
                .setStyle(style)
                .build()

            nm.notify(LIVE_NOTIF_ID, notif)
        } else {
            // Clean fallback for Android 8 - 15
            val notif = NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(android.R.drawable.ic_menu_today)
                .setContentTitle(title)
                .setContentText("$subtitle · $shortChipText")
                .setOngoing(true)
                .setColor(accent)
                .setProgress(100, pct, false)
                .build()

            nm.notify(LIVE_NOTIF_ID, notif)
        }
    }

    fun clearLiveClass(context: Context) {
        val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        nm.cancel(LIVE_NOTIF_ID)
    }
}
