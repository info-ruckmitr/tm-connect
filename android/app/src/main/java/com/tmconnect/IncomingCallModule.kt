package com.tmconnect

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.RingtoneManager
import android.os.Build
import android.os.Bundle
import androidx.core.app.NotificationCompat
import com.facebook.react.bridge.*
import com.tmconnect.utils.ApiUtils

class IncomingCallModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        const val TAG = "IncomingCallModule"
        const val CHANNEL_ID = "incoming_calls"
        const val NOTIFICATION_ID = 9999
        var activeCallData: Bundle? = null

        fun showIncomingCallNotification(
            context: Context, callerName: String, callId: String,
            channelName: String, agoraToken: String
        ) {
            // Store call data for RN
            activeCallData = Bundle().apply {
                putString("caller_name", callerName)
                putString("call_id", callId)
                putString("channel_name", channelName)
                putString("agora_token", agoraToken)
            }

            val notificationManager = context.getSystemService(Context.NOTIFICATION_SERVICE)
                as NotificationManager
            createNotificationChannel(notificationManager)

            // Start foreground service
            val serviceIntent = Intent(context, IncomingCallService::class.java).apply {
                action = "START"
                putExtra("callerName", callerName)
                putExtra("callId", callId)
                putExtra("channelName", channelName)
                putExtra("agoraToken", agoraToken)
            }

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(serviceIntent)
            } else {
                context.startService(serviceIntent)
            }
        }

        fun stopCallService(context: Context) {
            val serviceIntent = Intent(context, IncomingCallService::class.java).apply { action = "STOP" }
            context.startService(serviceIntent)
        }

        private fun createNotificationChannel(notificationManager: NotificationManager) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                val existingChannel = notificationManager.getNotificationChannel(CHANNEL_ID)
                if (existingChannel != null) return

                val channel = NotificationChannel(
                    CHANNEL_ID, "Incoming Calls", NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    description = "Notifications for incoming video calls"
                    setSound(
                        RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE),
                        AudioAttributes.Builder()
                            .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                            .build()
                    )
                    enableVibration(true)
                    vibrationPattern = longArrayOf(0, 1000, 500, 1000, 500, 1000)
                    lockscreenVisibility = NotificationCompat.VISIBILITY_PUBLIC
                }
                notificationManager.createNotificationChannel(channel)
            }
        }

        fun dismissIncomingCallActivity(context: Context) {
            context.sendBroadcast(Intent("com.testing.DISMISS_CALL_ACTIVITY"))
        }
    }

    override fun getName(): String = "IncomingCallModule"

    @ReactMethod fun getCallData(promise: Promise) {
        val data = activeCallData
        if (data != null) {
            val map = Arguments.createMap()
            map.putString("callerName", data.getString("caller_name"))
            map.putString("callId", data.getString("call_id"))
            map.putString("channelName", data.getString("channel_name"))
            map.putString("agoraToken", data.getString("agora_token"))
            promise.resolve(map)
        } else { promise.resolve(null) }
    }

    @ReactMethod fun clearCallData() { activeCallData = null }

    @ReactMethod fun dismissIncomingCallActivity() {
        reactContext.sendBroadcast(Intent("com.testing.DISMISS_CALL_ACTIVITY"))
    }

    @ReactMethod fun endCall(callId: String) {
        ApiUtils.endCall(reactContext, callId)
    }
}
