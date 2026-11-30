# Termleaf

**Your textbook answers back. Offline.** Would you change trams if your connection took five minutes longer? Could you defend a claim about a town from two old market ledgers? Bring a page, then ask the question that occurs to you halfway home. Termleaf uses Firebase AI Logic to help students reason about their own pages, debate a topic, rehearse an answer and check the evidence.

[Download the desktop study desk](https://github.com/niksm7/TermLeaf/raw/refs/heads/main/builds/Termleaf-Desktop.zip) · [Download the Chrome extension](https://github.com/niksm7/TermLeaf/raw/refs/heads/main/builds/Termleaf-Chrome-Extension.zip) · [Download the Android APK](https://github.com/niksm7/TermLeaf/raw/refs/heads/main/builds/Termleaf-Android.apk) · [Try the transit map](https://storage.googleapis.com/termleaf-515623-showcase/submission/v3/museum-tram.pdf) · [Try the history ledger](https://storage.googleapis.com/termleaf-515623-showcase/submission/v3/merewick-ledger.pdf)

<img src="https://storage.googleapis.com/termleaf-515623-showcase/submission/v2/01-termleaf-cover.jpg" alt="Termleaf’s study desk with the sample heat experiment and four more study activities" width="720">

## Try Termleaf

**Desktop Chrome** gives you the clearest test of both cloud and on-device AI. Extract the desktop ZIP above. From the extracted folder, run `python3 tools/serve-local.py` on macOS or Linux, or `py -3 tools/serve-local.py` on Windows. Keep the terminal open and visit `http://localhost:4176/open-study-desk.html` in Chrome. Python 3 is required for this packaged launcher. The launcher serves the app files on your computer. While you have internet access, Chrome signs in with Firebase. A private judge entitlement and Firebase App Check authorize each online Gemini request. Judges paste the supplied setup URL in their profile and use the supplied account. The local client checks the destination before sending credentials or study material. Keep the local server running when you disconnect.

**Chrome extension** is the quickest way to try Termleaf. Sign in and paste your private judge setup URL once, then save a passage or crop a figure, then choose **Ask Gemini online** beside the original page. The judging account includes cloud access. With a compatible model downloaded, **Ask on this device** works offline. [Try the worksheet](https://storage.googleapis.com/termleaf-515623-showcase/submission/v4/market-town.html).

**Android** installs directly from the APK. Sign in online with the private judging account, paste the supplied judge setup URL in your profile and select **Use online AI when needed**. The APK uses Firebase App Check with a package-registered reCAPTCHA Enterprise provider for sideloaded installations. On a physical Galaxy S26+, the judge account signed in and Gemini read the museum tram map and answered the delayed-transfer question. A physical Pixel 10 Pro also reached cloud Gemini. The emulator and an unlocked Pixel 11 lab image failed production attestation. For offline use, open **Avatar → Offline AI setup** and wait for a supported phone to report **Ready** on Wi-Fi. Use the printable sources on iPhone as well.

## Three questions to try

1. **Read a transit map.** Open *The last tram to the museum* in the Library. Ask “Which route is quicker if it takes five extra minutes to change at Union?” Check against the map. The direct route takes 19 minutes. Changing at Union normally takes 17 and now takes 22.
2. **Defend a historical claim.** In **Rehearse for a verbal exam**, select *Did a bridge change the market?* and add “Challenge my evidence for saying the bridge brought more traders.” Try “There were nine more toll-paying stalls.” Name one detail the ledger leaves out when the examiner follows up.
3. **Debate a choice.** In **Debate a topic**, try “Public buildings should install solar panels first.” Look up sources online, reopen the saved brief and argue the other side offline. For a creative change of pace, sketch a fox holding a station key in **Chill zone** and write its first line.

The science handout used in the iPhone film remains available for reproducing its measurements. [Download the original film handout](https://storage.googleapis.com/termleaf-515623-showcase/submission/v2/cooling-at-20-minutes.pdf)

## Five ways to study the same material

| Activity | What you can do |
| --- | --- |
| **Engage with your book** | Import a PDF, pick the sample, or make a notebook from photos and pasted text. Turn pages, zoom or enhance contrast, select a diagram and ask about it. |
| **Debate a topic** | Start from a book or a motion. Look up linked Wikipedia excerpts online, then reopen the brief and challenge the argument offline. |
| **Rehearse for a verbal exam** | Combine books and context. Listen to a question, record or type an answer, edit the transcript, then respond to feedback. Speech availability depends on device support. |
| **Prepare for an exam** | Choose pages across books, add notes or images, and practice with multiple choice, written questions, mixed sets or flashcards. Review completed sets in Sessions. |
| **Chill zone** | Pick a colour, sketch a character and write its first scene. The first story turn saves a Gemini caption when online AI is allowed. Reopen the story offline and carry its details into the next scene. |

**Desk** resumes your reading. **Library** holds books and portable notebooks. **Sessions** reopens conversations, drawings and practice. The book picker accepts extra text and images. Profiles and libraries are local to each account on each installation. You can transfer a notebook as a file.

## When the connection changes

| Where you study | What happens |
| --- | --- |
| **iPhone** | Select a region and give Gemini permission to caption it online. Once disconnected, the Apple text model uses that saved description for new questions. Look for **On-device AI · saved caption**. |
| **Desktop Chrome** | With a ready image-capable local model, Gemini Nano can read a new crop offline through Firebase AI Logic. The answer is labeled **On-device image AI**. |
| **Cloud** | Approved judges can send selected material to Gemini from the side panel, desktop desk or native apps. The server verifies Firebase sign-in, judge access and App Check before forwarding the request to Firebase AI Logic. Public installations can use on-device AI and guided study. |
| **Any device without a ready model** | Books, saved sources, conversations and source-based exercises remain available. The app labels prepared practice. Load the web app once online so the browser can cache it. Installed apps bundle their files. |

The iPhone and desktop Chrome paths are demonstrated on hardware. A disconnected Galaxy S26+ revealed a source-based history flashcard. None of the three Android lab phones offered a model download. The Samsung had the factory AICore stub and its Play Store required sign-in to update it. Android generative replies after download remain unverified on these devices. Open **Offline AI setup** before going offline to check text, image and speech readiness. Chrome can offer a model download. Apple manages its model through **Settings → Apple Intelligence & Siri**.

<img src="https://storage.googleapis.com/termleaf-515623-showcase/submission/v2/07-hybrid-architecture.jpg" alt="Two routes for a selected figure: Gemini cloud captions for iPhone and fresh-pixel inference on desktop Chrome" width="720">

## Capture a figure from Chrome

1. Unzip the extension, open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the folder containing `manifest.json`. The repository also includes the [unpacked extension](builds/chrome-extension).
2. Open the [Merewick worksheet](https://storage.googleapis.com/termleaf-515623-showcase/submission/v4/market-town.html) and pin the leaf. Open the side panel, sign in with the private judge credentials and paste the supplied judge setup URL in the profile. Returning judges can open **Set up online Gemini** in the panel. Highlight the ledger extract, click **Capture selection**, then **Save clipping**.
3. Ask “How many more stalls paid the toll in 1846?” and choose **Ask Gemini online**. To try an image, use **Crop a figure** and drag around the ledger before saving. Use **Ask on this device** for a local reply or guided study.
4. **Continue in study desk** opens the same clipping and conversation. **Take notebook to the app** exports a `.termleaf` file. Choose **Import a book** in the receiving library.

## Run it locally

The prebuilt web app is in `dist/`. Run `python3 tools/package-desktop.py` after the web build to refresh the portable desktop ZIP. Firebase Hosting serves the sign-in callback and the extension’s App Check helper. The study interface runs locally. On macOS, **Open Termleaf in Chrome.command** starts a loopback server. For development, use Node.js and run:

```sh
npm ci
npm run check
npm run build
npm test
npm start
```

The server prints its local URL. The browser tests use installed Google Chrome. With the server running, `node tools/capture-test.mjs` exercises the real extension side panel and notebook handoff.

- **Android.** Use the packaged APK above for judging. For a source build with native Firebase enabled, supply your configured Android client key via the `TERMLEAF_ANDROID_API_KEY` environment variable or the `termleafAndroidApiKey` Gradle user property. The judging key is restricted to the application ID and signing certificate of the distributed APK. A differently signed build needs its own matching Firebase app configuration and key. Without a native key, the desk and prepared activities still open.
- **iOS.** [Download the simulator build](https://github.com/niksm7/TermLeaf/raw/refs/heads/main/builds/Termleaf-iOS-Simulator.zip) for the interface and saved sessions. For physical-device development, open [the Xcode project](ios/Termleaf.xcodeproj), configure signing and App Check for your test device, and run from Xcode. The private installer targets the team’s registered phone.

Termleaf grants judging access with the server-issued Firebase Auth claim `termleafCloud`. Normal signup creates an ordinary account. Only the relay’s Secret Manager key permits the Firebase AI Logic service. The registered public client keys retain sign-in or attestation access according to their platform. Running a local copy uses the device’s own model when available.

Inspect the [judge access check and Firebase AI Logic cloud request](cloud/index.js), or the on-device calls for [web and Chrome](src/ai.ts), [iOS](ios/Termleaf/TermleafApp.swift), or [Android](android/app/src/main/java/study/termleaf/notebook/MainActivity.kt). The [device results](evidence/firebase-image-and-caption.json) document both the saved-caption and fresh-pixel tests.

[MIT license](LICENSE) · [Artwork credits](brand/assets.md) · [Third-party notices](THIRD_PARTY_NOTICES.txt)
