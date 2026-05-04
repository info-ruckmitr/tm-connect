package com.tmconnect
import android.app.*
import android.content.Intent
import android.os.Build
import android.os.IBinder
import androidx.core.app.NotificationCompat
import com.tmconnect.utils.ApiUtils

class IncomingCallService : Service() {

    private var callId: String? = null
    private val handler = android.os.Handler(android.os.Looper.getMainLooper())
    private val timeoutRunnable = Runnable {
        callId?.let { ApiUtils.rejectCall(this, it) }
        stopForeground(true)
        stopSelf()
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == "STOP") {
            handler.removeCallbacks(timeoutRunnable)
            stopForeground(true)
            stopSelf()
            return START_NOT_STICKY
        }

        val callerName = intent?.getStringExtra("callerName") ?: "Unknown"
        val currentCallId = intent?.getStringExtra("callId") ?: ""
        val channelName = intent?.getStringExtra("channelName") ?: ""
        val agoraToken = intent?.getStringExtra("agoraToken") ?: ""
        this.callId = currentCallId

        val notification = buildCallNotification(callerName, currentCallId, channelName, agoraToken)

        handler.removeCallbacks(timeoutRunnable)
        handler.postDelayed(timeoutRunnable, 30000) // 30s timeout

        startForeground(IncomingCallModule.NOTIFICATION_ID, notification)

        return START_NOT_STICKY
    }

    private fun buildCallNotification(
        callerName: String, callId: String, channelName: String, agoraToken: String
    ): Notification {
        // Accept intent
        val acceptIntent = Intent(this, IncomingCallActivity::class.java).apply {
            action = "ACTION_ACCEPT_CALL"
            putExtra("caller_name", callerName); putExtra("call_id", callId)
            putExtra("channel_name", channelName); putExtra("agora_token", agoraToken)
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val acceptPending = PendingIntent.getActivity(this, 1, acceptIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

        // Decline intent
        val declineIntent = Intent(this, IncomingCallActivity::class.java).apply {
            action = "ACTION_DECLINE_CALL"; putExtra("call_id", callId)
            flags = Intent.FLAG_ACTIVITY_NEW_TASK
        }
        val declinePending = PendingIntent.getActivity(this, 2, declineIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

        // Full-screen intent
        val fullScreenIntent = Intent(this, IncomingCallActivity::class.java).apply {
            action = "ACTION_FULL_SCREEN_CALL"
            putExtra("caller_name", callerName); putExtra("call_id", callId)
            putExtra("channel_name", channelName); putExtra("agora_token", agoraToken)
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val fullScreenPending = PendingIntent.getActivity(this, 3, fullScreenIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)

        return NotificationCompat.Builder(this, IncomingCallModule.CHANNEL_ID)
            .setSmallIcon(android.R.drawable.ic_menu_call)
            .setContentTitle("Incoming Video Call")
            .setContentText("$callerName is calling...")
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setOngoing(true).setAutoCancel(false)
            .setFullScreenIntent(fullScreenPending, true)
            .addAction(android.R.drawable.ic_menu_call, "Accept", acceptPending)
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, "Decline", declinePending)
            .build()
    }

    override fun onBind(intent: Intent?): IBinder? = null
    override fun onDestroy() { super.onDestroy(); handler.removeCallbacks(timeoutRunnable) }
}
