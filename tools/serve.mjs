import http from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const reader = fileURLToPath(new URL("../dist/", import.meta.url));
const ownerGuide = fileURLToPath(new URL("../docs/owner-test/", import.meta.url));
const port = Number(process.env.PORT || 4176);
const mime = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript",
  ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp",
  ".json": "application/json", ".webmanifest": "application/manifest+json", ".md": "text/markdown; charset=utf-8",
  ".pdf": "application/pdf", ".mp4": "video/mp4", ".wav": "audio/wav", ".zip": "application/zip",
};
const server=http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const name = decodeURIComponent(url.pathname);
    if (name === "/owner-test") {
      res.writeHead(308, { Location: "/owner-test/" }).end();
      return;
    }
    const isGuide = name.startsWith("/owner-test/");
    const base = isGuide ? ownerGuide : reader;
    const relative = name.slice(isGuide ? "/owner-test/".length : 1) || "index.html";
    const file = path.resolve(base, relative);
    if (!file.startsWith(base)) throw Error();
    const data = await readFile(file);
    const headers = {
      "Content-Type": mime[path.extname(file)] || "application/octet-stream",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    };
    if (isGuide && relative.startsWith("files/") && url.searchParams.get("download") === "1") {
      headers["Content-Disposition"] = "attachment";
    }
    res.writeHead(200, headers).end(req.method === "HEAD" ? undefined : data);
  } catch {
    res.writeHead(404).end("Not found");
  }
});
server.listen(port, "127.0.0.1", () => console.log("Termleaf http://127.0.0.1:" + server.address().port + "/"));
