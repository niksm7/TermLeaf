import type { PDFDocumentProxy } from "pdfjs-dist";
import { bridge } from "./native";
import { read, base64 } from "./storage";
import type { Volume, Evidence } from "./shelf";
let library: Promise<typeof import("./pdf")> | undefined;
function pdfLib() {
  return (library ??= new Promise((ok, no) => {
    const script = document.createElement("script");
    script.src = "pdf.js";
    script.onload = () => ok((window as any).TermleafPDF);
    script.onerror = () => {
      library = undefined;
      no(
        Error("The PDF reader could not load. Reopen Termleaf and try again."),
      );
    };
    document.head.append(script);
  }));
}
let active: { key: string; doc: PDFDocumentProxy } | undefined;
const applePDF = !!window.webkit?.messageHandlers?.termleaf;
let appleKey = "";
async function openPDF(blob: Blob) {
  return (await pdfLib()).openDocument(await blob.arrayBuffer());
}
export async function countPages(blob: Blob, key: string) {
  if (applePDF) {
    const count = Number(
      await bridge("openPDF", base64(new Uint8Array(await blob.arrayBuffer()))),
    );
    appleKey = key;
    return count;
  }
  const doc = await openPDF(blob);
  try {
    return doc.numPages;
  } finally {
    await doc.loadingTask.destroy();
  }
}
async function documentFor(book: Volume) {
  if (active?.key === book.pdf) return active!.doc;
  const blob = await read<Blob>(book.pdf!);
  if (!blob)
    throw Error("The saved PDF is missing. Please import the original again.");
  const doc = await openPDF(blob);
  await active?.doc.loadingTask.destroy();
  active = { key: book.pdf!, doc };
  return doc;
}
export async function pdfPage(
  book: Volume,
  index: number,
  canvas: HTMLCanvasElement,
  longEdge = 1780,
) {
  if (applePDF) {
    if (appleKey !== book.pdf) {
      const file = await read<Blob>(book.pdf!);
      if (!file) throw Error("Import the original PDF again.");
      await countPages(file, book.pdf!);
    }
    const page = JSON.parse(
      await bridge("renderPDF", JSON.stringify({ index, longEdge })),
    );
    const image = new Image();
    image.src = "data:image/jpeg;base64," + page.image;
    await image.decode();
    canvas.width = image.width;
    canvas.height = image.height;
    canvas.getContext("2d")!.drawImage(image, 0, 0);
    return String(page.text);
  }
  const page = await (await documentFor(book)).getPage(index + 1);
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({
    scale: longEdge / Math.max(base.width, base.height),
  });
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvas, viewport, background: "white" }).promise;
  const text = await page
    .getTextContent()
    .then((c) => c.items.map((v) => ("str" in v ? v.str : "")).join(" "))
    .catch(() => "");
  page.cleanup();
  return text;
}
export async function evidenceAt(
  book: Volume,
  index: number,
): Promise<Evidence> {
  const label = book.title + " · p. " + (index + 1);
  if (book.pdf) {
    const c = document.createElement("canvas");
    const text = await pdfPage(book, index, c, 1350);
    return {
      label,
      text: text.slice(0, 5000),
      image: c.toDataURL("image/jpeg", 0.85),
    };
  }
  const p = book.pages[index];
  return {
    label: label + " · " + p.title,
    text: p.text,
    image: p.image,
    url: p.origin,
  };
}
export function selectedPages(spec: string, count: number): number[] {
  const pages = new Set<number>();
  for (const token of spec.split(",")) {
    const match = token.trim().match(/^(\d+)\s*(?:[-–]\s*(\d+))?$/);
    const first = Number(match?.[1]),
      last = Number(match?.[2] || first);
    if (!match || first < 1 || last < first || last > count)
      throw Error(
        "Choose page numbers from 1 to " + count + ", such as 1, 3–5.",
      );
    for (let n = first; n <= last; n++) pages.add(n - 1);
  }
  return [...pages];
}
export async function studyPages(
  books: Volume[],
  focus: string,
  ranges: Record<string, string> = {},
) {
  const all: Evidence[] = [];
  for (const book of books) {
    if (ranges[book.id]?.trim()) {
      for (const i of selectedPages(ranges[book.id], book.count))
        all.push(await evidenceAt(book, i));
      continue;
    }
    const indices = new Set([
      0,
      Math.floor((book.count - 1) / 2),
      book.count - 1,
    ]);
    if (!book.pdf && focus.trim()) {
      const words = focus
        .toLowerCase()
        .split(/\W+/)
        .filter((w) => w.length > 2);
      book.pages
        .map((p, i) => ({
          i,
          n: words.filter((w) =>
            (p.title + " " + p.text).toLowerCase().includes(w),
          ).length,
        }))
        .filter((x) => x.n)
        .sort((a, b) => b.n - a.n)
        .slice(0, 2)
        .forEach((x) => indices.add(x.i));
    }
    for (const i of indices) all.push(await evidenceAt(book, i));
  }
  return all;
}
