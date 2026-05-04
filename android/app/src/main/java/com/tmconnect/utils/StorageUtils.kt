package com.tmconnect.utils

import android.content.Context
import android.database.sqlite.SQLiteDatabase

object StorageUtils {
    fun getUserToken(context: Context): String? {
        var db: SQLiteDatabase? = null
        var token: String? = null
        try {
            // AsyncStorage usually stores in catalystLocalStorage or catalystsomeothername
            // In newer versions of @react-native-async-storage/async-storage it's RKStorage.db
            val dbPath = context.getDatabasePath("RKStorage").absolutePath
            db = SQLiteDatabase.openDatabase(dbPath, null, SQLiteDatabase.OPEN_READONLY)
            val cursor = db.rawQuery(
                "SELECT value FROM catalystLocalStorage WHERE key = ?",
                arrayOf("authToken")
            )
            if (cursor.moveToFirst()) token = cursor.getString(0)
            cursor.close()
        } catch (e: Exception) {
            // Fallback: try reading from other common names or return null
        } finally { db?.close() }
        return token
    }
}
