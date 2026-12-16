package com.quran.adhkar

import android.content.pm.PackageInfo
import android.content.pm.PackageManager
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.util.Log
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest

object UpdateManager {

    private const val TAG = "UpdateManager"

    // المصدر الأساسي مستقل عن GitHub Pages، والاحتياطي على الموقع.
    val VERSION_URLS = listOf(
        "https://raw.githubusercontent.com/invite-souq-mw/quran-app/main/apk/version.json",
        "https://invite-souq-mw.github.io/quran-app/apk/version.json"
    )
    var overrideUrl: String? = null

    private val main = Handler(Looper.getMainLooper())

    data class Info(
        val versionCode: Int,
        val versionName: String,
        val apkUrl: String,
        val sha256: String,
        val notes: String
    )

    fun fetch(cb: (Info?) -> Unit) {
        Thread {
            var info: Info? = null
            try { info = fetchSync() } catch (e: Exception) { }
            main.post { cb(info) }
        }.start()
    }

    private fun fetchSync(): Info {
        val sources = overrideUrl?.let { listOf(it) } ?: VERSION_URLS
        var lastError: Exception? = null
        for (base in sources) {
            try {
                return fetchFrom(base)
            } catch (e: Exception) {
                lastError = e
                Log.w(TAG, "version source failed: " + base + " -> " + e.message)
            }
        }
        throw lastError ?: IllegalStateException("no version source")
    }

    private fun fetchFrom(base: String): Info {
        val url = base + (if (base.contains("?")) "&" else "?") + "t=" + System.currentTimeMillis()
        val conn = (URL(url).openConnection() as HttpURLConnection).apply {
            connectTimeout = 12000
            readTimeout = 15000
            instanceFollowRedirects = true
            setRequestProperty("Cache-Control", "no-cache")
        }
        val text = try {
            conn.inputStream.bufferedReader().use { it.readText() }
        } finally {
            conn.disconnect()
        }
        val o = JSONObject(text)
        Log.i(TAG, "version.json: versionCode=" + o.optInt("versionCode") + " versionName=" + o.optString("versionName"))
        return Info(
            o.getInt("versionCode"),
            o.optString("versionName"),
            o.getString("apkUrl"),
            o.optString("sha256"),
            o.optString("notes")
        )
    }

    fun downloadAndInstall(info: Info, onError: (String) -> Unit, onReady: (File) -> Unit, filesDir: File, pm: PackageManager, packageName: String) {
        Thread {
            try {
                val dir = File(filesDir, "update").apply { mkdirs() }
                val out = File(dir, "update-${info.versionCode}.apk")
                if (out.exists()) out.delete()
                val sha = download(info.apkUrl, out)
                Log.i(TAG, "downloaded " + out.length() + " bytes, sha256=" + sha)
                if (info.sha256.isNotBlank() && !sha.equals(info.sha256, ignoreCase = true)) {
                    Log.w(TAG, "SHA256 MISMATCH expected=" + info.sha256 + " got=" + sha)
                    main.post { onError("البصمة مش مطابقة، التحديث اتلغى") }
                    return@Thread
                }
                val archive = archiveInfo(pm, out.absolutePath)
                Log.i(TAG, "apk package=" + archive?.packageName + " expected=" + packageName)
                if (archive == null || archive.packageName != packageName) {
                    main.post { onError("الملف مش نسخة من نفس التطبيق، التحديث اتلغى") }
                    return@Thread
                }
                val newSigs = signerDigests(archive)
                val curSigs = signerDigests(currentInfo(pm, packageName))
                Log.i(TAG, "apk signer=" + newSigs + " installed signer=" + curSigs)
                if (newSigs.isEmpty() || curSigs.isEmpty() || newSigs.intersect(curSigs).isEmpty()) {
                    main.post { onError("توقيع التحديث مختلف عن توقيع التطبيق، التحديث اتلغى") }
                    return@Thread
                }
                Log.i(TAG, "SIGNATURE OK - ready to install " + out.absolutePath)
                main.post { onReady(out) }
            } catch (e: Exception) {
                main.post { onError(e.message ?: "فشل تنزيل التحديث") }
            }
        }.start()
    }

    private fun sigFlags(): Int =
        if (Build.VERSION.SDK_INT >= 28) PackageManager.GET_SIGNING_CERTIFICATES else PackageManager.GET_SIGNATURES

    @Suppress("DEPRECATION")
    private fun archiveInfo(pm: PackageManager, path: String): PackageInfo? =
        if (Build.VERSION.SDK_INT >= 33) pm.getPackageArchiveInfo(path, PackageManager.PackageInfoFlags.of(sigFlags().toLong()))
        else pm.getPackageArchiveInfo(path, sigFlags())

    @Suppress("DEPRECATION")
    private fun currentInfo(pm: PackageManager, pkg: String): PackageInfo? =
        if (Build.VERSION.SDK_INT >= 33) pm.getPackageInfo(pkg, PackageManager.PackageInfoFlags.of(sigFlags().toLong()))
        else pm.getPackageInfo(pkg, sigFlags())

    @Suppress("DEPRECATION")
    private fun signerDigests(pi: PackageInfo?): Set<String> {
        if (pi == null) return emptySet()
        val out = mutableSetOf<String>()
        if (Build.VERSION.SDK_INT >= 28) {
            val si = pi.signingInfo ?: return emptySet()
            val signers = if (si.hasMultipleSigners()) si.apkContentsSigners else si.signingCertificateHistory
            signers?.forEach { out.add(sha256(it.toByteArray())) }
        } else {
            pi.signatures?.forEach { out.add(sha256(it.toByteArray())) }
        }
        return out
    }

    private fun sha256(bytes: ByteArray): String =
        MessageDigest.getInstance("SHA-256").digest(bytes).joinToString("") { "%02x".format(it) }

    private fun download(urlStr: String, out: File): String {
        var current = urlStr
        var conn: HttpURLConnection? = null
        var redirects = 0
        while (true) {
            conn = (URL(current).openConnection() as HttpURLConnection).apply {
                instanceFollowRedirects = true
                connectTimeout = 20000
                readTimeout = 60000
            }
            val code = conn.responseCode
            if (code in 300..399 && redirects < 6) {
                val loc = conn.getHeaderField("Location")
                conn.disconnect()
                if (loc.isNullOrBlank()) break
                current = if (loc.startsWith("http")) loc else URL(URL(current), loc).toString()
                redirects++
                continue
            }
            break
        }
        val c = conn ?: throw IllegalStateException("مشكلة في الاتصال")
        if (c.responseCode !in 200..299) {
            val code = c.responseCode
            c.disconnect()
            throw IllegalStateException("السيرفر رجّع $code")
        }
        val md = MessageDigest.getInstance("SHA-256")
        c.inputStream.use { input ->
            FileOutputStream(out).use { fos ->
                val buf = ByteArray(64 * 1024)
                while (true) {
                    val n = input.read(buf)
                    if (n <= 0) break
                    md.update(buf, 0, n)
                    fos.write(buf, 0, n)
                }
            }
        }
        c.disconnect()
        return md.digest().joinToString("") { "%02x".format(it) }
    }
}
