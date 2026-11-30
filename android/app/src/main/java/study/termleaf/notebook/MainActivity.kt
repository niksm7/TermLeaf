@file:OptIn(com.google.firebase.ai.type.PublicPreviewAPI::class)

package study.termleaf.notebook

import android.Manifest
import android.content.ContentValues
import android.content.Context
import android.content.pm.PackageManager
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import android.media.MediaRecorder
import android.net.Uri
import android.os.Bundle
import android.util.Base64
import android.webkit.*
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.material3.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.foundation.background
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView
import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.GetCredentialCancellationException
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import androidx.lifecycle.lifecycleScope
import androidx.webkit.WebViewAssetLoader
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import com.google.firebase.Firebase
import com.google.firebase.FirebaseApp
import com.google.firebase.FirebaseOptions
import com.google.firebase.ai.InferenceMode
import com.google.firebase.ai.InferenceSource
import com.google.firebase.ai.OnDeviceConfig
import com.google.firebase.ai.ai
import com.google.firebase.ai.ondevice.DownloadStatus
import com.google.firebase.ai.ondevice.FirebaseAIOnDevice
import com.google.firebase.ai.ondevice.OnDeviceModelStatus
import com.google.firebase.ai.type.Content
import com.google.firebase.ai.type.GenerativeBackend
import com.google.firebase.appcheck.FirebaseAppCheck
import com.google.firebase.appcheck.recaptcha.RecaptchaAppCheckProviderFactory
import java.io.File
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject

private class Store(ctx: Context) : SQLiteOpenHelper(ctx, "notebooks.sqlite", null, 1) {
    override fun onCreate(db: SQLiteDatabase) {
        db.execSQL("CREATE TABLE library (id INTEGER PRIMARY KEY, content TEXT NOT NULL)")
    }

    override fun onUpgrade(db: SQLiteDatabase, old: Int, new: Int) {}

    fun save(text: String) {
        writableDatabase.replaceOrThrow(
            "library",
            null,
            ContentValues().apply {
                put("id", 1)
                put("content", text)
            },
        )
    }

    fun load(): String {
        // Read slices to keep each CursorWindow below the Android row limit for media notebooks.
        val out = StringBuilder()
        while (true) {
            val part =
                readableDatabase
                    .rawQuery(
                        "SELECT substr(content,?,65536) FROM library WHERE id=1",
                        arrayOf((out.codePointCount(0, out.length) + 1).toString()),
                    )
                    .use { if (it.moveToFirst()) it.getString(0) else "" }
            if (part.isEmpty()) break
            out.append(part)
        }
        return out.toString()
    }
}

class MainActivity : ComponentActivity() {
    private var deskLocation by mutableStateOf("welcome")
    private val deskTabs = listOf(
        Triple("home", "Desk", R.drawable.studio_desk),
        Triple("library", "Library", R.drawable.studio_library),
        Triple("sessions", "Sessions", R.drawable.studio_sessions),
    )
    private fun navigate(destination: String) {
        if (::web.isInitialized) web.evaluateJavascript(
            "window.dispatchEvent(new CustomEvent('termleaf-navigation',{detail:" + JSONObject.quote(destination) + "}))", null
        )
    }
    private val store by lazy { Store(this) }
    private lateinit var web: WebView
    private var voice: android.speech.tts.TextToSpeech? = null
    private var voiceReady = false
    private var pendingId: String? = null
    private var output: ByteArray? = null
    private var upload: ValueCallback<Array<Uri>>? = null
    private var audio: PermissionRequest? = null
    private var microphoneId: String? = null
    private var audioFile: File? = null
    private var recording: MediaRecorder? = null

    private fun startAudio() {
        stopAudio()
        val file = File.createTempFile("termleaf-take-", ".m4a", cacheDir)
        val rec =
            if (android.os.Build.VERSION.SDK_INT >= 31) MediaRecorder(this)
            else @Suppress("DEPRECATION") MediaRecorder()
        try {
            rec.setAudioSource(MediaRecorder.AudioSource.MIC)
            rec.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            rec.setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            rec.setAudioSamplingRate(24000)
            rec.setAudioEncodingBitRate(48000)
            rec.setOutputFile(file.absolutePath)
            rec.setMaxDuration(90000)
            rec.prepare()
            rec.start()
            audioFile = file
            recording = rec
        } catch (e: Exception) {
            rec.release()
            file.delete()
            throw e
        }
    }

    private fun stopAudio() {
        recording?.let {
            try {
                it.stop()
            } catch (_: RuntimeException) {} finally {
                it.release()
            }
        }
        recording = null
    }

    private val mic =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { allowed ->
            microphoneId?.let { id ->
                try {
                    require(allowed) { "Microphone was declined. Type your take." }
                    startAudio()
                    reply(id, true, "recording")
                } catch (e: Exception) {
                    reply(id, false, e.message ?: "Recording unavailable")
                }
            }
            microphoneId = null
            audio?.let {
                if (allowed) it.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
                else it.deny()
            }
            audio = null
        }
    private val openFile =
        registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
            finishFile(uri, false)
        }
    private val saveFile =
        registerForActivityResult(ActivityResultContracts.CreateDocument("application/zip")) { uri
            ->
            finishFile(uri, true)
        }
    private val sourceFile =
        registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
            upload?.onReceiveValue(uri?.let { arrayOf(it) })
            upload = null
        }

    private val multipleSourceFiles =
        registerForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
            upload?.onReceiveValue(uris.takeIf { it.isNotEmpty() }?.toTypedArray())
            upload = null
        }

    private fun finishFile(uri: Uri?, export: Boolean) {
        val id = pendingId ?: return
        pendingId = null
        val data = output
        output = null
        lifecycleScope.launch {
            try {
                val value =
                    withContext(Dispatchers.IO) {
                        when {
                            uri == null -> ""
                            export -> {
                                requireNotNull(contentResolver.openOutputStream(uri)).use {
                                    it.write(requireNotNull(data))
                                }
                                "saved"
                            }
                            else -> {
                                val raw =
                                    requireNotNull(contentResolver.openInputStream(uri)).use {
                                        it.readNBytes(33 * 1024 * 1024 + 1)
                                    }
                                require(raw.size <= 33 * 1024 * 1024) { "Notebook is too large" }
                                Base64.encodeToString(raw, Base64.NO_WRAP)
                            }
                        }
                    }
                if (export && uri == null) error("Save cancelled")
                reply(id, true, value)
            } catch (e: Exception) {
                reply(id, false, e.message ?: "File operation failed")
            }
        }
    }

    private fun reply(id: String, ok: Boolean, value: String) {
        web.evaluateJavascript(
            "window.termleafReply(" +
                JSONObject.quote(id) +
                "," +
                ok +
                "," +
                JSONObject.quote(value) +
                ")",
            null,
        )
    }

    private val downloadLock = Mutex()

    private suspend fun prepareModel() = downloadLock.withLock {
        if (FirebaseAIOnDevice.checkStatus() != OnDeviceModelStatus.AVAILABLE) {
            FirebaseAIOnDevice.download().collect { update ->
                check(update !is DownloadStatus.DownloadFailed) { "The download failed. Reconnect and try again." }
            }
        }
        check(FirebaseAIOnDevice.checkStatus() == OnDeviceModelStatus.AVAILABLE) { "Check the model status again shortly." }
        getPreferences(MODE_PRIVATE).edit().remove("resumeModelDownload").apply()
    }

    private suspend fun ai(local: Boolean, prompt: String, attachment: JSONObject? = null): String {
        require(FirebaseApp.getApps(this).any { it.options.projectId == "termleaf-515623" }) {
            "Registered Termleaf Firebase configuration is required."
        }
        val sdk =
            Firebase.ai(backend = GenerativeBackend.agentPlatform("global"), useLimitedUseAppCheckTokens = true)
        val model =
            sdk.generativeModel(
                modelName = "gemini-3.5-flash-lite",
                onDeviceConfig =
                    OnDeviceConfig(
                        mode =
                            if (local) InferenceMode.ONLY_ON_DEVICE else InferenceMode.ONLY_IN_CLOUD
                    ),
            )
        val result =
            if (attachment == null) model.generateContent(prompt)
            else {
                val bytes = Base64.decode(attachment.getString("data"), Base64.DEFAULT)
                require(bytes.size <= 8 * 1024 * 1024)
                val content =
                    Content.Builder()
                        .apply {
                            if (local) {
                                val bitmap = android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
                                image(requireNotNull(bitmap) { "The selected image could not be read." })
                            } else {
                                inlineData(bytes, attachment.getString("mimeType"))
                            }
                            text(prompt)
                        }
                        .build()
                model.generateContent(content)
            }
        require(!local || result.inferenceSource == InferenceSource.ON_DEVICE) {
            "On-device route was not confirmed"
        }
        return JSONObject()
            .put("text", result.text)
            .put("route", if (local) "On this device" else "Cloud with permission")
            .toString()
    }

    private fun receive(message: String) {
        lifecycleScope.launch {
            val m = JSONObject(message)
            val id = m.getString("id")
            try {
                val v = m.optString("value")
                val result =
                    when (val action = m.getString("action")) {
                        "load" -> withContext(Dispatchers.IO) { store.load() }
                        "save" -> {
                            withContext(Dispatchers.IO) { store.save(v) }
                            "saved"
                        }
                        "navigation" -> {
                            require(v in setOf("home", "library", "sessions", "detail", "welcome"))
                            deskLocation = v
                            ""
                        }
                        "googleSignIn" -> {
                            val option = GetSignInWithGoogleOption.Builder(getString(R.string.google_web_client_id)).build()
                            val request = GetCredentialRequest.Builder().addCredentialOption(option).build()
                            val credential = try {
                                CredentialManager.create(this@MainActivity).getCredential(this@MainActivity, request).credential
                            } catch (e: GetCredentialCancellationException) {
                                error("Google sign-in was cancelled.")
                            }
                            require(credential is CustomCredential && credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
                                "Google did not return an account. Try again."
                            }
                            GoogleIdTokenCredential.createFrom(credential.data).idToken
                        }
                        "googleSignOut" -> {
                            CredentialManager.create(this@MainActivity).clearCredentialState(ClearCredentialStateRequest())
                            ""
                        }
                        "recordStart" -> {
                            if (
                                checkSelfPermission(Manifest.permission.RECORD_AUDIO) !=
                                    PackageManager.PERMISSION_GRANTED
                            ) {
                                microphoneId = id
                                mic.launch(Manifest.permission.RECORD_AUDIO)
                                return@launch
                            }
                            startAudio()
                            "recording"
                        }
                        "recordStop" -> {
                            stopAudio()
                            val f = requireNotNull(audioFile) { "No take was recorded" }
                            try {
                                Base64.encodeToString(f.readBytes(), Base64.NO_WRAP)
                            } finally {
                                f.delete()
                                audioFile = null
                            }
                        }
                        "speak" -> {
                            val tts = voice
                            require(voiceReady && tts != null) { "Spoken playback is unavailable. Read the question above." }
                            require(tts.speak(v.take(android.speech.tts.TextToSpeech.getMaxSpeechInputLength()), android.speech.tts.TextToSpeech.QUEUE_FLUSH, null, id) != android.speech.tts.TextToSpeech.ERROR) { "The question could not be spoken." }
                            "speaking"
                        }
                        "speechStatus" -> "manual transcript · offline audio recording available"
                        "modelStatus" ->
                            when (FirebaseAIOnDevice.checkStatus()) {
                                OnDeviceModelStatus.AVAILABLE -> "available"
                                OnDeviceModelStatus.DOWNLOADING -> "downloading"
                                OnDeviceModelStatus.DOWNLOADABLE -> "downloadable"
                                else -> "unavailable"
                            }
                        "local" -> ai(true, v)
                        "cloud" -> ai(false, v)
                        "downloadModel" -> {
                            getPreferences(MODE_PRIVATE).edit().putBoolean("resumeModelDownload", true).apply()
                            prepareModel()
                            "available"
                        }
                        "localImage", "cloudMedia" -> {
                            val attachment = JSONObject(v)
                            ai(action == "localImage", attachment.getString("text"), attachment)
                        }
                        "import" -> {
                            check(pendingId == null)
                            pendingId = id
                            openFile.launch(arrayOf("*/*"))
                            return@launch
                        }
                        "export" -> {
                            check(pendingId == null)
                            val obj = JSONObject(v)
                            output = Base64.decode(obj.getString("data"), Base64.DEFAULT)
                            pendingId = id
                            saveFile.launch(obj.getString("name"))
                            return@launch
                        }
                        else -> error("Unknown action")
                    }
                reply(id, true, result)
            } catch (e: Exception) {
                reply(id, false, e.message ?: "Action unavailable")
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        voice = android.speech.tts.TextToSpeech(this) { status -> voiceReady = status == android.speech.tts.TextToSpeech.SUCCESS }
        val config = FirebaseOptions.fromResource(this)
        if (config?.projectId == "termleaf-515623") {
            if (FirebaseApp.getApps(this).isEmpty()) FirebaseApp.initializeApp(this, config)
            FirebaseAppCheck.getInstance()
                .installAppCheckProviderFactory(RecaptchaAppCheckProviderFactory.getInstance(getString(R.string.app_check_site_key)))
        }
        lifecycleScope.launch {
            runCatching {
                val state = FirebaseAIOnDevice.checkStatus()
                val prefs = getPreferences(MODE_PRIVATE)
                if (prefs.getBoolean("resumeModelDownload", false)) {
                    val network = getSystemService(android.net.ConnectivityManager::class.java)
                    if (state == OnDeviceModelStatus.AVAILABLE ||
                        (state == OnDeviceModelStatus.DOWNLOADABLE && network.activeNetwork != null && !network.isActiveNetworkMetered)) {
                        prepareModel()
                    }
                }
            }
        }
        val loader =
            WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
                .build()
        setContent {
            BackHandler(enabled = deskLocation == "detail" || deskLocation == "library" || deskLocation == "sessions") {
                navigate(if (deskLocation == "detail") "back" else "home")
            }
            Column(Modifier.fillMaxSize().background(Color.White).systemBarsPadding().imePadding()) {
                AndroidView(
                    modifier = Modifier.fillMaxWidth().weight(1f),
                    factory = { ctx ->
                        WebView(ctx).also { view ->
                            web = view
                            view.settings.javaScriptEnabled = true
                            view.settings.domStorageEnabled = true
                            view.settings.allowFileAccess = false
                            view.settings.allowContentAccess = false
                            view.webViewClient =
                                object : WebViewClient() {
                                    override fun shouldInterceptRequest(
                                        view: WebView,
                                        request: WebResourceRequest,
                                    ) = loader.shouldInterceptRequest(request.url)

                                    override fun shouldOverrideUrlLoading(
                                        view: WebView,
                                        r: WebResourceRequest,
                                    ): Boolean {
                                        if (r.hasGesture() && r.url.scheme in setOf("https", "http") && r.url.host != "appassets.androidplatform.net") {
                                            runCatching { startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, r.url)) }
                                        }
                                        return true
                                    }
                                }
                            require(
                                WebViewFeature.isFeatureSupported(
                                    WebViewFeature.WEB_MESSAGE_LISTENER
                                )
                            ) {
                                "Update Android System WebView"
                            }
                            WebViewCompat.addWebMessageListener(
                                view,
                                "nativePort",
                                setOf("https://appassets.androidplatform.net"),
                            ) { _, message, _, main, _ ->
                                if (main) message.data?.let(::receive)
                            }
                            WebViewCompat.addDocumentStartJavaScript(
                                view,
                                "window.TermleafAndroid={invoke:s=>nativePort.postMessage(s)};",
                                setOf("https://appassets.androidplatform.net"),
                            )
                            view.webChromeClient =
                                object : WebChromeClient() {
                                    override fun onPermissionRequest(request: PermissionRequest) {
                                        if (
                                            request.origin.host !=
                                                "appassets.androidplatform.net" ||
                                                !request.resources.contains(
                                                    PermissionRequest.RESOURCE_AUDIO_CAPTURE
                                                )
                                        ) {
                                            request.deny()
                                            return
                                        }
                                        if (
                                            checkSelfPermission(Manifest.permission.RECORD_AUDIO) ==
                                                PackageManager.PERMISSION_GRANTED
                                        )
                                            request.grant(
                                                arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE)
                                            )
                                        else {
                                            audio = request
                                            mic.launch(Manifest.permission.RECORD_AUDIO)
                                        }
                                    }

                                    override fun onPermissionRequestCanceled(
                                        request: PermissionRequest
                                    ) {
                                        if (audio == request) audio = null
                                    }

                                    override fun onShowFileChooser(
                                        v: WebView,
                                        cb: ValueCallback<Array<Uri>>,
                                        params: FileChooserParams,
                                    ): Boolean {
                                        upload?.onReceiveValue(null)
                                        upload = cb
                                        val types = params.acceptTypes.filter { it.contains("/") }.toTypedArray()
                                        val accepted = if (types.isEmpty() || params.acceptTypes.any { it.startsWith(".") }) arrayOf("*/*") else types
                                        if (params.mode == FileChooserParams.MODE_OPEN_MULTIPLE) multipleSourceFiles.launch(accepted)
                                        else sourceFile.launch(accepted)
                                        return true
                                    }
                                }
                            view.loadUrl(
                                "https://appassets.androidplatform.net/assets/web/index.html"
                            )
                        }
                    },
                )
                if (deskTabs.any { it.first == deskLocation }) {
                    NavigationBar(containerColor = Color.White, windowInsets = WindowInsets(0)) {
                        for ((id, title, symbol) in deskTabs) {
                            NavigationBarItem(
                                selected = deskLocation == id,
                                onClick = { navigate(id) },
                                icon = { Icon(painterResource(symbol), contentDescription = null) },
                                label = { Text(title) },
                                colors = NavigationBarItemDefaults.colors(
                                    indicatorColor = Color(0xFFEBEAFE),
                                    selectedIconColor = Color(0xFF3533BD),
                                    selectedTextColor = Color(0xFF3533BD),
                                    unselectedTextColor = Color(0xFF5E606E),
                                    unselectedIconColor = Color(0xFF5E606E),
                                ),
                            )
                        }
                    }
                }
            }
        }
    }

    override fun onPause() {
        stopAudio()
        voice?.stop()
        super.onPause()
    }

    override fun onDestroy() {
        stopAudio()
        audioFile?.delete()
        if (::web.isInitialized) web.destroy()
        voice?.shutdown()
        store.close()
        super.onDestroy()
    }
}
