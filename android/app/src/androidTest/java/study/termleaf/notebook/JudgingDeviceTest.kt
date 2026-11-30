@file:OptIn(com.google.firebase.ai.type.PublicPreviewAPI::class)

package study.termleaf.notebook

import android.content.Context
import android.net.ConnectivityManager
import android.os.SystemClock
import android.util.Log
import androidx.test.core.app.ActivityScenario
import androidx.test.platform.app.InstrumentationRegistry
import com.google.firebase.Firebase
import com.google.firebase.ai.ondevice.FirebaseAIOnDevice
import com.google.firebase.ai.InferenceMode
import com.google.firebase.ai.InferenceSource
import com.google.firebase.ai.OnDeviceConfig
import com.google.firebase.ai.ai
import com.google.firebase.ai.type.GenerativeBackend
import com.google.firebase.ai.ondevice.OnDeviceModelStatus
import kotlinx.coroutines.delay
import kotlinx.coroutines.runBlocking
import kotlinx.coroutines.withTimeout
import org.junit.Assert.*
import org.junit.Assume.assumeTrue
import org.junit.Test

/** Opt-in integration checks. The offline test briefly disconnects a dedicated lab phone. */
class JudgingDeviceTest {
    private val instrumentation get() = InstrumentationRegistry.getInstrumentation()
    private fun note(value: String) = Log.i("TermleafJudge", value)

    @Test fun publicAndroidKeyCannotCallCloudDirectly() {
        assumeTrue(InstrumentationRegistry.getArguments().getString("termleafLab") == "true")
        ActivityScenario.launch(MainActivity::class.java).use {
            runBlocking {
                val model = Firebase.ai(backend = GenerativeBackend.agentPlatform("global"), useLimitedUseAppCheckTokens = true)
                    .generativeModel(modelName = "gemini-3.5-flash-lite", onDeviceConfig = OnDeviceConfig(mode = InferenceMode.ONLY_IN_CLOUD))
                val failure = runCatching {
                    withTimeout(60_000) { model.generateContent("Describe a tram.") }
                }.exceptionOrNull()
                val reason = generateSequence(failure) { it.cause }.mapNotNull { it.message }.joinToString(" ")
                assertTrue("The public client must be denied by the API-key restriction",
                    reason.contains("blocked", ignoreCase = true) || reason.contains("API_KEY_SERVICE_BLOCKED"))

            }
        }
    }

    @Test fun downloadedModelAnswersWithoutNetwork() {
        assumeTrue(InstrumentationRegistry.getArguments().getString("termleafLab") == "true")
        ActivityScenario.launch(MainActivity::class.java).use {
            runBlocking {
                fun prop(name: String) = instrumentation.uiAutomation.executeShellCommand("getprop " + name).let {
                    android.os.ParcelFileDescriptor.AutoCloseInputStream(it).use { stream -> stream.readBytes().decodeToString().trim() }
                }
                note("Physical device=" + android.os.Build.MODEL + ", verifiedBoot=" + prop("ro.boot.verifiedbootstate") + ", locked=" + prop("ro.boot.flash.locked"))
                // Fresh lab devices may still be initializing Google Play services and AICore.
                val deadline = SystemClock.elapsedRealtime() + 300_000
                var state = FirebaseAIOnDevice.checkStatus()
                while (state == OnDeviceModelStatus.UNAVAILABLE && SystemClock.elapsedRealtime() < deadline) {
                    delay(10_000)
                    state = FirebaseAIOnDevice.checkStatus()
                }
                note("AICore status=" + when (state) { OnDeviceModelStatus.AVAILABLE -> "available"; OnDeviceModelStatus.DOWNLOADABLE -> "downloadable"; OnDeviceModelStatus.DOWNLOADING -> "downloading"; else -> "unavailable" })
                assertNotEquals("AICore does not offer this model on the lab phone", OnDeviceModelStatus.UNAVAILABLE, state)
                if (state != OnDeviceModelStatus.AVAILABLE) withTimeout(540_000) {
                    FirebaseAIOnDevice.download().collect { update -> note("Model download ${update.javaClass.simpleName}") }
                }
                assertEquals(OnDeviceModelStatus.AVAILABLE, FirebaseAIOnDevice.checkStatus())
                val cm = instrumentation.targetContext.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
                fun command(s: String) = instrumentation.uiAutomation.executeShellCommand(s).let {
                    android.os.ParcelFileDescriptor.AutoCloseInputStream(it).use { stream -> stream.readBytes().decodeToString().trim() }
                }
                val wifi = command("settings get global wifi_on") == "1"
                val data = command("settings get global mobile_data") != "0"
                try {
                    command("svc wifi disable")
                    command("svc data disable")
                    withTimeout(25_000) { while (cm.activeNetwork != null) delay(500) }
                    val model = Firebase.ai(backend = GenerativeBackend.agentPlatform("global"), useLimitedUseAppCheckTokens = true)
                        .generativeModel(modelName = "gemini-3.5-flash-lite", onDeviceConfig = OnDeviceConfig(mode = InferenceMode.ONLY_ON_DEVICE))
                    val result = withTimeout(100_000) { model.generateContent("The fictional Merewick ledger lists 18 stalls in 1842 and 27 stalls in 1846. How many more stalls were recorded in 1846? Use a digit.") }
                    note("Offline source=${result.inferenceSource}, answer=${result.text}")
                    assertNull(cm.activeNetwork)
                    assertEquals(InferenceSource.ON_DEVICE, result.inferenceSource)
                    assertTrue(Regex("\\b(9|nine)\\b", RegexOption.IGNORE_CASE).containsMatchIn(result.text.orEmpty()))
                } finally {
                    if (data) command("svc data enable")
                    if (wifi) command("svc wifi enable")
                }
            }
        }
    }
}
