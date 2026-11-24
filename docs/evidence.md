# Termleaf engineering evidence

[Current Vertex AI results and device coverage](integrated-release.md) · [Earlier 1.1 results](student-release.md). The earlier research-build evidence follows.

**24 November 2026 · Termleaf 1.0.0 · local prepublication build.** A Chrome capture traveled to the Android emulator. The phone app saved the student's work with its network disconnected. A separate test on this physical Mac generated and completed a fresh, source-linked AI question with Wi-Fi switched off. The physical iPhone results below were updated after the initial test run. Uncoached human usability remains open.

[Raw Android handoff video, 77 seconds](../evidence/Android-offline-handoff.mp4) · [Mac Chrome session replay, 32 seconds](../evidence/Mac-offline-session-replay.mp4) · [Student test guide](novice.pdf)

## Owner preflight on 24 November

The latest signed iPhone app, 1.0 (2), installed and launched. A temporary diagnostic on the physical iPhone 17 returned **53 cm** using the Apple system model through Firebase. Its network was connected. The ordinary app was installed and launched again afterward. On the Mac, Chrome generated **12 °C** from the selected sample and the local-then-cloud route reached provider quota after the App Check initialization fix. The two-tab extension capture passed in Chrome for Testing. Loading the unpacked build in the owner’s daily Chrome profile remains a manual step. The owner guide downloads, PDF-page import, image, audio playback, video source and saved checklist results passed in Chrome.

[Owner test guide](owner-test/Termleaf-owner-test-guide.pdf) · [Preflight and test scope](../evidence/owner-preflight.json)

## First five minutes

All measurements below are engineering automation on the stated equipment. They include scripted clicks and typed or programmatically filled answers. **Uncoached student participants: 0.** We cannot infer human completion times, the four-out-of-five target, learning gains or a competition score from these results.

| First-use environment | Observed journey | Elapsed |
| --- | --- | --- |
| Installed Chrome 158.0.8127.88, new isolated profile, model unavailable | Open sample, follow Figure 2 citation, write and save, reload, resume, answer one numerical item and reach checked review. Includes automated screenshots. | 0.62 s. [Record](../evidence/chrome-acceptance.json) |
| Same physical Mac, regular Chrome profile, unused loopback origin, device model available | Open sample, inspect the reading, save one explanation and finish the prepared practice loop. | 0.57 s from QA page start, 0.427 s for the actions after the readiness probe. [Record](../evidence/chrome-model-ready-first-use.json) |
| Pixel-family Android emulator, API 36, model unavailable | Open sample, read citation, save draft and finish one prepared numeric item. Timing starts once the WebView is attached, and includes UI pacing. | 5.874 s. [Record](../evidence/android-first-use.json) |
| iPhone 17 simulator, iOS 26.5 | Source citation, edit, terminate app, reopen saved work, finish three mixed questions and reach review through native keyboard interaction. This run used an existing test notebook. | See native test result. [Record](../evidence/ios-simulator.json) |

In 12 Chrome warm opens, the measured reader availability was 17 ms at the median and 39 ms at p95. The fixtures and device matter to these numbers. [Chrome measurements](../evidence/chrome-acceptance.json)

The iOS test exposed a keyboard that covered the next action. The shipping app adds a reachable **Done** control. The large-text test exposed a figure table that widened a 320 px viewport to 385 px. The revised reader, practice setup and rehearsal each fit 320 px with the root text size doubled. The test also followed the keyboard skip link, dismissed a dialog with Escape and set reduced motion. Human VoiceOver/TalkBack and platform-wide dynamic-type testing remain open. [Reading checks](../evidence/reading-accessibility.json)

## What passed

| Surface | Observation | Evidence |
| --- | --- | --- |
| Chrome MV3 | Actual two-tab capture in Chrome for Testing 158.0.8127.18. Cropped a visible figure, added a question, linked a selected marking note, previewed the crop and exported 106,908 bytes. | [Capture result](../evidence/chrome-capture.json) · [Side panel](../evidence/05-capture-panel.png) · [Importable notebook](../fixtures/chrome-capture.termleaf) |
| Personal material | Created a separate notebook, preserved its draft across import and kept both divergent edits. A two-page PDF test imported only page 2, retained the rendered page, and extracted the 42 mm calibration sentence. | [Media and recovery](../evidence/media-and-recovery.json) |
| Prepared practice and rehearsal | Science and fictional history each retained two takes. The cooling retry used 20-minute readings. A revised 48 °C reading produced a 10 °C key and earlier attempts kept their version. The exam resumed at question two after reopening. | [Browser journey](../evidence/chrome-acceptance.json) · [Rehearsal](../evidence/03-rehearsal.png) |
| Android transfer and restart | Imported both Chrome pins through Android Files. Re-import recognized the same version. Airplane mode was on and a route probe failed. The app saved an explanation and a prepared attempt, survived a cold process restart and restored the radio settings. The SDK reported the emulator model unavailable. | [Android journey](../evidence/android-journey.json) · [Raw screen recording](../evidence/Android-offline-handoff.mp4) |
| Microphone and playback | Tested a denied Android microphone request, continued with typing, allowed a subsequent request, recorded native AAC, saved a take and observed its playback time advance after relaunch. Restored the emulator's original microphone permission. Chrome separately captured synthetic microphone input and excluded or retained it according to the export choice. | [Android permissions and recording](../evidence/android-audio.json) · [Playback](../evidence/android-playback.json) · [Web media](../evidence/media-and-recovery.json) |
| File integrity | Verified a ZIP round trip, hashes, versioned source identity, media exclusions and preserved audio. The corrupt and future-version fixtures were rejected while the existing notebook remained usable. | [Contract checks](../evidence/contract-checks.json) · [Schemas](../contract/) |
| Native build and signing | Android debug APK built and installed. Both iOS architectures built. The device signature passed verification and the signed Termleaf app installed on the paired physical iPhone 17. The simulator completed XCTest. | [Builds](../builds/) · [Physical iPhone](../evidence/iphone-device.json) · [Simulator result](../evidence/ios-simulator.json) |
| Cloud registration and rejection | Approved account and explicit target verified, three client apps registered, AI Logic App Check enforcement enabled. The production reCAPTCHA Enterprise exchange returned HTTP 200 on loopback. Firebase AI Logic received the SDK request and returned HTTP 429 for depleted prepayment credits. | [Configuration readback](../evidence/firebase-registration.json) · [HTTP results](../evidence/cloud-inference.json) |

A fresh-directory install from the npm lockfile passed TypeScript checking and built a byte-identical web distribution. The build guard rejected a deliberately different project target before initializing an SDK. [Clean build check](../evidence/clean-build.json) · [Artifact hashes](../builds/SHA256SUMS.txt)

## Fresh inference during a physical cut

The physical Mac used a model-ready Chrome profile. Each completed run disabled Wi-Fi, failed an external HTTPS probe, generated new random water levels after Chrome's offline event, called Firebase AI Logic in local-only mode, checked the SDK's on-device source and saved the accepted question and answer before reconnecting.

| Completed run | Fresh readings | Time to review | Record |
| --- | --- | --- | --- |
| First | 54 → 63 cm | 2.818 s | [Question](../evidence/mac-network-cut.json) · [Radio](../evidence/mac-radio.json) |
| Second | 49 → 57 cm | 3.871 s | [Question](../evidence/mac-network-cut-second.json) · [Radio](../evidence/mac-radio-second.json) |
| Session replay | 48 → 53 cm | 11.004 s | [Question](../evidence/mac-network-cut-recorded.json) · [Radio](../evidence/mac-radio-recorded.json) · [Replay](../evidence/Mac-offline-session-replay.mp4) |

Median across these three completed runs was **3.871 s**. A separate recording attempt restored the network before the question review finished. Its guard rejected the run. That attempt is excluded from the median. In the final replay the model asked for the change in level, quoted the selected source and returned 5 cm. The replay renders recorded states of the live fixture tab at their observed times. The physical-radio log is independent of the browser. [Rejected run](../evidence/mac-early-restore.json)

## What remains unverified or incomplete

- **Physical phones.** The physical iPhone 17 now launches the signed app and passed a local-model diagnostic. The full two-device handoff with the physical iPhone radios off, physical microphone and speech tests, and production App Attest remain open. The development profile reached its installed-app limit when adding the separate UI-test runner. The latest simulator completed the UI test in 37.591 seconds. Android physical inference and Play Integrity require an eligible handset and suitable distribution. The emulator proves prepared study, storage and audio.
- **Cloud tests.** The migrated Chrome debate flow returned and saved a cited response on Vertex AI. Chrome also sent an explicitly selected water-level image, accepted the resulting question and completed practice. Cloud audio and physical-phone generation still need separate tests. [Image practice test](../evidence/vertex-image.json) [Attested Vertex response](../evidence/integrated-cloud.json)
- **Product limits.** Native apps share the reader UI with web and use native platform services. Offline image reasoning currently uses a saved description. A scanned page needs a description for prepared practice. A remote video pin preserves its timestamp and excerpt. Fresh-set generation is bounded, can omit unverified candidates and uses the selected source excerpts. Complex multi-source model synthesis, adaptive token budgeting, a general topic optimizer and comprehensive teacher-grade rubric evaluation remain incomplete.
- **Judge access.** The local launcher, builds and draft are available. The public hosted URL and its attestation test, public repository, public English YouTube demonstration and actual submission have not been published. The signed iPhone development archive includes device provisioning information and belongs in the private handoff. [Maintainer guide](maintainer.md) · [Official rules](https://firebasehybridaihackathon.devpost.com/rules)
