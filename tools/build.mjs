import { build } from "esbuild";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
const dst = "dist";
await fs.mkdir(dst, { recursive: true });
await fs.cp("public", dst, { recursive: true });
await fs.cp("brand", dst + "/brand", {
  recursive: true,
  filter: (p) => !p.endsWith(".md"),
});
const config = process.env.TERMLEAF_FIREBASE_WEB
  ? JSON.parse(process.env.TERMLEAF_FIREBASE_WEB)
  : JSON.parse(await fs.readFile("config/web.json", "utf8"));
if (config && config.projectId !== "termleaf-515623")
  throw Error("Firebase configuration targets a different project.");
const fingerprint = (await fs.readFile("config/judge-relay.sha256", "utf8")).trim();
if (!/^[0-9a-f]{64}$/.test(fingerprint)) throw Error("Invalid judging relay fingerprint.");
const firebaseDefines = { __CONFIG__: JSON.stringify(config), __RELAY_FINGERPRINT__: JSON.stringify(fingerprint) };
await build({
  entryPoints: ["src/desk.ts"],
  bundle: true,
  minify: true,
  target: "es2022",
  outfile: dst + "/app.js",
  define: firebaseDefines,
});
await build({
  entryPoints: ["src/extension-signin.ts"],
  bundle: true, minify: true, target: "es2022",
  outfile: dst + "/extension-signin.js",
  define: firebaseDefines,
});
await build({
  entryPoints: ["src/pdf.ts"],
  bundle: true,
  minify: true,
  format: "iife",
  globalName: "TermleafPDF",
  target: "es2022",
  outfile: dst + "/pdf.js",
});
await fs.copyFile(
  "node_modules/pdfjs-dist/build/pdf.worker.min.mjs",
  dst + "/pdf-worker.js",
);
for (const name of ["cmaps", "standard_fonts", "wasm"]) {
  await fs.cp(
    "node_modules/pdfjs-dist/" + name,
    dst + "/pdf-resources/" + name,
    { recursive: true },
  );
}
const paths = (await fs.readdir(dst, { recursive: true, withFileTypes: true }))
  .filter((x) => x.isFile() && x.name !== "sw.js")
  .map((e) => (e.parentPath + "/" + e.name).replace(/^.*?dist\//, ""))
  .sort();
const sum = createHash("sha256");
for (const p of paths) sum.update(await fs.readFile(dst + "/" + p));
const tag = "termleaf-" + sum.digest("hex").slice(0, 12);
await fs.writeFile(
  dst + "/sw.js",
  `const CACHE=${JSON.stringify(tag)},FILES=${JSON.stringify(paths)};self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('termleaf-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=='GET')return;const root=new URL('./',self.registration.scope).pathname;const index=u.pathname===root||u.pathname===root+'index.html';e.respondWith(caches.open(CACHE).then(async c=>(await c.match(e.request))||(index&&await c.match('index.html'))||fetch(e.request)))})`,
);
await fs.cp(dst, "builds/chrome-extension", { recursive: true });
for (const p of ["manifest.json", "panel.html", "panel.css"])
  await fs.copyFile("extension/" + p, "builds/chrome-extension/" + p);
await build({
  entryPoints: ["extension/panel.ts", "extension/worker.ts", "extension/google-result.ts"],
  outdir: "builds/chrome-extension",
  supported: { "template-literal": false },
  define: firebaseDefines,
  bundle: true,
  minify: true,
  target: "es2022",
});
await fs.mkdir("android/app/src/main/assets/web", { recursive: true });
await fs.cp(dst, "android/app/src/main/assets/web", { recursive: true });
await fs.mkdir("ios/Termleaf/Web", { recursive: true });
await fs.cp(dst, "ios/Termleaf/Web", { recursive: true });
console.log(
  "Built " +
    paths.length +
    " app files, offline cache " +
    tag +
    ", Chrome capture panel and native resources.",
);

// Only extension authentication and attestation helpers are hosted.
const callbackDir = "builds/hosting-auth";
await fs.mkdir(callbackDir + "/brand", { recursive: true });
for (const name of ["extension-signin.html", "extension-signin.js", "desk.css", "brand/termleaf-mark.svg"]) {
  await fs.copyFile(dst + "/" + name, callbackDir + "/" + name);
}
await fs.copyFile("hosting/retire-desk.js", callbackDir + "/sw.js");
await fs.copyFile("hosting/extension-cloud.html", callbackDir + "/extension-cloud.html");
await build({
  entryPoints:["src/extension-cloud.ts"], outfile:callbackDir + "/extension-cloud.js",
  bundle:true, minify:true, target:"es2022", define:firebaseDefines,
});
