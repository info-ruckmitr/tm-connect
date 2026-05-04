package com.tmconnect

import android.util.Log
import com.google.firebase.messaging.RemoteMessage
import io.invertase.firebase.messaging.ReactNativeFirebaseMessagingService

class MyFirebaseMessagingService : ReactNativeFirebaseMessagingService() {

    override fun onMessageReceived(remoteMessage: RemoteMessage) {
        val payload = remoteMessage.data

        if (payload.containsKey("type") && payload["type"]?.toString() == "VIDEO_CALL") {
            // Handle natively — DO NOT call super (prevents RN headless JS from processing it first)
            val callerName = payload["callerName"]?.toString() ?: "Unknown"
            val callId = (payload["call_id"] ?: payload["callId"])?.toString() ?: ""
            val channelName = payload["channelName"]?.toString() ?: ""
            val agoraToken = payload["agoraToken"]?.toString() ?: ""

            Log.d("FCM", "--- INCOMING VIDEO CALL: $callerName, ID: $callId ---")

            IncomingCallModule.showIncomingCallNotification(
                this.applicationContext, callerName, callId, channelName, agoraToken
            )
        } else if (payload.containsKey("type") && payload["type"] == "CALL_ENDED") {
            IncomingCallModule.stopCallService(this.applicationContext)
            IncomingCallModule.dismissIncomingCallActivity(this.applicationContext)
        } else {
            // Forward non-call messages to standard RN handler
            super.onMessageReceived(remoteMessage)
        }
    }
}
