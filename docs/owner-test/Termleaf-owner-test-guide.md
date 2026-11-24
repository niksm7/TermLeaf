# Termleaf owner test guide

Run the main handoff on your Mac and physical iPhone, then test practice, recorded rehearsal, fresh AI, file imports and recovery. Each section names the controls, input and expected result.

[Open the interactive guide](http://localhost:4176/owner-test/) · [Open the Mac app](http://localhost:4176/)

## Setup checked on 24 November 2026

- **Mac app** — Running at localhost:4176. Chrome reported its model available and generated a cited 12 °C answer.
- **iPhone 17** — Termleaf 1.0 build 2 installed and launched. A temporary diagnostic using the same native Firebase SDK returned 53 cm from the Apple system model, with the phone connected. The ordinary app was restored.
- **Chrome extension** — Build 1.0.1 is on disk. The regular profile did not list Termleaf at inspection. Complete the Load unpacked step if it is still missing.
- **Cloud** — The tested local-then-cloud sequence now reaches the project quota limit. Successful cloud content remains blocked.

## Download test files on the Mac

[Download all test files](http://localhost:4176/owner-test/files/Termleaf-owner-files.zip?download=1)

| File | Test | Expected contents |
| --- | --- | --- |
| [field-lab.pdf](http://localhost:4176/owner-test/files/field-lab.pdf?download=1) | PDF page test | Choose page 2. It contains the 42 mm calibration line. |
| [water-level.png](http://localhost:4176/owner-test/files/water-level.png?download=1) | Image attachment | A chart with two readings, 48 cm and 53 cm. |
| [field-clip.mp4](http://localhost:4176/owner-test/files/field-clip.mp4?download=1) | Paused-video source | Six-second playable field chart for the Chrome time marker test. |
| [field-reading.wav](http://localhost:4176/owner-test/files/field-reading.wav?download=1) | Audio attachment | A five-second spoken reading of the two water levels. |
| [chrome-capture.termleaf](http://localhost:4176/owner-test/files/chrome-capture.termleaf?download=1) | Import fallback | A valid two-pin capture. Use if the live extension is pending. |
| [corrupt-checksum.termleaf](http://localhost:4176/owner-test/files/corrupt-checksum.termleaf?download=1) | Import rejection | An intentionally damaged test copy. |
| [future-version.termleaf](http://localhost:4176/owner-test/files/future-version.termleaf?download=1) | Version rejection | An intentionally unsupported notebook version. |

[Figure 2 handout](http://localhost:4176/material/cooling.html#figure-2) · [Point 3 marking note](http://localhost:4176/material/marking-note.html#evidence-limit)

## Start here · Mac and iPhone · Set up your test desk

Start with the Mac and iPhone setup below. Tests 1–5 take a new capture from Chrome to an offline iPhone. Continue through the remaining tests for full coverage. Allow about 45 minutes, plus any time needed for file transfers.

1. [Open Termleaf](http://localhost:4176/) on the Mac in regular Google Chrome. If the page does not open, open **Finder → Documents → TermLeaf** and double-click **Open Termleaf in Chrome.command**. Leave its Terminal window open. Look for **Your study desk**.
2. Keep the [owner guide](http://localhost:4176/owner-test/) in one Chrome tab and the app in another. The **Download test files** section has the exact input for each file picker. Click **Download all test files**, open **Finder → Downloads**, then double-click **Termleaf-owner-files.zip** to extract it. You can also download each file at the step that uses it.
3. On your iPhone, swipe down from the middle of the Home Screen, type **Termleaf** in Search, and tap its leaf icon. The installed app is **1.0 (2)**. The bottom buttons are **Desk**, **Read**, **Practice**, **Speak** and **Offline**. **Done** above the keyboard reveals buttons it may cover.
4. On the Mac, the equivalent left-side buttons are **Study desk**, **Notebook**, **Practice**, **Rehearse** and **Offline copy**. The Chrome capture panel has its own library. You will export a file to move work from the panel into the Mac app or iPhone.
5. Use a new test notebook name each run, for example **Owner cooling A**. Use this name wherever the guide says *your capture notebook*. Keep your regular notes in their own notebooks.

**Pass when** Both devices show Termleaf. You can locate the app, the guide and the downloaded files without signing in.

**If stuck** Links beginning with localhost open on this Mac. On iPhone use the installed app and transfer files as described in step 5.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 1 · Mac web · Find evidence, write and resume

Use the bundled Cooling curves sample. There is nothing to download for this check.

1. At **Your study desk**, click **Try a sample lesson**. If you see **Continue where I stopped**, click the **Cooling curves** notebook card instead. If it opens practice, click **Notebook** at left. Select the **Cooling curves** source tab.
2. Under the graph click **Figure 2 · temperature readings · v1**. Read the 20-minute row aloud: covered **58 °C**, open **46 °C**. Click **Close**.
3. Under **Explain it**, click the box labeled **How would you answer the question?** Type: “At 20 minutes the covered cup was 12 °C warmer.” Wait for **Saved on this device**. Refresh with **Command + R**, click **Continue where I stopped**, and find that same sentence.
4. Click **Compare sources** beneath the figure and choose **What the readings can tell us** as the other source. Check that the figure and marking note are both visible. Click **Close**. Click **Understand this source**. Read its **Prepared reading guide**, then **Close**.
5. Click **Review my explanation**. Verify the dialog quotes your own sentence separately from the source. To test an AI revision, click **Review on this device**. If a suggestion appears, choose **Save beside my explanation**. Confirm your original words remain in the editor.
6. Below the reader expand **My next session**. Type “Ask what else the lid changed” and choose a review date. Return to **Study desk** and resume the notebook. Reopen **My next session** to check the plan and date.

**Pass when** The citation contains the two readings, and the saved draft and plan survive reopening.

**If stuck** If a model suggestion fails validation, record its message. The prepared guide and your saved draft can still be tested.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 2 · Chrome toolbar · Make the extension available

Use the regular Chrome profile where you want to pin course pages. The unpacked build is already on the Mac.

1. Click Chrome’s puzzle-piece **Extensions** button at the right of the address bar. Look for **Termleaf · Source capture**. If listed, click its pin icon until it stays on the toolbar, then continue to the cooling handout in the last step on this page.
2. If missing, open **Extensions → Manage Extensions**. Turn on **Developer mode** at top right if needed. Click **Load unpacked** at the top left. A macOS folder chooser should appear.
3. Click inside the folder chooser. Press **Command + Shift + G**. Paste **/Users/nikhilmankani/Documents/TermLeaf/builds/chrome-extension**, then press **Return**. Click **Select** or **Open** to choose that folder.
4. Look for the **Termleaf · Source capture** card, its enabled switch and version **1.0.1**. If you had an older unpacked copy from the same folder, use its circular **Reload** button. Pin Termleaf from the puzzle-piece menu.
5. Open the [cooling handout](http://localhost:4176/material/cooling.html#figure-2) in Chrome. Click the Termleaf toolbar icon on this page. The right-hand panel should say **Pin a source** and show **Capture selection** and **Capture figure**.

**Pass when** The panel opens beside the actual course page in your everyday profile.

**If stuck** If the folder chooser disappears and you see a Find field in Chrome, press Escape, click Load unpacked again and click inside the chooser before using Command + Shift + G.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 3 · Chrome side panel · Clip a figure and a second source

You will create one notebook from two different browser tabs.

1. On the [two-cup handout](http://localhost:4176/material/cooling.html#figure-2), scroll until **Figure 2** is clearly inside the visible page. Click the Termleaf icon on this tab and **Capture figure**. Drag across the graph inside the preview. Check that the outlined rectangle contains the two curves.
2. Set **Notebook → New notebook**. For **New notebook title** enter **Owner cooling A** (or your new run name). For **My question** enter “How did the lid change cooling?” Set **Source title** to **My cooling figure**.
3. In **Quote or figure description**, type “At 20 minutes the covered cup was 58 °C and the open cup was 46 °C.” Set **Page, figure or time marker** to **Figure 2**. Click **Save pin**. Look for **Pin saved** and the source name at the bottom.
4. Open the [marking note at Point 3](http://localhost:4176/material/marking-note.html#evidence-limit) in a second tab. Drag to select the sentence beginning “Temperature readings alone cannot isolate evaporation”. Click the Termleaf toolbar icon **on this second tab** to give it access to this page. If the panel closes, click the icon again.
5. Click **Capture selection**. Check that the highlighted words appear in **Quote or figure description**. In **Notebook**, select your existing **Owner cooling A**. Set **Source title** to **My marking note** and the marker to **Point 3**. Click **Save pin**.
6. Check the panel lists **My cooling figure** and **My marking note**. Click **Export notebook**. Find **Termleaf-notebook.termleaf** in Chrome’s Downloads (Command + Shift + J) or Finder → Downloads. If Chrome added a number, take the newest copy.

**Pass when** One exported file contains the question and both pins from different tabs.

**If stuck** If the panel reports it cannot access the tab, click its toolbar icon on the new source tab. For a protected page, paste permitted text and enter a source marker manually.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 4 · Mac web · Import the capture and add your own words

Use the file you just exported. This proves your actual extension-to-app handoff.

1. [Open Termleaf](http://localhost:4176/). Click **Study desk → Open an offline copy**. In the file picker choose **Downloads → Termleaf-notebook.termleaf → Open**. The app should open “How did the lid change cooling?” If you skipped live capture, download [chrome-capture.termleaf](http://localhost:4176/owner-test/files/chrome-capture.termleaf?download=1) and select it instead. Record the live capture as **Blocked**.
2. Click **My cooling figure**, then its **Figure 2 · v1** citation. Inspect the actual crop and your description. Close it. Click **My marking note**, then its **Point 3 · v1** citation. Check that you can read the clipped sentence. Close it.
3. Select **My cooling figure**. In **Explain it** enter “MAC CHECK: the covered cup was 12 °C warmer at 20 minutes.” Wait for **Saved on this device**.
4. Click **Offline copy**. Check both sources are listed, note the displayed size and leave **Include images and audio** checked. Click **Verify and save copy**. In Downloads find **Owner cooling A.termleaf** (named from your notebook). This second file includes the Mac draft. Use it for the phone test.
5. For the downloaded copy, use **My cooling investigation** wherever the guide calls for **Owner cooling A**, and **My clipped cooling figure** for **My cooling figure**. Its markers are **Figure 2 · graph** and **Marking note · evidence limit**. After editing, send **My cooling investigation.termleaf** to your phone.

**Pass when** The crop, marking note and MAC CHECK sentence are together. You have a new export made after saving the sentence.

**If stuck** Chrome’s side-panel Export notebook and the web app’s Verify and save copy produce different filenames. Sending the first export will omit your later Mac sentence.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 5 · Mac → physical iPhone · Transfer the notebook and cut the network

Complete the transfer while connected, then test from local phone storage.

1. In Finder → **Downloads**, right-click **Owner cooling A.termleaf** → **Share → AirDrop** → choose your iPhone. Accept on the phone if asked. Choose **Save to Files → On My iPhone → Save** when offered. If AirDrop sends it straight to Files, use **Recents** to locate it.
2. An alternative is **Finder → iCloud Drive**. Copy the .termleaf file there. On iPhone open **Files → Browse → iCloud Drive**, find it, touch and hold → **Copy**, then **Browse → On My iPhone**, touch and hold a blank area and **Paste**. Finish the copy before disconnecting.
3. Open **Termleaf** on iPhone. Tap **Desk → Open an offline copy** (or **Offline → Open a copy**). In the Files picker tap **Browse → On My iPhone**, select your exact file and tap **Open** if prompted. Open the figure and Point 3. Check the **MAC CHECK** sentence.
4. Note your current network settings. In iPhone **Settings**, turn **Airplane Mode** on and open **Wi-Fi** to switch Wi-Fi off if it stayed on. In Safari try a previously unopened public page, for example [IANA example domains](https://www.iana.org/help/example-domains) with a fresh private tab. Check Safari reports no connection. Return to Termleaf.
5. Tap **Read**, select the figure, and append **PHONE OFFLINE** to your draft. Tap **Done** and wait for **Saved on this device**. Tap **Practice → Start practice**, answer in your own words and follow **Save and continue** until **Finish practice**. Open a citation in review.
6. While still disconnected, swipe up from the bottom and pause to open the app switcher. Swipe Termleaf’s card up. Reopen Termleaf → **Continue where I stopped**. Check the practice review; tap **Read** and verify **PHONE OFFLINE**. Leave radios off for the audio and AI checks if convenient.

**Pass when** The transferred image and text are readable, and both an offline edit and an attempt survive a full app restart.

**If stuck** If the file has a cloud/download icon in Files, reconnect, copy it to On My iPhone and verify the copy before repeating the cut.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 6 · iPhone practice · Check mixed tests, retries and flashcards

Use the bundled Cooling curves notebook here. Its numeric keys are deterministic.

1. Tap **Desk → Cooling curves** (the bundled two-source sample). Tap **Practice**. If an old review is open, tap **New set**. If an item is open, tap **Choose another set**. You should see **Choose your material**.
2. Leave both sources selected. Choose **Format → Mixed test**, **Question limit → 3**, then **Start practice**. With the original handout, the 10-minute difference is **8**; type only the number. Tap **Done**, then **Save and continue**.
3. For the claim question select **The lid was associated with slower cooling.** Continue. For the 20-minute difference enter **12**, then **Finish practice**. On the original, unchanged sample expect **3 of 3 checked answers correct**. Open each source citation and return using **Close**.
4. Tap **Dispute answer** under one checked item. Check the **Flagged** label and the score denominator. Tap **Remove flag** to restore it. Tap **Retry a concept** and check that the question order or wording changes. Finish or skip through the retry. **Earlier attempts** should still contain the original test.
5. Tap **New set**. Select just one source, **Flashcards** and **Question limit → 1**. Tap **Start practice → Reveal answer → I recalled it**. Repeat with **Study again**. The review should show a self-rating.
6. To check mixing across notebooks, start a new set and tap **Include sources from another notebook**. Select one of your capture sources, then **Add selected sources**. Inspect the source checkboxes and coverage line. Choose a short limit and check the topics actually sampled after finishing.

**Pass when** Checked numeric/choice marks, disputed items and flashcard self-ratings are distinguishable. An earlier attempt can be reopened.

**If stuck** A captured image is studied from its description. It can produce different prepared questions from the structured sample graph. Use the original sample for the 8 and 12 keys.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 7 · iPhone microphone · Rehearse twice and check the feedback

Use the bundled cooling lesson first. The two takes should remain tied to the same source.

1. Tap **Desk → Cooling curves → Read**. Select the **Cooling curves** figure source. Tap **Say it aloud**. Under **Record or type a take**, tap **Record**. Allow the microphone when iOS asks. Say “The lid stopped evaporation.” Tap **Stop recording** after a few seconds.
2. Use the audio player to listen. Under **Review my words**, type the same sentence. If **Transcribe on this device** appears, you may use it, allow Speech Recognition if prompted, then correct the words. If speech recognition is unavailable, type them. Recording and transcription are separate checks.
3. Tap **Done → Confirm words and get feedback**. Under **Your takes**, find **Take 1**, your words, the audio player, a **Prepared rubric · self-check**, and the source button. Open that citation and confirm it is the cooling figure; tap **Close**.
4. Tap **Try again** on the take. Replace the transcript with “At 20 minutes the covered cup was 58 °C and the open cup was 46 °C. Temperature alone cannot isolate evaporation.” To keep audio for take two, tap **Record**, speak it, then **Stop recording**. Confirm the edited words and get feedback.
5. Check that **Take 2** and **Take 1** are both present, their transcripts differ and the second self-check recognizes both readings. Play both recordings if you recorded both. Try **Review with AI → Review on this device** on one take and inspect its suggested change and citation. **Challenge** marks feedback for review.
6. For a humanities check, tap **Desk → Merewick market → Read → Say it aloud**. Type “The bridge caused growth.” Try again with “The ledger rose from 18 to 27 stalls; the dates alone do not prove the bridge caused that change.” Check that both takes remain in this notebook.

**Pass when** You can identify one improved claim, listen to the saved audio and return to the evidence.

**If stuck** If you decline microphone access, complete the typed loop. To retest recording later use iPhone Settings → Privacy & Security → Microphone → Termleaf. A previously denied permission can also appear under Settings → Apps → Termleaf.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 8 · iPhone offline AI · Change the evidence and ask a fresh question

This checks model inference separately from a prepared exercise. Run this on the physical phone with its radios off.

1. Tap **Desk → Cooling curves → Offline**. Under **Available on this device** look for **Device model · available**. Local speech has a separate status under **Speak**. If the model is unavailable, write down the exact message and record this check as blocked.
2. Tap **Read → Cooling curves → New version**. In **Passage or image description**, find the row **20 | 58 | 46**. Change only the last value to **48**. Tap **Done → Save version**. The new citation should end with **v2** on the first run.
3. Tap **Ask about this source → Generate on this device**. Read the proposed question and exact quote. Look for **On this device**, the revised row **20 | 58 | 48**, and an answer guide of **10 °C**. Tap **Accept and practice**. Enter **10**, then **Done → Finish practice**. Open its citation and check the revised version.
4. Tap **Read → Version history**. Find the original figure and the revised figure. Use **Read this version** to inspect each. Earlier practice on v1 should still reference **46 °C**. Select the current version again when finished.
5. To try a local set, tap **Practice → New set**. Choose the sources and a question limit. Tap **Fresh questions on this device → Generate on this device**. Check each accepted item’s cited source. Record any part of the requested set the app could not validate.
6. Restore Wi-Fi and Airplane Mode to their original settings when finished. The app should keep your draft and existing attempts.

**Pass when** A new question uses the revised evidence while offline. Save its exact wording, route and citation. A Prepared earlier label only proves prepared practice.

**If stuck** If validation rejects a generated candidate, record the message and try once more. On a repeat run, choose a genuinely new reading and compute the new difference yourself.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 9 · Mac file picker · Import a PDF, an image and an audio clip

Use this packet to test file handling without finding a document or sharing personal coursework.

1. Download [field-lab.pdf](http://localhost:4176/owner-test/files/field-lab.pdf?download=1), [water-level.png](http://localhost:4176/owner-test/files/water-level.png?download=1) and [field-reading.wav](http://localhost:4176/owner-test/files/field-reading.wav?download=1) from the Mac. They are also in the all-files ZIP. For each upload, the file picker opens on your Mac: click **Downloads**, then select the individual file (inside the extracted folder if you used the ZIP).
2. Mac **Study desk → Use my material**. Enter **Notebook title: Owner field lab**, **My question: How long was the calibration line?**, and **Source title: Calibration log**. Next to **Attach an image, audio clip or PDF page** choose **field-lab.pdf**. Set **PDF page to keep** to **2**. Leave **Passage or image description** empty so the app extracts the text. Click **Save source**.
3. Verify the saved page shows **Calibration log** and **The calibration line is 42 mm long.** Click its page-2 citation and **Open saved PDF page** on the Mac. The saved PDF should contain one page. The equipment inventory from page 1 should be absent.
4. Click **Add source**. Set **Source title** to **Water-level chart**, enter “First visit 48 cm; second visit 53 cm” in **Passage or image description**, then choose **water-level.png** in the attachment field. Enter **Field chart** as the marker. **Save source**; check that the chart and both labels display.
5. Click **Add source** again. Title it **Field reading**. Type “The first reading was 48 cm. The second reading was 53 cm.” as its passage. Choose **field-reading.wav**, marker **Spoken field note**, and **Save source**. Select this source and press the audio player’s play button. You should hear both numbers.
6. Click **Offline copy → Verify and save copy** with media checked. Export again with **Include images and audio** unchecked. Give the downloads different names in Finder. Note the sizes; the text-only copy should be smaller. To inspect both independently, open each in a different fresh Chrome profile or device library.

**Pass when** The correct PDF page, image, audio and descriptions are retained together. The media-inclusive export is larger.

**If stuck** The attachment limit is 8 MB per file. For a scan without extractable text, enter your own description before saving. Typing it is also what makes a chart usable in prepared practice.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 10 · iPhone → Mac · Bring offline work back and test recovery

Use the capture notebook with the PHONE OFFLINE sentence. Reconnect before transferring files.

1. On iPhone **Desk**, open your capture notebook, then tap **Offline → Verify and save copy** with media checked. In the Files dialog choose **On My iPhone → Save**. The iPhone build suggests **Termleaf notebook.termleaf**. In Files, rename this copy **Owner-return.termleaf** so you can distinguish it from the Mac export.
2. In iPhone **Files**, touch and hold **Owner-return.termleaf → Share → AirDrop → your Mac**. In Chrome on the Mac click **Study desk → Open an offline copy → Downloads → Owner-return.termleaf**. If you used iCloud Drive, select the returned file there.
3. Open **My cooling figure** and the practice review. Confirm **MAC CHECK** and **PHONE OFFLINE** and the saved attempt. Import the exact same returned file once more. Expect **This version is already in your library**, with no extra notebook.
4. Optional conflict test: export a new shared base from the Mac and import it on the iPhone. On that same base, independently change the Mac draft to include **MAC BRANCH** and the iPhone draft to include **PHONE BRANCH**. Export the phone copy and import it on the Mac. Choose **Keep both versions** when offered. Look in **Study desk** for both drafts.
5. For a failed import, download [corrupt-checksum.termleaf](http://localhost:4176/owner-test/files/corrupt-checksum.termleaf?download=1) and [future-version.termleaf](http://localhost:4176/owner-test/files/future-version.termleaf?download=1). On Mac **Offline copy → Open a copy**, choose each file separately. Expect a checksum error for the first and a version warning for the second. Read the error and return to the open notebook. Your prior draft should still be there.
6. Under **Offline copy → Shared device → Change reading size**, choose a larger size. Open a source and a practice item and check the controls remain reachable. Restore your preferred size. Leave **Clear saved notebooks** alone on a device containing work you want to keep.

**Pass when** Newer work returns intact. Identical imports do not multiply notebooks. Invalid imports preserve the current notebook.

**If stuck** If you see Two versions of this notebook during the normal return, both devices changed since the common export. Read both drafts and choose Keep both versions.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 11 · Connected routes and results · Check consent and record what happened

Use the original sample for cloud checks. Each send button names the material that will leave the device.

1. On the Mac, choose **Study desk → Cooling curves → Notebook → Ask about this source**. Read the displayed passage and byte count. First choose **Generate on this device**. Check **On this device** and close the preview.
2. Open **Ask about this source** again, check the displayed text and click **Send shown passage to cloud**. A successful cloud question should show **Cloud with permission**, a verifiable quote and **Accept and practice**. On this project the latest retest reached the provider quota limit. Record that as **blocked** for cloud generation, then check your draft is intact.
3. For image consent, open **Owner field lab → Water-level chart → Ask about this source**. Inspect the optional saved-image checkbox and its size. Leave the dialog with **Close** to test cancellation, or select it and use **Send selected material to cloud** to exercise the image request when credits are available.
4. For a recording, open **Rehearse / Speak**, record and stop a disposable take. Choose **Transcribe with cloud permission**. Check the audio preview and transfer size before sending. If a transcript returns, correct it and choose **Use these words**. Also try **Review with AI** on a saved take; inspect the words and source before choosing its cloud action.
5. Record a result for each section in the browser guide. Use **Pass**, **Fail** or **Blocked**. For a problem, write the platform, notebook, exact button, expected result, actual message and whether the network was off. Save a screenshot of that screen. Use the guide’s **Download my results** button to keep a copy.

**Pass when** Local generation, cloud generation, prepared practice and speech recognition have separate outcomes. A quota error leaves the local work usable.

**If stuck** If you see a 401 after an older cached build, reload the app, close and reopen the tab, then retry with the public sample. No billing change is required to finish the offline tests.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 12 · Chrome side panel · Pin a paused video

Try another kind of classroom source. Use a new notebook so your two-pin handoff stays easy to recognise.

1. On the Mac, [open the field recording](http://localhost:4176/owner-test/paused-video.html). Play the six-second video. Pause it around 3 seconds and note the time visible on its controls.
2. Select the sentence **The second reading was 53 centimetres.** below the video. Open the Termleaf toolbar button on this tab and click **Capture selection**. Check the quote and the **Page, figure or time marker** field. For a pause between 3 and 4 seconds the marker should read **Paused video · 3 s**.
3. Choose **Notebook → New notebook**. Enter **Owner video** as its title and **What was the second reading?** as **My question**. Set **Source title** to **Field recording** and click **Save pin**.
4. Click **Export notebook**. On the Mac, open **Study desk → Open an offline copy** and pick the newest exported file from **Downloads**. Select **Field recording** and open its citation. Compare the saved quote and timestamp with the paused recording.

**Pass when** The selected words and the time you paused at travel with the notebook.

**If stuck** Keep the video paused when you click Capture selection. The pin preserves the citation and selected text. Open the linked source to play the original video.

Result (Pass / Fail / Blocked) __________  Notes _____________________
