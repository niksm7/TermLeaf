# Termleaf owner test guide

Test Termleaf on your Mac and iPhone. Follow the numbered sections in order for the Chrome capture and offline handoff. The activity sections give you exact inputs and expected results for all eight activities.

[Open the interactive guide](http://localhost:4176/owner-test/) · [Open the Mac app](http://localhost:4176/)

## Setup checked on 24 November 2026

- **Mac app** — Open the 1.2 app at localhost:4176.
- **iPhone 17** — Termleaf 1.2 (6) was installed and launched on your physical iPhone 17.
- **Chrome extension** — Termleaf is pinned in your regular Chrome profile. Click the leaf on each new handout tab. The 1.2.3 update is in the unpacked folder.
- **Study feedback** — Reading, rehearsal and activities include cited model feedback. On-device activity review passed on this Mac. Vertex AI returned a cited cloud review in Chrome.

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

Start on the Mac. Tests 1–5 take a new Chrome capture to the iPhone. The later tests cover the study notebook and all eight activities. You can stop and return to this checklist.

1. [Open Termleaf](http://localhost:4176/) on the Mac in regular Google Chrome. If the page does not open, open **Finder → Documents → TermLeaf** and double-click **Open Termleaf in Chrome.command**. Leave its Terminal window open. Look for **Your study desk**.
2. Keep the [owner guide](http://localhost:4176/owner-test/) in one Chrome tab and the app in another. The **Download test files** section has the exact input for each file picker. Click **Download all test files**, open **Finder → Downloads**, then double-click **Termleaf-owner-files.zip** to extract it. You can also download each file at the step that uses it.
3. Open **Termleaf** on your iPhone. The green notebook cover has an **Explore activities** button. At the bottom find **Desk**, **Read**, **Practice**, **Speak** and **Offline**. If you need to reinstall, connect and unlock the phone, then open **Finder → Documents → TermLeaf → Install Termleaf on iPhone.command** on the Mac. Wait for **Installed Termleaf 1.2 (6)**.
4. On the Mac, the tabs across the top of the window are **Study desk**, **Notebook**, **Practice**, **Rehearse** and **Offline copy**. The Chrome capture panel has its own library. You will export a file to move work from the panel into the Mac app or iPhone.
5. Use a new test notebook name each run, for example **Owner cooling A**. Use this name wherever the guide says *your capture notebook*. Keep your regular notes in their own notebooks.

**Pass when** Both devices show Termleaf. You can locate the app, the guide and the downloaded files without signing in.

**If stuck** Links beginning with localhost open on this Mac. On iPhone use the installed app and transfer files as described in step 5.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 1 · Mac web · Find evidence, write and resume

Use the bundled Cooling curves sample. There is nothing to download for this check.

1. At **Your study desk**, click the illustration of two cups on the green notebook cover. Check the figure citation and click **Close**, then click **Try a sample lesson**. If you see **Continue where I stopped**, click the **Cooling curves** notebook card instead. If it opens practice, click **Notebook** at the top. Select the **Cooling curves** source tab.
2. Under the graph click **Figure 2 · temperature readings · v1**. Read the 20-minute row aloud: covered **58 °C**, open **46 °C**. Click **Close**.
3. Under **Explain it**, click the box labeled **How would you answer the question?** Type: “At 20 minutes the covered cup was 12 °C warmer.” Wait for **Saved on this device**. Refresh with **Command + R**, click **Continue where I stopped**, and find that same sentence.
4. Click **Compare sources** beneath the figure and choose **What the readings can tell us** as the other source. Check that the figure and marking note are both visible. Click **Close**. Click **Understand this source**. Read its **Prepared reading guide**, then **Close**.
5. Click **Review my explanation**. Check that you can read your saved sentence and the cited writing guide. Close the panel and check the original sentence in **Explain it**.
6. Below the reader expand **My next session**. Type “Ask what else the lid changed” and choose a review date. Return to **Study desk** and resume the notebook. Reopen **My next session** to check the plan and date.

**Pass when** The citation contains the two readings, and the saved draft and plan survive reopening.

**If stuck** If the citation is hidden, scroll down inside the reader. On a return visit choose Cooling curves from the desk.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 2 · Chrome toolbar · Make the extension available

Use the regular Chrome profile where you want to pin course pages. The unpacked build is already on the Mac.

1. Click Chrome’s puzzle-piece **Extensions** button at the right of the address bar. Look for **Termleaf · Source capture**. If listed, click its pin icon until it stays on the toolbar, then continue to the cooling handout in the last step on this page.
2. If missing, open **Extensions → Manage Extensions**. Turn on **Developer mode** at top right if needed. Click **Load unpacked** at the top left. A macOS folder chooser should appear.
3. Click inside the folder chooser. Press **Command + Shift + G**. Paste **/Users/nikhilmankani/Documents/TermLeaf/builds/chrome-extension**, then press **Return**. Click **Select** or **Open** to choose that folder.
4. Look for the **Termleaf · Source capture** card, its enabled switch and version **1.2.3**. If you had an older unpacked copy from the same folder, use its circular **Reload** button. Pin Termleaf from the puzzle-piece menu.
5. Open the [cooling handout](http://localhost:4176/material/cooling.html#figure-2) in Chrome. Click the Termleaf toolbar icon on this page. The right-hand panel should say **Pin a source** and show **Capture selection** and **Capture figure**.

**Pass when** The panel opens beside the actual course page in your everyday profile.

**If stuck** If the panel asks for access, stay on the handout and click the Termleaf leaf beside the address bar. In 1.2.3 this finishes the pending capture. In 1.2.2, click the capture button again. For a downloaded HTML file, also check **Extensions → Manage extensions → Termleaf → Details → Allow access to file URLs**.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 3 · Chrome side panel · Clip a figure and a second source

You will create one notebook from two different browser tabs.

1. On the [two-cup handout](http://localhost:4176/material/cooling.html#figure-2), scroll until **Figure 2** is clearly inside the visible page. Click the Termleaf icon on this tab and **Capture figure**. Drag across the graph inside the preview. Check that the outlined rectangle contains the two curves.
2. Set **Notebook → New notebook**. For **New notebook title** enter **Owner cooling A** (or your new run name). For **My question** enter “How did the lid change cooling?” Set **Source title** to **My cooling figure**.
3. In **Quote or figure description**, type “At 20 minutes the covered cup was 58 °C and the open cup was 46 °C.” Set **Page, figure or time marker** to **Figure 2**. Click **Save pin**. Look for **Pin saved** and the source name at the bottom.
4. Open the [marking note at Point 3](http://localhost:4176/material/marking-note.html#evidence-limit) in a second tab. Drag to select the sentence beginning “Temperature readings alone cannot isolate evaporation”. Click the Termleaf toolbar icon **on this second tab** to give it access to this page. If the panel closes, click the icon again.
5. Click **Capture selection**. Check that the highlighted words appear in **Quote or figure description**. In **Notebook**, select your existing **Owner cooling A**. Set **Source title** to **My marking note** and the marker to **Point 3**. Click **Save pin**.
6. Check the panel lists **My cooling figure** and **My marking note**. Click **Export notebook**. Find **Termleaf-notebook.termleaf** in Chrome’s Downloads (Command + Shift + J) or Finder → Downloads. If Chrome added a number, take the newest copy.
7. After saving the pin, choose **Use pin in an activity** in the side panel. Expect the activity picker to show your pinned source. Return to the capture panel to continue the export test.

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
5. Check that **Take 2** and **Take 1** are both present, their words differ and the second self-check recognizes the readings. Play each recording and reopen the citation.
6. For a humanities check, tap **Desk → Merewick market → Read → Say it aloud**. Type “The bridge caused growth.” Try again with “The ledger rose from 18 to 27 stalls; the dates alone do not prove the bridge caused that change.” Check that both takes remain in this notebook.

**Pass when** You can identify one improved claim, listen to the saved audio and return to the evidence.

**If stuck** If you decline microphone access, complete the typed loop. To retest recording later use iPhone Settings → Privacy & Security → Microphone → Termleaf. A previously denied permission can also appear under Settings → Apps → Termleaf.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 8 · Mac or iPhone · Investigate with your own source

Start with a new notebook so you test your own source rather than a prepared example.

1. From **Desk → Use my material**, set notebook title to **My bridge**, question to **What did folding change?**, source title to **My measurements**, and passage to **The flat bridge held 4 coins. Folded, it held 11.** Choose **Save source**.
2. In the reader choose **Start a source activity → Investigation**. Open the source citation and check the passage. Close it. For your prediction, type **The fold will carry more**. Choose **Save and continue**.
3. Enter **Coins**, **4**, **11**. For a photo attachment on the Mac you can use [water-level.png](http://localhost:4176/owner-test/files/water-level.png?download=1) as a file-picker test. Choose **Save and continue**.
4. Write **Seven more coins at the same gap**, then **Finish activity**. Find **+7** and open your source. Under **Leave myself a note for next time** write **Try a smaller gap**.
5. Choose **Desk** and look for that note. Tap **Continue where I stopped → Practise from this**. Answer **Seven more coins** and finish. Open the review source.

**Pass when** Your own readings, conclusion and source survive reopening and can be used in a practice session.

**If stuck** On the Mac use Study desk. On the phone use Desk. Reopen the saved activity under Explore activities → Your activities.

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

## 11 · Mac or iPhone · Play a cue and perform twice

Use an original two-person scene. Keep all three recordings local until you choose to export.

1. Open **Desk → Explore activities → Drama rehearsal**. Type **Is anybody sitting here?** Under **Record the cue** choose **Record voice**, allow the microphone, say the cue and tap **Stop recording**. Play it, then **Save and continue**.
2. Play the scene-partner cue. Type **Welcome the visitor**. Under **First performance**, choose **Record voice**. Say **I saved you a seat**. Stop and listen, then **Save and continue**.
3. Play your first take. Type **I paused before seat**. Record the same line with that pause. On Mac Chrome **Record video** lets you try the camera. To exercise the file picker instead, use [field-clip.mp4](http://localhost:4176/owner-test/files/field-clip.mp4?download=1) under **Film or attach a take**.
4. Tap **Finish activity**. Play the cue and both takes. Choose **Offline → Verify and save copy** with media included. Transfer the copy to the other device and open it from **Desk → Open an offline copy**.
5. With the imported activity open, check that all three clips play. For a text-only check, export with the media option off and import in a separate test library.

**Pass when** Both performances and the cue are individually playable in the full copy. The text-only export retains the written choices.

**If stuck** Microphone access is optional. You can type stage directions to test the activity; mark recording as blocked if you could not hear your voice.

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

## 13 · Mac or iPhone · Argue a position and revise a sketch

These activities use different tools. Start each from Desk → Explore activities.

1. Choose **Debate**. Enter **Extend university library hours** and **Save and continue**. Choose **Draw an objection**. Read it or replace it with **Who will staff the evening shift?** Select **Save and continue**.
2. Enter **Compare evening demand with staffing costs** and **Finish activity**. Read your opening, objection and revised argument. Tap **All activities → Drawing**.
3. Draw a narrow street with your finger or mouse. Type **I want the street to feel quiet**. Choose **Save and continue**. If drawing is difficult, a written description or uploaded picture works.
4. Look at the first sketch. Draw wider spacing between the buildings. Type **I increased the space**. Choose **Save and continue**. Explain your preference and tap **Finish activity**.
5. Under **Leave myself a note for next time**, enter **Try another viewpoint**. Open **Desk**, resume and choose **Try it again**. Check the new attempt starts empty. In **All activities → Your activities**, open the earlier finished drawing.

**Pass when** The debate preserves the objection and reply. The drawing keeps both sketches and the earlier finished attempt.

**If stuck** On the Mac use Study desk. On the phone use Desk. Reopen the saved activity under Explore activities → Your activities.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 14 · Mac or iPhone · Redesign an object and tally trials

From Desk → Explore activities, expand Explore four more activities for each test.

1. Choose **Build and redesign**. Type **Hold a name card upright** as the constraint. Choose **Save and continue**. Record **It tipped after one tap**, then continue. Type **Wider folds survived a tap** and finish.
2. For optional before-and-after picture tests, use **Add a picture** at each prototype step. Use your own pictures or [water-level.png](http://localhost:4176/owner-test/files/water-level.png?download=1) to exercise the picker. Inspect both stage notes at the end.
3. Choose **All activities → Explore four more activities → Maths experiment**. Name the outcomes **Heads** and **Tails**, predict **About half heads**, then continue.
4. Tap **Heads**, **Tails**, **Tails**, **Undo last trial**, then **Heads**. Expect three trials. Continue, enter **Two out of three were heads** and finish.

**Pass when** The redesign records a retest. The maths result shows two heads out of three, rounded to 67%.

**If stuck** On the Mac use Study desk. On the phone use Desk. Reopen the saved activity under Explore activities → Your activities.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 15 · Mac or iPhone · Curate an exhibit and follow directions

Find these last two activities under Explore four more activities.

1. Choose **Curate an exhibit**. Enter **A bus ticket dated 1998**. Continue. Write the display label **A local bus ride in 1998**. Optionally record your own audio guide. Continue.
2. Enter **The date is printed. I do not know who owned it.** Finish. Read the exhibit label and attribution. If attached, play its audio.
3. Choose **All activities → Explore four more activities → Language practice**. Enter **School to Station**. Continue. For directions type **Go north one block, then east two**, then continue.
4. On the map tap **School → Library → Café → Station**. Enter **Station** for arrival and **Go north to the library, then east past the café to the station** for the revision. Finish.
5. Return to **All activities → Your activities**. Open each finished item. Check the exhibit credit and the traced route with both sets of directions.

**Pass when** The exhibit separates observation and interpretation. The language activity preserves the route and clarifying landmark.

**If stuck** On the Mac use Study desk. On the phone use Desk. Reopen the saved activity under Explore activities → Your activities.

Result (Pass / Fail / Blocked) __________  Notes _____________________

## 16 · Mac Chrome or iPhone · Review your own work with a model

Use the Campus field methods notebook. The same review controls are available on your own sources and from each activity.

1. On your Mac open **Study desk → Campus field methods**. On iPhone tap **Desk → Campus field methods → Read**. Select **Courtyard observations**. The shaded bench measured 26 °C and the sunlit bench 32 °C. Open the citation and close it.
2. Choose **Start a source activity → Debate**. Enter **The shaded bench was cooler, but one reading cannot show why**. Select **Save and continue → Get feedback on my work**. Compare the two text excerpts with what you entered.
3. With a ready model, choose **Review on this device**. Check the quotation and revision, then choose **Save with my activity**. Go to **Desk → Continue where I stopped** to find the saved review.
4. For the cloud test, open a Chrome Guest window from the profile menu. Open [Termleaf](http://localhost:4176/) and repeat steps 1 and 2. When the device model is unavailable, choose **Send shown text to Gemini**. Save the review, return to **Desk → Continue where I stopped**, and check the quotation is still there.
5. To test a spoken argument, choose **Notebook** on Mac or **Read** on iPhone, then **Courtyard observations → Say it aloud**. Type or record a take and confirm your words. Under **Your takes**, tap **Review my take → Review on this device**, inspect the citation, then **Try again**. Keep both versions.
6. Under **Offline** on iPhone or **Offline copy** on Mac, check the device model status. Prepared practice works immediately. For a generated practice item, return to the reader and choose **Ask about this source → Generate on this device → Accept and practice**.

**Pass when** A model review quotes the selected source and saves with your activity. Check local and cloud results separately.

**If stuck** A ready model uses the device. A model-free Mac needs an internet connection for Vertex AI. Physical iPhone cloud feedback also requires an App Attest-enabled signing profile.

Result (Pass / Fail / Blocked) __________  Notes _____________________
