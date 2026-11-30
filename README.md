# Termleaf

**Your textbook answers back. Offline.** Clip a diagram before the train leaves, then ask a question you think of halfway home. Termleaf uses Firebase AI Logic to help students reason about their own pages, debate a topic, rehearse an answer and check the evidence.

[Download the desktop study desk](https://github.com/niksm7/TermLeaf/raw/refs/heads/main/builds/Termleaf-Desktop.zip) · [Download the Chrome extension](https://github.com/niksm7/TermLeaf/raw/refs/heads/main/builds/Termleaf-Chrome-Extension.zip) · [Download the Android APK](https://github.com/niksm7/TermLeaf/raw/refs/heads/main/builds/Termleaf-Android.apk) · [Get the demo graph](https://storage.googleapis.com/termleaf-515623-showcase/submission/v2/cooling-at-20-minutes.pdf)

<img src="https://storage.googleapis.com/termleaf-515623-showcase/submission/v2/01-termleaf-cover.jpg" alt="Termleaf’s study desk with the sample heat experiment and four more study activities" width="720">

## Try Termleaf

**Desktop Chrome** gives you the clearest test of both cloud and on-device AI. Extract the desktop ZIP above. From the extracted folder, run `python3 tools/serve-local.py` on macOS or Linux, or `py -3 tools/serve-local.py` on Windows. Keep the terminal open and visit `http://localhost:4176/open-study-desk.html` in Chrome. Python 3 is required for this packaged launcher. The address is local to your machine. The download includes the complete app.

**Chrome extension** installs independently. Unzip its own download and follow [Capture a figure from Chrome](#capture-a-figure-from-chrome). The side panel can study locally or guide an activity. For a cloud Gemini caption, use the desktop study desk or a mobile installation that passes App Check.

**Android** installs from the APK. Prepared practice works on the emulator. The sideloaded emulator accepted the judge login but Play Integrity rejected its cloud caption. Use the desktop ZIP to reproduce the cloud test. Android local generation needs supported hardware with its model ready. For the iPhone route, see the native development instructions below.

## Try the experiment

1. Open the local desk in Chrome while connected. Judges can use the email account supplied privately. Choose **Continue with email**, then **Already have an account? Sign in** if the form offers account creation. Enter a name, age and explanation style. Turn on **Use online AI when needed** to test cloud captions. Google sign-in and a device profile are also available. The short tour can be skipped or replayed from your avatar.
2. Open **The heat experiment** to explore immediately, or import the one-page graph linked above. Both cups started at 80°C. After twenty minutes the covered cup measured 58°C and the open cup 46°C.
3. Open your avatar and choose **Offline AI setup**. On an image-ready desktop Chrome installation, disconnect, select the bars in the imported PDF and ask *“Which cup stayed warmer, and by how much?”* Compare the response with the 12°C difference. On a device without a ready model, try **Exam practice** with the sample book and check your answer against the source.
4. Try a harder question in **Oral rehearsal**. *“Does the graph prove the lid reduced evaporation? What else would you measure?”* Record or type a response, then answer the follow-up.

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
| **Cloud** | On web and mobile, the student can allow Gemini to use selected material through Firebase AI Logic and App Check. The Chrome extension uses a local model or guided study. |
| **Any device without a ready model** | Books, saved sources, conversations and source-based exercises remain available. The app labels prepared practice. Load the web app once online so the browser can cache it. Installed apps bundle their files. |

The iPhone and desktop Chrome paths are demonstrated on hardware. The Android emulator demonstration covers offline prepared practice. Open **Offline AI setup** before going offline to check text, image and speech readiness. Chrome can offer a model download. Apple manages its model through **Settings → Apple Intelligence & Siri**.

<img src="https://storage.googleapis.com/termleaf-515623-showcase/submission/v2/07-hybrid-architecture.jpg" alt="Two routes for a selected figure: Gemini cloud captions for iPhone and fresh-pixel inference on desktop Chrome" width="720">

## Capture a figure from Chrome

1. Unzip the extension, open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select the folder containing `manifest.json`. The repository also includes the [unpacked extension](builds/chrome-extension).
2. With the local desk running, open `http://localhost:4176/material/cooling.html` in Chrome. You can also clip a normal article tab. Click the toolbar leaf to crop a graph. Highlight text and choose **Study this passage in Termleaf** to collect a passage. **Ask beside this page** keeps the source visible.
3. **Continue in study desk** opens the same clipping and conversation. **Take notebook to the app** exports a `.termleaf` file. Choose **Import a book** in the receiving library.

## Run it locally

The prebuilt web app is in `dist/`. Run `python3 tools/package-desktop.py` after the web build to refresh the portable desktop ZIP. Firebase Hosting publishes only the extension sign-in callback and its supporting files. On macOS, **Open Termleaf in Chrome.command** starts a loopback server. For development, use Node.js and run:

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

Inspect the Firebase AI Logic calls for [web and Chrome](src/ai.ts), [iOS](ios/Termleaf/TermleafApp.swift), or [Android](android/app/src/main/java/study/termleaf/notebook/MainActivity.kt). The [device results](evidence/firebase-image-and-caption.json) document both the saved-caption and fresh-pixel tests.

[MIT license](LICENSE) · [Artwork credits](brand/assets.md) · [Third-party notices](THIRD_PARTY_NOTICES.txt)
