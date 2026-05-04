package com.tmconnect.recordings

import android.content.ContentResolver
import android.database.Cursor
import android.provider.MediaStore
import com.facebook.react.bridge.*
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream

class MusicLibraryModule(
    reactContext: ReactApplicationContext
) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "MusicLibrary"

    @ReactMethod
    fun getSongs(promise: Promise) {
        try {
            val resolver: ContentResolver =
                reactApplicationContext.contentResolver
            val songs = Arguments.createArray()

            val projection = arrayOf(
                MediaStore.Audio.Media._ID,
                MediaStore.Audio.Media.TITLE,
                MediaStore.Audio.Media.ARTIST,
                MediaStore.Audio.Media.ALBUM,
                MediaStore.Audio.Media.DURATION,
                MediaStore.Audio.Media.DATA,
                MediaStore.Audio.Media.DATE_ADDED
            )

            // Include all audio files
            val cursor: Cursor? = resolver.query(
                MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                projection,
                null,
                null,
                "${MediaStore.Audio.Media.DATE_ADDED} DESC"
            )

            cursor?.use {
                val idCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media._ID)
                val titleCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media.TITLE)
                val artistCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media.ARTIST)
                val albumCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media.ALBUM)
                val durationCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media.DURATION)
                val pathCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media.DATA)
                val dateAddedCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media.DATE_ADDED)

                while (it.moveToNext()) {
                    val path = it.getString(pathCol)
                    // You can add logic here to filter for "Recording" or "Call" in the path if desired
                    
                    val folder = File(path).parentFile?.name ?: "Unknown"
                    
                    val map = Arguments.createMap()
                    map.putString("id", it.getLong(idCol).toString())
                    map.putString("title", it.getString(titleCol))
                    map.putString("artist", it.getString(artistCol))
                    map.putString("album", it.getString(albumCol))
                    map.putDouble("duration", it.getLong(durationCol).toDouble())
                    map.putString("path", path)
                    map.putString("folder", folder)
                    map.putDouble("dateAdded", it.getLong(dateAddedCol).toDouble())

                    songs.pushMap(map)
                }
            }

            promise.resolve(songs)
        } catch (e: Exception) {
            promise.reject("ERROR", e.message)
        }
    }

    @ReactMethod
    fun copyToAppStorage(path: String, promise: Promise) {
        try {
            val sourceFile = File(path)
            if (!sourceFile.exists()) {
                promise.reject("FILE_NOT_FOUND", "Source file does not exist")
                return
            }

            val destFile = File(
                reactApplicationContext.filesDir,
                sourceFile.name
            )

            FileInputStream(sourceFile).use { input ->
                FileOutputStream(destFile).use { output ->
                    input.copyTo(output)
                }
            }

            // Return SAFE PATH for React Native to use
            promise.resolve(destFile.absolutePath)
        } catch (e: Exception) {
            promise.reject("COPY_FAILED", e.message)
        }
    }
}
