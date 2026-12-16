package com.quran.adhkar

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.AlertDialog
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Log
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.core.content.FileProvider
import androidx.webkit.WebViewAssetLoader
import java.io.File

class MainActivity : Activity() {

    companion object {
        const val SITE_HOST = "invite-souq-mw.github.io"
        const val ASSET_BASE = "https://invite-souq-mw.github.io/quran-app/assets"
    }

    private lateinit var web: WebView
    private var dialogShown = false

    private val assetLoader by lazy {
        WebViewAssetLoader.Builder()
            .setDomain(SITE_HOST)
            .addPathHandler("/quran-app/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        UpdateManager.overrideUrl = intent?.getStringExtra("versionUrl")

        val root = FrameLayout(this)
        web = WebView(this)
        root.addView(web, FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        setContentView(root)
        web.setBackgroundColor(Color.parseColor("#0b1a26"))

        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            useWideViewPort = true
            loadWithOverviewMode = false
            mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
        }
        web.addJavascriptInterface(Bridge(), "AndroidApp")
        web.webChromeClient = WebChromeClient()
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? {
                val u = request.url
                if (u.host == SITE_HOST) return assetLoader.shouldInterceptRequest(u)
                return null
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val u = request.url
                if (u.host == SITE_HOST) return false
                return try { startActivity(Intent(Intent.ACTION_VIEW, u)); true } catch (e: Exception) { false }
            }
        }

        // أدوات اختبار (تُستخدم من CI فقط): تعيين صوت المؤذن وإطلاق إشعار أذان
        intent?.getStringExtra("setVoice")?.let { v ->
            getSharedPreferences("app", MODE_PRIVATE).edit().putString("adhanVoice", v).apply()
            PrayerReceiver.ensureChannels(applicationContext)
            Log.i("UpdateManager", "test: adhan voice set to " + v)
        }
        if (intent?.getBooleanExtra("testAdhan", false) == true) {
            PrayerReceiver.postNow(applicationContext, "اختبار")
            Log.i("UpdateManager", "test: adhan notification posted")
            finish()
            return
        }

        val route = intent?.getStringExtra("route")
        val url = if (route.isNullOrBlank()) "$ASSET_BASE/index.html" else "$ASSET_BASE/index.html#$route"
        web.loadUrl(url)

        askNotificationPermission(false)

        val auto = intent?.getBooleanExtra("autoUpdate", false) ?: false
        val loud = intent?.getBooleanExtra("checkUpdate", false) ?: false
        web.postDelayed({ lastUpdateCheck = System.currentTimeMillis(); checkForUpdate(silent = !loud, auto = auto) }, 3500)
    }

    private var lastUpdateCheck = 0L
    private val UPDATE_INTERVAL = 15 * 60 * 1000L

    // فحص خفيف كل ما المستخدم يرجع للتطبيق، مش بس أول مرة يتفتح
    private fun maybeCheckUpdate() {
        val now = System.currentTimeMillis()
        if (now - lastUpdateCheck < UPDATE_INTERVAL) return
        lastUpdateCheck = now
        checkForUpdate(silent = true)
    }

    override fun onResume() {
        super.onResume()
        if (this::web.isInitialized) web.postDelayed({ maybeCheckUpdate() }, 1200)
    }

    private fun checkForUpdate(silent: Boolean = true, auto: Boolean = false) {
        UpdateManager.fetch { info ->
            if (info == null) {
                if (!silent) toast("مش قادر أوصل لملف التحديث، اتأكد من الإنترنت")
                return@fetch
            }
            if (info.versionCode <= BuildConfig.VERSION_CODE) {
                if (!silent) toast("أنت على آخر إصدار (${BuildConfig.VERSION_NAME})")
                return@fetch
            }
            if (auto) startDownload(info) else showUpdateDialog(info)
        }
    }

    private fun showUpdateDialog(info: UpdateManager.Info) {
        if (dialogShown || isFinishing) return
        dialogShown = true
        Log.i("UpdateManager", "showing update dialog for " + info.versionName)
        AlertDialog.Builder(this)
            .setTitle("تحديث جديد متاح (${info.versionName})")
            .setMessage(info.notes.ifBlank { "فيه نسخة أحدث من التطبيق. التحديث بيتم من غير ما تفقد إعداداتك." })
            .setPositiveButton("تحديث الآن") { d, _ -> d.dismiss(); dialogShown = false; startDownload(info) }
            .setNegativeButton("لاحقًا") { d, _ -> d.dismiss(); dialogShown = false }
            .show()
    }

    private fun startDownload(info: UpdateManager.Info) {
        toast("بيتم تنزيل التحديث…")
        UpdateManager.downloadAndInstall(
            info,
            onError = { msg -> toast(msg) },
            onReady = { file -> installApk(file) },
            filesDir = filesDir,
            pm = packageManager,
            packageName = packageName
        )
    }

    private fun installApk(file: File) {
        if (Build.VERSION.SDK_INT >= 26 && !packageManager.canRequestPackageInstalls()) {
            toast("اسمح بتثبيت التطبيقات من المصدر ده مرة واحدة")
            try {
                startActivity(Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName")))
            } catch (e: Exception) {}
            return
        }
        try {
            val uri = FileProvider.getUriForFile(this, "$packageName.fileprovider", file)
            val i = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(uri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            Log.i("UpdateManager", "installer intent launched for " + file.absolutePath)
            startActivity(i)
        } catch (e: Exception) {
            toast("مش قادر أفتح مثبّت الحزم: ${e.message}")
        }
    }

    private fun askNotificationPermission(force: Boolean) {
        if (Build.VERSION.SDK_INT < 33) return
        if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED) return
        if (!force && getSharedPreferences("app", MODE_PRIVATE).getBoolean("askedNotif", false)) return
        getSharedPreferences("app", MODE_PRIVATE).edit().putBoolean("askedNotif", true).apply()
        try { requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 10) } catch (e: Exception) {}
    }

    private fun toast(msg: String) {
        runOnUiThread { Toast.makeText(this, msg, Toast.LENGTH_LONG).show() }
    }

    inner class Bridge {
        @JavascriptInterface fun isAndroidApp(): Boolean = true
        @JavascriptInterface fun versionName(): String = BuildConfig.VERSION_NAME
        @JavascriptInterface fun versionCode(): Int = BuildConfig.VERSION_CODE
        @JavascriptInterface fun checkForUpdate() { runOnUiThread { checkForUpdate(silent = false) } }
        @JavascriptInterface fun askNotificationPermission() { runOnUiThread { askNotificationPermission(true) } }
        @JavascriptInterface fun schedulePrayers(json: String) { PrayerAlarms.schedule(applicationContext, json) }
        @JavascriptInterface fun setAdhanVoice(v: String) {
            getSharedPreferences("app", MODE_PRIVATE).edit().putString("adhanVoice", v).apply()
        }
        @JavascriptInterface fun showToast(msg: String) { toast(msg) }
    }

    override fun onBackPressed() {
        if (this::web.isInitialized && web.canGoBack()) web.goBack() else super.onBackPressed()
    }

    override fun onNewIntent(intent: Intent?) {
        super.onNewIntent(intent)
        intent?.getStringExtra("versionUrl")?.let { UpdateManager.overrideUrl = it }
        if (intent?.getBooleanExtra("checkUpdate", false) == true) checkForUpdate(silent = false)
        else if (intent?.getBooleanExtra("autoUpdate", false) == true) checkForUpdate(silent = true, auto = true)
        else maybeCheckUpdate()
    }

    override fun onDestroy() {
        try { web.destroy() } catch (e: Exception) {}
        super.onDestroy()
    }
}
