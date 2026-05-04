package com.tmconnect.utils

import android.content.Context
import okhttp3.*
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.IOException

object ApiUtils {
    private const val BASE_URL = "https://devtruckmitr.in/api/tmapp/"
    private val client = OkHttpClient()

    fun rejectCall(context: Context, callId: String) = makeCallApi(context, "reject", callId)
    fun acceptCall(context: Context, callId: String) = makeCallApi(context, "accept", callId)
    fun endCall(context: Context, callId: String) = makeCallApi(context, "end", callId)

    private fun makeCallApi(context: Context, action: String, callId: String) {
        val token = StorageUtils.getUserToken(context) ?: return

        val json = if (callId.toLongOrNull() != null) """{"call_id": $callId}"""
                   else """{"call_id": "$callId"}"""

        val body = json.toRequestBody("application/json; charset=utf-8".toMediaType())
        val request = Request.Builder()
            .url("${BASE_URL}api/call/$action")
            .post(body)
            .addHeader("Authorization", "Bearer $token")
            .addHeader("Accept", "application/json")
            .build()

        client.newCall(request).enqueue(object : Callback {
            override fun onFailure(call: Call, e: IOException) {
                // Silently fail as this is native background task
            }
            override fun onResponse(call: Call, response: Response) { 
                response.close() 
            }
        })
    }
}
