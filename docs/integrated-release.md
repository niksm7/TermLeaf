# Termleaf 1.2

The Mac launcher, extension notebook and native apps share the same study interface. Open the [study desk](http://localhost:4176/) or jump to [the owner walkthrough for model feedback](http://localhost:4176/owner-test/#s16).

| Workflow | What the app does |
| --- | --- |
| Activities | After a first attempt, choose **Get feedback on my work**. Review the selected source and your own written activity notes. Ask for a revision and an open question. A direct quote must match the source before the feedback can be saved. Optional photos and recordings stay outside this text review. |
| Reading and writing | Open **Understand this source** or **Review my explanation**. Keep a verified suggestion beside the original work. |
| Rehearsal | Confirm the first take, choose **Review my take**, and decide what to change. The model selects passages from the saved source and take. The app retrieves their exact words. Both takes remain in the notebook. |
| Practice | **Ask about this source** creates a question with a source quotation. Review it before accepting it into practice. Selected-source practice also offers local question generation. |
| Offline use | The notebook, prepared practice, capture exports and recorded work run without new generation. Saved activity feedback travels in the notebook and retains its citation. The offline screen shows local model availability. |

## What passed on 24 November 2026

- In the normal Chrome application on this Mac, Firebase AI Logic confirmed on-device generation of a debate revision from the Campus field methods source. It took 12.2 seconds in the earlier build. The saved feedback contained the original field observation and survived leaving and reopening the activity. [Activity result](../evidence/integrated-local.json)
- The same installed model reviewed a rehearsal take in 9.3 seconds. The notebook kept both takes, saved a quoted reading note and completed practice with a newly accepted model-generated question. [Rehearsal and study result](../evidence/integrated-study.json)
- On the delivered launcher, all eight activities, narrow layouts, media export/import, prepared first use, citation checks and notebook recovery passed. The prepared sample journey took 0.62 seconds in automation. An initial concurrent browser run timed out opening the desk; an independent rerun passed. Uncoached human completion time is unmeasured. [Release tests](../evidence/integrated-release.json)
- The extension captured material in two tabs and opened an activity with the selected pin in Chrome for Testing. The Android emulator finished its offline investigation and practice after restart. The final iPhone simulator passed the study and debate tests. The signed iPhone archive, simulator archive, Android APK and extension contain the same web application bundle. [Package checksums](../builds/SHA256SUMS.txt)

## Vertex AI migration and physical-device status

On the owner’s localhost launcher, a model-free Chrome profile completed a [text practice question](../evidence/vertex-practice.json) and a second [practice loop with an imported water-level chart](../evidence/vertex-image.json). App Check and the Vertex endpoint returned HTTP 200 in both cases. The rebuilt extension captured across two tabs in Chrome for Testing, and the Android emulator installed and launched build 5.

Termleaf now uses Firebase AI Logic with Vertex AI in the global location. In a model-free Chrome profile, the app showed the selected source and requested permission. App Check succeeded and the Vertex model returned an exact quotation in 6.2 seconds. The review survived leaving and reopening the activity. The same activity took 10.0 seconds on the ready Mac model, saved its citation, and made zero cloud-model requests. [Local routing check](../evidence/vertex-local.json) Two iOS simulator UI tests passed. The signed physical development profile lacks App Attest and the iPhone cloud route remains unverified. [Live Vertex test](../evidence/integrated-cloud.json)

The redesigned 1.2 (6) build was installed and launched on the registered iPhone 17. The study desk now opens a notebook’s source directly from its cover. Current local inference was verified on the Mac only. Extension 1.2.2 was exercised in a dedicated test profile; the owner guide covers installation in everyday Chrome.
