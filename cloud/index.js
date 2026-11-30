import express from "express";
import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getAppCheck } from "firebase-admin/app-check";

const project = "termleaf-515623";
initializeApp({ projectId: project });
const apiKey = process.env.AI_LOGIC_KEY;
if (!apiKey) throw new Error("AI_LOGIC_KEY is required");
const upstream =
  "https://firebasevertexai.googleapis.com/v1beta/projects/" +
  project +
  "/locations/global/publishers/google/models/gemini-3.5-flash-lite:generateContent";
const origins = new Set([
  "https://termleaf-515623.firebaseapp.com",
  "https://appassets.androidplatform.net",
  "null",
]);
const app = express();
app.disable("x-powered-by");
app.use("/reply", (req, res, next) => {
  const origin = req.get("Origin");
  if (
    origin &&
    !origins.has(origin) &&
    !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  )
    return res.sendStatus(403);
  res.set("Cache-Control", "no-store").vary("Origin");
  if (origin) res.set("Access-Control-Allow-Origin", origin);
  if (req.method === "OPTIONS") {
    res.set("Access-Control-Allow-Methods", "POST");
    res.set(
      "Access-Control-Allow-Headers",
      "Authorization,Content-Type,X-Firebase-AppCheck",
    );
    return res.sendStatus(204);
  }
  next();
});
app.post(
  "/reply",
  async (req, res, next) => {
    const token = req.get("Authorization")?.match(/^Bearer (\S+)$/)?.[1];
    if (!token)
      return res.status(401).json({ error: "Sign in to use online Gemini." });
    let user;
    try {
      user = await getAuth().verifyIdToken(token);
    } catch {
      return res
        .status(401)
        .json({ error: "Sign in again to use online Gemini." });
    }
    if (user.termleafCloud !== true)
      return res
        .status(403)
        .json({
          error:
            "Online Gemini is available with the private judging account. On-device study is available here.",
        });
    const attestation = req.get("X-Firebase-AppCheck");
    try {
      const verified = await getAppCheck().verifyToken(attestation);
      res.locals.appId = verified.appId;
    } catch {
      return res
        .status(403)
        .json({
          error: "This installation could not verify Firebase App Check.",
        });
    }
    res.locals.userToken = token;
    next();
  },
  express.json({ limit: "12mb" }),
  async (req, res) => {
    const { text, media } = req.body ?? {};
    if (typeof text !== "string" || !text.trim() || text.length > 48000)
      return res
        .status(400)
        .json({ error: "Choose a shorter passage or question." });
    const parts = [];
    if (media !== undefined) {
      if (
        !media ||
        ![
          "image/jpeg",
          "image/png",
          "image/webp",
          "audio/mp4",
          "audio/webm",
          "audio/wav",
        ].includes(media.mimeType) ||
        typeof media.data !== "string" ||
        !media.data.length ||
        media.data.length > 11184812 ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(media.data)
      )
        return res
          .status(400)
          .json({ error: "This attachment could not be read." });
      parts.push({
        inlineData: { mimeType: media.mimeType, data: media.data },
      });
    }
    parts.push({ text });
    try {
      const reply = await fetch(upstream, {
        method: "POST",
        signal: AbortSignal.timeout(70000),
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
          "X-Firebase-Appid": res.locals.appId,
          "X-Firebase-AppCheck": req.get("X-Firebase-AppCheck"),
          Authorization: "Firebase " + res.locals.userToken,
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts }],
          generationConfig: { maxOutputTokens: 4096 },
        }),
      });
      if (!reply.ok) {
        console.warn("Firebase AI Logic returned", reply.status);
        return res
          .status(reply.status === 429 ? 429 : 502)
          .json({
            error:
              reply.status === 429
                ? "Gemini is busy. Try again shortly."
                : "Firebase AI Logic could not complete this reply.",
          });
      }
      const body = await reply.json();
      const answer = body.candidates?.[0]?.content?.parts
        ?.filter((p) => !p.thought && typeof p.text === "string")
        .map((p) => p.text)
        .join("")
        .trim();
      if (!answer)
        return res
          .status(422)
          .json({ error: "Gemini returned no answer for this selection." });
      return res.json({ text: answer, route: "Cloud with permission" });
    } catch {
      return res
        .status(503)
        .json({ error: "Gemini is temporarily unavailable." });
    }
  },
);
app.use((err, req, res, next) => {
  res
    .status(err.type === "entity.too.large" ? 413 : 400)
    .json({ error: "The request could not be read." });
});
app.listen(Number(process.env.PORT || 8080), "0.0.0.0");
