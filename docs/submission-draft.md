# Termleaf

Clip a figure, ask your own question, and carry the evidence home.

## The student moment

At 20 minutes, the cup with a lid reads 58 °C. The open cup reads 46 °C. A student writes, “The lid stopped evaporation.” Their teacher's marking note asks them to point to what they actually measured. Can they find that note, revisit their claim, and try again on the way home?

Termleaf keeps the student's question, the exact source and both attempts in one portable notebook. A student studying between classes, on a shared device or away from Wi-Fi can pick up the same explanation.

## How it works

In Chrome, the student crops a figure, previews it and gives it a question. A passage clipped from a second tab can join the same notebook. In the reader, a citation opens the saved source version beside the student's words. The student can choose sources for a mixed test, retry a missed concept or use a prepared rubric to rehearse two takes. They can type either take. A second lesson asks them to defend a claim about a fictional town using a market ledger and a bridge timeline.

A student chooses which media travel with their offline copy. The receiving app checks the file before opening it. The sample, writing, prepared practice and typed rehearsal work on first use without signing in or downloading a model.

## What Firebase does

On a model-ready Mac, the web app calls Firebase AI Logic in on-device-only mode. Before accepting a generated question, Termleaf checks that its quoted evidence occurs in the selected source and that the SDK reports on-device inference. The student reviews the question and decides whether to practice it.

We turned the Mac's Wi-Fi off and confirmed that an external connection failed. The test then created fresh field measurements of 54 cm and 63 cm. Firebase returned a question about the second visit with the correct 63 cm quotation. The student-facing review appeared in 2.818 seconds in that run. The saved practice attempt linked back to field log entry 2, version 1. Across three completed physical runs on the prepared Mac, the median was 3.871 seconds. The session replay shows a separate run with readings of 48 cm and 53 cm. Its generated question asked for the change and its answer guide gave 5 cm.

When a ready device model is unavailable, Termleaf offers feedback on the displayed material through Vertex AI. In a fresh Chrome profile, the debate activity obtained an App Check token and received a source-grounded revision. The student saved it and reopened the same activity with its citation intact. [Live cloud result](../evidence/integrated-cloud.json)

## What we tested

Desktop Chrome imported a notebook into a fresh browser profile, restored the explanation after reopening, and completed a prepared test with the model unavailable. The extension captured a figure and a marking note across two tabs and exported a 106,908-byte notebook. In the science sample, changing the open-cup reading from 46 °C to 48 °C changed the 20-minute practice key from 12 °C to 10 °C. Earlier work retained its source version.

An Android emulator imported the 106,908-byte Chrome capture and opened both pins. A second import recognized the existing copy. With airplane mode on and an external route confirmed unreachable, the app saved an explanation and a prepared practice attempt. Both were available after a cold process restart. This emulator test exercised offline storage and prepared study.

These results come from engineering walkthroughs. Uncoached first-time student testing and learning outcomes still need measurement.

## Entry details

The notebook application, extension, original course examples and brand were made for this entry. The project uses the Firebase client SDK, fflate and platform tooling. The lesson cover was generated for Termleaf. The implementation includes a local judge launcher, sample material and a five-minute novice guide. The verified on-device model demonstration is on desktop Chrome.
