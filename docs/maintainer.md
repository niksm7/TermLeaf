# Maintainer guide

## Run the delivered builds

| Runtime | Open or install |
| --- | --- |
| Mac web | Double-click **Open Termleaf in Chrome.command** at the root. It uses the installed Chrome and system Python on loopback port 4176. The student launcher opens localhost. Automated tests use 127.0.0.1, which keeps their notebooks in a separate browser origin. Keep the launcher's origin for existing notebooks. The learner needs no package installation. |
| Chrome capture | Open `chrome://extensions`, enable Developer mode, choose **Load unpacked**, and select `builds/chrome-extension`. Pin Termleaf to the toolbar. Open one of the original handouts from the running web app and click the extension toolbar icon in each tab you wish to capture. The extension also has its own notebook reader. Use a course-file export to cross browser origins. |
| Android | The installed emulator has the tested package. The local installation build is [Termleaf-Android.apk](../builds/Termleaf-Android.apk). For another test device with USB debugging, use `adb install -r builds/Termleaf-Android.apk`. |
| iOS simulator | Unzip [Termleaf-iOS-Simulator.zip](../builds/Termleaf-iOS-Simulator.zip). On an arm64 Mac with a booted iOS 26 simulator, run `xcrun simctl install booted /path/to/Termleaf.app` and `xcrun simctl launch booted study.termleaf.notebook`. |
| Physical iPhone | [Termleaf-iPhone-Development.zip](../builds/Termleaf-iPhone-Development.zip) contains the development-signed app for the registered device. Unzip and install with Xcode's Devices and Simulators window. Build 1.2 (6) was installed and launched on the registered iPhone. To reinstall, connect and unlock it and double-click **Install Termleaf on iPhone.command** in the project folder. If iOS displays an untrusted-developer message, verify the signing identity on the device before trusting it. |

## Owner test on this Mac

The [owner checklist](http://localhost:4176/owner-test/) runs on the same loopback server as the reader. Its downloads come from `docs/owner-test/files/`. The signed iPhone build is 1.2 (6) and the unpacked Chrome capture is 1.2.3. The same app includes the Firebase AI Logic and App Check paths. See [the 1.2 release record](integrated-release.md) for live results. See the [owner preflight](../evidence/owner-preflight.json) for model and profile details.

## Build from source

Use Node 24, npm, Chrome and the checked-in lockfile. A clean browser test creates its own temporary profile.

```sh
npm ci
npm run check
npm run build
npm start
```

In another terminal, run the following from the repository root. The tests use the locally running app. The generated Chrome export is also used by the Android journey.

```sh
npm test
node tools/conformance.mjs
node tools/media-and-recovery.mjs
node tools/reading-check.mjs
```

For Chrome's unpacked-extension automation, set `TERMLEAF_CHROME` to the Chrome for Testing executable path and run that script. It opens original local handouts in two tabs. Normal Chrome can load the same extension manually. Re-running the capture test produces new fixture IDs and checksums. Review the evidence before replacing a delivered fixture.

For Android, install JDK 17, Android SDK Platform 36 and platform-tools. Point `JAVA_HOME` and `ANDROID_HOME` to those installations, then run `./android/gradlew -p android assembleDebug`. The project includes the Gradle 8.14.4 wrapper. The app targets API 36 and has a minimum API of 26. UI and prepared exercises were tested on API 36. The optional on-device model has substantially narrower hardware eligibility.

For Apple, install Xcode with the iOS 26 SDK and simulator runtime. Open `ios/Termleaf.xcodeproj`, select the Termleaf scheme and choose a simulator or your development device. The Swift package lockfile is included. To run the UI test from the command line, use the following with an installed simulator name and system version.

```sh
xcodebuild -project ios/Termleaf.xcodeproj -scheme Termleaf \
  -destination 'platform=iOS Simulator,name=iPhone 17,OS=26.5' \
  -parallel-testing-enabled NO test
```

Device builds require an authorized team and profile for the bundle ID. Release configuration requests the production App Attest entitlement and requires a matching provisioning profile. The development-signed ZIP includes the provisioning profile for the test phone and should stay in the private handoff. The checked-in Xcode project is sufficient for normal builds. Regenerate it with XcodeGen 2.44.1 after modifying `ios/project.yml`. Run the web build before either mobile build so that the platform apps receive the same reader assets.

## Firebase and device capabilities

The web lockfile resolves Firebase JS 12.19.0. Web local generation explicitly uses `ONLY_ON_DEVICE`, awaits model initialization and checks the returned inference source. Chrome's browser model, the origin, language and device must all be eligible. This implementation sends text to the local model. The Web SDK requires eligible desktop Chrome 139 or later and documents single-turn text or text with JPEG/PNG. Download readiness and local speech status have separate controls. [Firebase web hybrid](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started)

Android uses Firebase AI 18.2.0, the 16.0.0-beta08 on-device component and Play Integrity. The native adapter checks the SDK status and response source. The Android hybrid preview documents one bitmap, a 4,000-token request limit and a recommendation to keep output within 256 tokens. The implementation uses bounded text chunks and a 3,000-character source cap. A character cap alone cannot guarantee an exact model token budget. [Firebase Android hybrid](https://firebase.google.com/docs/ai-logic/hybrid/android/get-started)

Apple pins Firebase 12.19.3 because that release exposes the Firebase wrapper for Foundation Models used by this implementation. Local generation creates a system-model session. The pinned SDK returns the Apple system-model identifier in rawResponse.modelVersion. Termleaf checks that identifier before labeling an answer as on-device. The Apple guide lists a 4,096-token limit. iOS 26, Apple Intelligence eligibility, model availability and language readiness are separate conditions. Native speech recognition requests strict on-device recognition when supported. [Pinned Firebase Apple source](https://github.com/firebase/firebase-ios-sdk/tree/12.19.3/FirebaseAI) · [Apple hybrid guide](https://firebase.google.com/docs/ai-logic/hybrid/ios/get-started) · [Apple speech capability](https://developer.apple.com/documentation/speech/sfspeechrecognizer/supportsondevicerecognition)

All three clients select the Agent Platform Gemini API (formerly Vertex AI) in the global location. The cloud route requests `gemini-3.5-flash-lite` with a limited-use App Check token. Client registration IDs and site keys are public app configuration. Keep credentials, signing keys and App Check debug tokens out of the repository. Registration alone cannot prove production attestation from a phone. [App Check for Firebase AI Logic](https://firebase.google.com/docs/ai-logic/app-check)

## Private project handoff

The approved target is `termleaf-515623`. The intended operator account was verified through gcloud and application-default credentials before mutations. Global Firebase CLI login belongs to another account. An isolated CLI config used the verified credentials and an explicit project flag. Firebase was attached to the owner's existing Cloud project. Web, Android and iOS apps were registered. AI Logic and attestation were configured. The AI Logic enforcement service was read back as **ENFORCED**. Global CLI defaults were preserved.

Billing was already attached to `termleaf-515623`. The migration enabled `aiplatform.googleapis.com`. The Chrome activity received an App Check token and a successful response for `locations/global/publishers/google/models/gemini-3.5-flash-lite`. It saved and reopened a source-verified quotation. Repeat the live synthetic check with a running local app and `node tools/ai-activity-test.mjs --cloud`. The signed development phone profile lacks the App Attest entitlement. A provisioned physical build is required for that cloud test. [Browser test](../evidence/integrated-cloud.json)

## Repeat the physical tests

`tools/android-journey.mjs` uses an emulator serial, the Android Files picker and its debug WebView to exercise the real app. It temporarily toggles emulator radios and restores them in a finally block. Keep adb in PATH. `tools/android-audio.mjs --playback` checks playback position on the saved test take. The interactive permission test expects a fresh emulator microphone permission state.

For the physical Mac test, use a Chrome profile with the model ready. Run `TERMLEAF_PROOF_RECORD=1 python3 tools/physical-proof.py` from the root, open `http://127.0.0.1:4179/offline-proof#record` in that profile, and wait for the **Armed** message. Run `python3 tools/record-physical-cut.py --cut-wifi` on a Mac whose Wi-Fi is en0, with permission to interrupt it briefly. The experiment generates new source readings after the actual offline event. The runner checks the radio and an external HTTPS probe, and independently schedules radio restoration. With the ordinary local web server on port 4176, `node tools/render-session.mjs` renders the captured fixture tab into an MP4 with its measured timing. The Android MP4 is a raw screen recording. The Mac MP4 is explicitly labeled as a browser session replay.

## Competition handoff

The local web build and Android install are available for review. Public judge access, the public open-source repository, a public English YouTube video of at most three minutes and the submission are outstanding. The deadline in the current rules is **1 December 2026 at 2 a.m. Dubai time**. The four criteria are equally weighted. [Official rules](https://firebasehybridaihackathon.devpost.com/rules)
