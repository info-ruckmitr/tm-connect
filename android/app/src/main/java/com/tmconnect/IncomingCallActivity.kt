package com.tmconnect

import android.os.Bundle
import android.view.View
import android.view.WindowManager
import android.app.Activity
import android.widget.TextView
import android.widget.LinearLayout
import android.widget.ImageButton
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.BroadcastReceiver
import android.os.Build
import android.app.KeyguardManager
import android.app.NotificationManager
import android.media.Ringtone
import android.media.RingtoneManager
import android.os.Vibrator
import android.os.VibrationEffect
import java.util.*
import com.tmconnect.utils.ApiUtils

class IncomingCallActivity : Activity() {

    private var timer: Timer? = null
    private var secondsElapsed = 0
    private var ringtone: Ringtone? = null
    private var vibrator: Vibrator? = null

    private val dismissReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action == "com.testing.DISMISS_CALL_ACTIVITY") handleDecline()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Show over lock screen
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            window.addFlags(
                WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or
                WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON or
                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON or
                WindowManager.LayoutParams.FLAG_DISMISS_KEYGUARD
            )
        }

        setContentView(R.layout.activity_incoming_call)

        // Register dismiss broadcast receiver
        val filter = IntentFilter("com.testing.DISMISS_CALL_ACTIVITY")
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(dismissReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
        } else {
            registerReceiver(dismissReceiver, filter)
        }

        startRingtone()

        val callerName = intent.getStringExtra("caller_name") ?: "Unknown"
        findViewById<TextView>(R.id.tvCallerName).text = callerName
        findViewById<TextView>(R.id.tvCallerInitial).text =
            if (callerName.isNotEmpty()) callerName.first().uppercase() else "?"

        // Cancel notification and stop foreground service
        (getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager)
            .cancel(IncomingCallModule.NOTIFICATION_ID)
        IncomingCallModule.stopCallService(this)

        val layoutIncoming = findViewById<LinearLayout>(R.id.layoutIncoming)
        val layoutActive = findViewById<LinearLayout>(R.id.layoutActive)

        findViewById<ImageButton>(R.id.btnAccept).setOnClickListener { handleAccept() }
        findViewById<ImageButton>(R.id.btnDecline).setOnClickListener { handleDecline() }
        findViewById<ImageButton>(R.id.btnEndCall).setOnClickListener { handleDecline() }

        when (intent.action) {
            "ACTION_ACCEPT_CALL" -> handleAccept()
            "ACTION_DECLINE_CALL" -> handleDecline()
            "ACTION_FULL_SCREEN_CALL" -> {
                layoutIncoming.visibility = View.VISIBLE
                layoutActive.visibility = View.GONE
            }
        }
    }

    private fun startRingtone() {
        try {
            ringtone = RingtoneManager.getRingtone(applicationContext,
                RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE))
            ringtone?.play()
            vibrator = getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator?.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 1000, 500, 1000), 0))
            }
        } catch (e: Exception) {}
    }

    private fun stopRingtone() {
        try { ringtone?.stop(); vibrator?.cancel() } catch (e: Exception) {}
    }

    private fun handleAccept() {
        stopRingtone()
        val callerName = intent.getStringExtra("caller_name") ?: "Unknown"
        val callId = intent.getStringExtra("call_id") ?: ""
        val channelName = intent.getStringExtra("channel_name") ?: ""
        val agoraToken = intent.getStringExtra("agora_token") ?: ""

        // Notify server
        if (callId.isNotEmpty()) ApiUtils.acceptCall(this, callId)

        // Switch to Active UI
        findViewById<LinearLayout>(R.id.layoutIncoming).visibility = View.GONE
        findViewById<LinearLayout>(R.id.layoutActive).visibility = View.VISIBLE
        findViewById<TextView>(R.id.tvCallStatus).text = "Connected"
        startTimer()

        // Store call data for RN
        IncomingCallModule.activeCallData = Bundle().apply {
            putString("caller_name", callerName)
            putString("call_id", callId)
            putString("channel_name", channelName)
            putString("agora_token", agoraToken)
        }

        // Launch MainActivity
        val mainIntent = Intent(this, MainActivity::class.java).apply {
            action = "ACTION_ACCEPT_CALL"
            putExtra("caller_name", callerName)
            putExtra("call_id", callId)
            putExtra("channel_name", channelName)
            putExtra("agora_token", agoraToken)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or
                Intent.FLAG_ACTIVITY_CLEAR_TOP or
                Intent.FLAG_ACTIVITY_SINGLE_TOP)
        }
        startActivity(mainIntent)

        // Dismiss keyguard
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            val km = getSystemService(Context.KEYGUARD_SERVICE) as KeyguardManager
            km.requestDismissKeyguard(this, object : KeyguardManager.KeyguardDismissCallback() {
                override fun onDismissSucceeded() { finish() }
            })
        }
    }

    private fun startTimer() {
        timer = Timer()
        val tvTimer = findViewById<TextView>(R.id.tvTimer)
        tvTimer.visibility = View.VISIBLE
        timer?.scheduleAtFixedRate(object : TimerTask() {
            override fun run() {
                secondsElapsed++
                runOnUiThread {
                    tvTimer.text = String.format("%02d:%02d", secondsElapsed / 60, secondsElapsed % 60)
                }
            }
        }, 1000, 1000)
    }

    private fun handleDecline() {
        stopRingtone()
        val callId = intent.getStringExtra("call_id") ?: ""
        val isIncoming = findViewById<LinearLayout>(R.id.layoutIncoming).visibility == View.VISIBLE

        if (callId.isNotEmpty()) {
            if (isIncoming) ApiUtils.rejectCall(this, callId)
            else ApiUtils.endCall(this, callId)
        }

        timer?.cancel()
        IncomingCallModule.activeCallData = null
        finish()
    }

    override fun onDestroy() {
        super.onDestroy()
        stopRingtone()
        try { unregisterReceiver(dismissReceiver) } catch (e: Exception) {}
        timer?.cancel()
    }
}
