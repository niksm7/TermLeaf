# Termleaf

Termleaf keeps a student's question, the figure or passage behind it, and their attempts to answer it in one portable notebook. A first-time student can read, write, practice and rehearse without creating an account or downloading a model.

**On this Mac**, double-click **Open Termleaf in Chrome.command**, then choose **Try a sample lesson**. Keep the launcher's Terminal window open while studying. Choose **Explore activities** for a three-step investigation, debate, drawing or drama rehearsal. Four more activities are available in the picker. Finished activities become sources for writing and practice. The included build and both original lessons work locally. Choose **Use my material** to begin with your own question, notes, image, selected PDF page or audio clip.

[Five-minute student guide](docs/novice.pdf) · [Accessible Markdown guide](docs/novice.md) · [Builds and maintainer instructions](docs/maintainer.md) · [Test results and limits](docs/evidence.md)

## Test on your Mac and iPhone

Open the [interactive owner checklist](http://localhost:4176/owner-test/) on this Mac. Each test gives the exact controls, downloadable input and expected result. The guide also works in [PDF](docs/owner-test/Termleaf-owner-test-guide.pdf) or [Markdown](docs/owner-test/Termleaf-owner-test-guide.md). Current model, app and device checks are in the [1.2 release record](docs/integrated-release.md).

The current cloud provider is Vertex AI. The [cloud activity result](evidence/integrated-cloud.json) records the real model endpoint and the reopened citation. The [device-first check](evidence/vertex-local.json) records a local answer with zero cloud-model requests.

## Try the handoff

The Chrome side panel previews an actual crop or quotation before saving it. Pin a second passage to the same question, then export the notebook. In the receiving app choose **Open an offline copy**. The included Chrome capture contains two pins and is ready to import.

[Captured notebook](fixtures/chrome-capture.termleaf) · [Android screen recording](evidence/Android-offline-handoff.mp4) · [Mac physical Wi-Fi test session replay](evidence/Mac-offline-session-replay.mp4)

## How it works

| Layer | Implementation |
| --- | --- |
| Capture | Manifest V3, a user-activated Chrome side panel and a transient visible-tab screenshot. The saved crop has normalized coordinates. Text pins retain their locator and context. |
| Study | TypeScript reader, source comparison, explanations, source revisions, selected-source tests, oral or typed takes, review dates and local feedback. A citation opens the saved version. |
| Desktop persistence | IndexedDB commits each change. A service worker caches the web application and original course handouts. Multiple editing tabs preserve divergent variants. |
| Mobile persistence | SwiftUI hosts WKWebView and Compose hosts Android WebView. Both use the bundled study UI and native bridges for SQLite, Files and audio recording. |
| Transfer | Study-only notebooks use version 1. Activity notebooks use version 2 with the activities capability and hash-checked media. Verify the whole incoming copy before activation. The learner can include or omit media. |
| Feedback | The reading guide, written explanation, practice builder and confirmed rehearsal takes use Firebase AI Logic. Every activity offers a revision and a follow-up question against the student’s source. Quoted evidence is checked against the saved text before it can be kept. |
| Model routing | Chrome and eligible Android devices use Gemini locally. Eligible iPhones use Apple Foundation Models through Firebase. A ready local model handles text on the device. When it is unavailable, the app previews the material and asks permission to send it through Firebase AI Logic and App Check to Gemini on Vertex AI. |

Choose **Campus field methods → Start a source activity → Debate**. Write an opening claim, continue, and select **Get feedback on my work**. Saved activity feedback is portable with the notebook. **Offline copy** shows model availability. Prepared work, capture, editing and practice can be used immediately.

[Web hybrid SDK](https://firebase.google.com/docs/ai-logic/hybrid/web/get-started) · [Android hybrid SDK](https://firebase.google.com/docs/ai-logic/hybrid/android/get-started) · [Apple hybrid SDK](https://firebase.google.com/docs/ai-logic/hybrid/ios/get-started) · [App Check](https://firebase.google.com/docs/ai-logic/app-check) · [Chrome side panel](https://developer.chrome.com/docs/extensions/reference/api/sidePanel)

## Repository

- `src/` holds the notebook model, study UI, local persistence, validation, transfer, speech and Firebase routing.
- `extension/`, `ios/` and `android/` hold their platform entry points. `public/material/` holds the original classroom sources.
- `contract/` and `fixtures/` contain the exchange schemas, example and rejection cases.
- `dist/` is the web build. `builds/` contains the unpacked extension, a zipped extension, Android APK and both Apple builds.
- `tools/` contains builds and test runners. `evidence/` contains measured results, screenshots and recordings.

The code and original examples use the MIT license. The original leaf-and-nib mark and illustrated cover were created for Termleaf. [License](LICENSE) · [Artwork provenance](brand/assets.md) · [Dependency notices](docs/notices.md)

[English submission draft](docs/submission-draft.md) · [Demo script](docs/demo-script.md) · [Official hackathon rules](https://firebasehybridaihackathon.devpost.com/rules)

