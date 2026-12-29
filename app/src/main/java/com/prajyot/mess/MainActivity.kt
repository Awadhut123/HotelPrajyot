package com.prajyot.mess

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.print.PrintAttributes
import android.print.PrintManager
import android.util.Base64
import android.webkit.*
import android.widget.Toast
import androidx.core.content.FileProvider
import java.io.File

class MainActivity : Activity() {
    private lateinit var web: WebView
    private var picker: ValueCallback<Array<Uri>>? = null
    private var backup = ""

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        web = WebView(this)
        setContentView(web)
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.addJavascriptInterface(Bridge(), "AndroidApp")
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest): Boolean {
                if (r.url.scheme == "file") return false
                open(Intent(Intent.ACTION_VIEW, r.url))
                return true
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(v: WebView, cb: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
                picker?.onReceiveValue(null)
                picker = cb
                val image = p.acceptTypes.any { it.startsWith("image") }
                val i = Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(if (image) "image/*" else "*/*")
                startActivityForResult(i, 1)
                return true
            }
        }
        web.loadUrl("file:///android_asset/" + getString(R.string.start))
    }

    private fun open(i: Intent) {
        try { startActivity(i) } catch (e: Exception) { toast("हे उघडणारे app सापडले नाही") }
    }

    private fun toast(t: String) = Toast.makeText(this, t, Toast.LENGTH_LONG).show()

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(code: Int, result: Int, data: Intent?) {
        super.onActivityResult(code, result, data)
        val uri = if (result == RESULT_OK) data?.data else null
        if (code == 1) {
            picker?.onReceiveValue(uri?.let { arrayOf(it) })
            picker = null
        } else if (code == 2 && uri != null) {
            contentResolver.openOutputStream(uri)?.use { it.write(backup.toByteArray()) }
            toast("File सेव्ह झाली")
        }
    }

    inner class Bridge {
        @JavascriptInterface
        fun print() = runOnUiThread {
            val pm = getSystemService(PRINT_SERVICE) as PrintManager
            pm.print("Prajyot-Report", web.createPrintDocumentAdapter("Prajyot-Report"),
                PrintAttributes.Builder().build())
        }

        @JavascriptInterface
        fun saveBackup(json: String, name: String) = runOnUiThread {
            backup = json
            val i = Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                .setType(if (name.endsWith(".csv")) "text/csv" else "application/json").putExtra(Intent.EXTRA_TITLE, name)
            startActivityForResult(i, 2)
        }

        @JavascriptInterface
        fun shareImage(dataUrl: String, text: String) = runOnUiThread {
            val f = File(cacheDir, "menu.jpg")
            f.writeBytes(Base64.decode(dataUrl.substringAfter(","), Base64.DEFAULT))
            val uri = FileProvider.getUriForFile(this@MainActivity, "$packageName.files", f)
            val i = Intent(Intent.ACTION_SEND).setType("image/*")
                .putExtra(Intent.EXTRA_STREAM, uri).putExtra(Intent.EXTRA_TEXT, text)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            (getSystemService(CLIPBOARD_SERVICE) as android.content.ClipboardManager)
                .setPrimaryClip(android.content.ClipData.newPlainText("msg", text))
            open(Intent.createChooser(i, "पाठवा"))
        }
    }
}
