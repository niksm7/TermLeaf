# Termleaf

Termleaf is a study desk where students can read a book, debate a topic, rehearse aloud, prepare for an exam, and turn a drawing into a story.

## Open the app

On this Mac, double-click **Open Termleaf in Chrome.command**. On Android, install **builds/Termleaf-Android.apk**. For the registered development iPhone, use **Install Termleaf on iPhone.command**. The iOS simulator package is in **builds/Termleaf-iOS-Simulator.zip**.

Choose **Continue with Google**, use email and password, or open the shared device profile for offline use. Enter your name and age in years, then choose how you like things explained. Google sign-in opens the system account chooser on mobile and a dedicated sign-in tab in the extension. First-time sign-in needs internet. Returning learners can reopen an existing session offline. The avatar opens these settings later. The profile and books are stored separately for each account on each installation. Earlier notebooks on this device can be brought in through the profile.

| Activity | What to try |
| --- | --- |
| Engage with your book | Choose a sample, import a complete PDF or a portable notebook, or build a notebook from photos and pasted text. Turn pages, zoom, enhance contrast, and ask about a selected region. |
| Debate a topic | Choose books or enter a motion. Online research saves Wikipedia excerpts with source links. A prepared brief and the conversation stay available for later rounds. |
| Rehearse for a verbal exam | Choose one or more books or enter a topic. Hear a question, record or type an answer, then respond to the follow-up. Recorded answers can be played back and their transcripts edited. |
| Prepare for an exam | Choose multiple choice, written answers, a mixed test, or flashcards. Compare written responses to the reference and review the completed set. |
| Chill zone | Draw with a finger, pen or mouse, describe a character, and take turns telling a story. The sketch and conversation reopen together. |

The book picker accepts extra text and images. For practice across longer books, expand **Choose specific pages** and enter page numbers or ranges. The reader trims blank page borders and enhances contrast. **Original page** restores the full layout. Termleaf uses PDFKit on iPhone and PDF.js on the web and Android.

On the maintainer’s Mac, the iPhone and Chrome test guide is in `docs/quick-test.md`.

## Getting around on mobile

Desk opens your most recent reading session at its saved page. Library holds your books and lets you import a PDF or build a notebook. Sessions lists saved conversations, tests and reading sessions. The installed iOS and Android apps use system tab controls for these destinations. In the reader, swipe across a page to turn it or use the page controls. **Ask about this page** opens the discussion in a sheet on a phone.

## Study from Chrome

Extract **builds/Termleaf-Chrome-Extension.zip**, open **chrome://extensions**, enable **Developer mode**, and choose **Load unpacked**. The pre-extracted folder is **builds/chrome-extension**. **Study desk** inside the extension opens all five activities.

Highlight a passage and choose **Study this passage in Termleaf** from Chrome’s context menu, or click the toolbar leaf to crop a figure. Save it to a notebook. **Ask beside this page** keeps the article visible while you discuss it. **Continue in study desk** opens the same page and conversation. **Take notebook to the app** exports the clipping notebook as a .termleaf file. In the receiving app choose **Import a book**.

## Offline and AI

The mobile and extension builds contain their app files. The web app caches its files after the first successful online load. PDFs, clippings, drawings, practice and conversation history are saved locally. The app checks device capabilities when choosing an AI route. Chrome with a ready image model can interpret selected regions and drawings offline through Firebase AI Logic. On iPhone, the reader or Chill zone can send one image to Gemini with permission and save its caption. Reopen that session offline and ask the Apple text model about the saved details. The avatar’s **Offline AI setup** shows text, image and speech readiness and download guidance.

Online AI uses the registered Termleaf Firebase project, App Check, and Gemini. The Chrome extension uses its installed device model or guided activities. The web and mobile apps offer the App Check cloud route. When a model is unavailable, responses are labeled and the learner can use saved sources, captions, self-checks and story prompts. Microphone transcription depends on installed speech support or the permitted cloud route. Email registration and fresh web research require a connection.

## Development

Run `npm ci`, `npm run check`, and `npm run build` to regenerate the web, extension and native resources. Run `npm test` to exercise all five activities in an isolated Chrome profile with a loopback server. With the app server running, `node tools/capture-test.mjs` exercises the actual Chrome side panel and portable notebook handoff. Xcode includes a simulator test for onboarding and reopening a saved page. The existing 1.x recordings and walkthroughs document the earlier interface.

[License](LICENSE) · [Artwork](brand/assets.md) · [Dependency notices](THIRD_PARTY_NOTICES.txt)
