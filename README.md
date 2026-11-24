# Termleaf

Termleaf keeps a student's question, the figure or passage behind it, and their attempts to answer it in one portable notebook. A first-time student can read, write, practice and rehearse without creating an account or downloading a model.

**On this Mac**, double-click **Open Termleaf in Chrome.command**, then choose **Try a sample lesson**. Keep the launcher's Terminal window open while studying. The included build and both original lessons work locally. Choose **Use my material** to begin with your own question, notes, image, selected PDF page or audio clip.

[Five-minute student guide](docs/novice.pdf) · [Accessible Markdown guide](docs/novice.md) · [Builds and maintainer instructions](docs/maintainer.md) · [Test results and limits](docs/evidence.md)

## Test on your Mac and iPhone

Open the [interactive owner checklist](http://localhost:4176/owner-test/) on this Mac. Each test gives the exact controls, downloadable input and expected result. The guide also works in [PDF](docs/owner-test/Termleaf-owner-test-guide.pdf) or [Markdown](docs/owner-test/Termleaf-owner-test-guide.md). The [owner preflight record](evidence/owner-preflight.json) identifies the tested builds and open checks.

## Try the handoff

The Chrome side panel previews an actual crop or quotation before saving it. Pin a second passage to the same question, then export the notebook. In the receiving app choose **Open an offline copy**. The included Chrome capture contains two pins and is ready to import.

[Captured notebook](fixtures/chrome-capture.termleaf) · [Android screen recording](evidence/Android-offline-handoff.mp4) · [Mac physical Wi-Fi test session replay](evidence/Mac-offline-session-replay.mp4)

## How it works

| Layer | Implementation |
| --- | --- |
| Capture | Manifest V3, a user-activated Chrome side panel and a transient visible-tab screenshot. The saved crop has normalized coordinates. Text pins retain their locator and context. |
| Study | TypeScript reader, source comparison, explanations, source revisions, selected-source tests, oral or typed takes, review dates and local feedback. A citation opens the saved version. |
| Desktop persistence | IndexedDB commits each change. A service worker caches the web application and original course handouts. Multiple editing tabs preserve divergent variants. |
| Mobile persistence | SwiftUI hosts WKWebView and Compose hosts Android WebView. Both use the bundled study UI and native bridges for SQLite, Files, audio recording and Firebase. |
| Transfer | Version 1 ZIP with a manifest, records and hash-addressed assets. Verify the whole incoming copy before activation. The learner can include or omit media. |
| Model use | Firebase AI Logic on each platform. Local and cloud actions use separate routing. Model output appears for review. Verified numerical figure keys use the source readings. Free responses use cited guides and self-review. |
| Attestation | A registered reCAPTCHA Enterprise site key on web, App Attest on Apple and Play Integrity on Android. Cloud consent covers the displayed material and current request. |

The web model runs fresh, single-turn questions, reading notes or writing suggestions against selected text. Photos and scanned pages can carry an editable description. Where available, the cloud consent screen can include a selected image or recording. Rehearsal works with confirmed text even on a device without local speech recognition. Model success and fallback behavior differ by device. See the evidence matrix before describing a route in a demo.

[Web hybrid SDK](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started) · [Android hybrid SDK](https://firebase.google.com/docs/ai-logic/hybrid/android/get-started) · [Apple hybrid SDK](https://firebase.google.com/docs/ai-logic/hybrid/ios/get-started) · [App Check](https://firebase.google.com/docs/ai-logic/app-check) · [Chrome side panel](https://developer.chrome.com/docs/extensions/reference/api/sidePanel)

## Repository

- `src/` holds the notebook model, study UI, local persistence, validation, transfer, speech and Firebase routing.
- `extension/`, `ios/` and `android/` hold their platform entry points. `public/material/` holds the original classroom sources.
- `contract/` and `fixtures/` contain the exchange schemas, example and rejection cases.
- `dist/` is the web build. `builds/` contains the unpacked extension, a zipped extension, Android APK and both Apple builds.
- `tools/` contains builds and test runners. `evidence/` contains measured results, screenshots and recordings.

The code and original examples use the MIT license. The original leaf-and-nib mark and illustrated cover were created for Termleaf. [License](LICENSE) · [Artwork provenance](brand/assets.md) · [Dependency notices](docs/notices.md)

[English submission draft](docs/submission-draft.md) · [Demo script](docs/demo-script.md) · [Official hackathon rules](https://firebasehybridaihackathon.devpost.com/rules)

