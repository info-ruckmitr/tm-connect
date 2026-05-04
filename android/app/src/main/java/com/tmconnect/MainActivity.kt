package com.tmconnect

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import android.content.Intent
import android.os.Bundle

class MainActivity : ReactActivity() {

  /**
   * Returns the name of the main component registered from JavaScript. This is used to schedule
   * rendering of the component.
   */
  override fun getMainComponentName(): String = "TMConnect"

  /**
   * Returns the instance of the [ReactActivityDelegate]. We use [DefaultReactActivityDelegate]
   * which allows you to enable New Architecture with a single boolean flags [fabricEnabled]
   */
  override fun createReactActivityDelegate(): ReactActivityDelegate =
      DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

  override fun onCreate(savedInstanceState: Bundle?) {
      super.onCreate(null)
      // Handle call from killed state
      if (intent?.action == "ACTION_ACCEPT_CALL") {
          // Navigation handled by bridge in RootNavigator
      }
  }

  override fun onNewIntent(intent: Intent) {
      super.onNewIntent(intent)
      setIntent(intent)
      // Emit event to RN when app is already in foreground
      if (intent.action == "ACTION_ACCEPT_CALL") {
          try {
              val reactContext = reactInstanceManager?.currentReactContext
              reactContext?.getJSModule(
                  com.facebook.react.modules.core.DeviceEventManagerModule
                      .RCTDeviceEventEmitter::class.java
              )?.emit("onCallAccepted", null)
          } catch (e: Exception) {}
      }
  }
}
