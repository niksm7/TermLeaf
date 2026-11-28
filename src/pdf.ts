import { PDFDocument } from "pdf-lib";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import { base64 } from "./storage";
GlobalWorkerOptions.workerSrc = "./pdf-worker.js";
export async function selectPage(file: File, index: number) {
  const data = await file.arrayBuffer();
  const pdf = await PDFDocument.load(data);
  if (!Number.isInteger(index) || index < 1 || index > pdf.getPageCount())
    throw Error("Enter a page from 1 to " + pdf.getPageCount() + ".");
  const one = await PDFDocument.create();
  one.addPage((await one.copyPages(pdf, [index - 1]))[0]);
  const raw = await one.save();
  const asset = base64(raw);
  let text = "",
    preview = "";
  const task = getDocument({
    data: new Uint8Array(raw),
    isEvalSupported: false,
    useSystemFonts: true,
  } as Parameters<typeof getDocument>[0]);
  try {
    const doc = await task.promise;
    const page = await doc.getPage(1);
    const content = await page.getTextContent();
    text = content.items
      .map((v) => ("str" in v ? v.str : ""))
      .join(" ")
      .trim();
    const initial = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({
      scale: Math.min(1.7, 1040 / Math.max(initial.width, initial.height)),
    });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    await page.render({ canvas, viewport }).promise;
    preview = canvas.toDataURL("image/png").split(",")[1];
  } catch {
    /* The verified original page remains available even if a renderer is unavailable. */
  } finally {
    await task.destroy().catch(() => {});
  }
  return { asset, preview, text };
}

export function openDocument(data: ArrayBuffer) {
  return getDocument({
    data: new Uint8Array(data),
    useSystemFonts: true,
    cMapUrl: "pdf-resources/cmaps/",
    cMapPacked: true,
    standardFontDataUrl: "pdf-resources/standard_fonts/",
    wasmUrl: "pdf-resources/wasm/",
  }).promise;
}
