import { pdfPage } from "./book-pages";
import { type Volume, type Evidence } from "./shelf";
import { esc, btn } from "./ui";
export function readerHTML(b: Volume, index: number, original = false) {
  const p = b.pages[index];
  const visual = !!(b.pdf || p?.image);
  return (
    '<div class="reader-tools"><div>' +
    btn("prev", "Previous page", "icon-prev", "back") +
    '<label class="page-picker">Page <input id="pageNumber" type="number" inputmode="numeric" min="1" max="' +
    b.count +
    '" value="' +
    (index + 1) +
    '"> of ' +
    b.count +
    "</label>" +
    btn("next", "Next page", "icon-next", "forward") +
    "</div>" +
    (visual
      ? "<div>" +
        btn("zoom", "Zoom in", "soft") +
        btn(
          "clean",
          b.pdf
            ? original
              ? "Clean page"
              : "Original page"
            : "Enhance contrast",
          "soft",
        ) +
        "</div>"
      : "") +
    '</div><article class="binding" id="paper"><div id="sheet">' +
    (visual
      ? '<div class="picture" id="picture"><canvas id="pageCanvas" aria-label="Page image"></canvas><div class="selection-box" hidden></div></div>'
      : "") +
    (!b.pdf
      ? '<div class="page-copy"><h2>' +
        esc(p?.title) +
        "</h2><p>" +
        esc(p?.text) +
        "</p></div>"
      : "") +
    '</div><span class="folio">' +
    (index + 1) +
    '</span></article><div class="actions">' +
    (visual ? btn("crop", "Select a region", "soft", "measure") : "") +
    (!b.pdf && p?.text
      ? btn("highlight", "Ask about highlighted text", "link")
      : "") +
    (p?.origin && /^https?:\/\//.test(p.origin)
      ? '<a target="_blank" rel="noopener noreferrer" href="' +
        esc(p.origin) +
        '">Open original webpage</a>'
      : "") +
    "</div>"
  );
}
// Keep every visible mark, including marginal notes. Ignore only near-white pixels
// and leave padding around the detected ink. Never alter the stored PDF.
function trimPaper(canvas: HTMLCanvasElement) {
  const { width, height } = canvas,
    ctx = canvas.getContext("2d")!;
  const pixels = ctx.getImageData(0, 0, width, height).data;
  let left = width,
    top = height,
    right = -1,
    bottom = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (
        pixels[i + 3] &&
        Math.min(pixels[i], pixels[i + 1], pixels[i + 2]) < 250
      ) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = y;
      }
    }
  }
  if (right < left) return;
  const pad = Math.ceil(Math.min(width, height) * 0.025);
  left = Math.max(0, Math.min(left - pad, Math.floor(width * 0.18)));
  top = Math.max(0, Math.min(top - pad, Math.floor(height * 0.18)));
  right = Math.min(width, Math.max(right + pad + 1, Math.ceil(width * 0.82)));
  bottom = Math.min(
    height,
    Math.max(bottom + pad + 1, Math.ceil(height * 0.82)),
  );
  if (left === 0 && top === 0 && right === width && bottom === height) return;
  const page = ctx.getImageData(left, top, right - left, bottom - top);
  canvas.width = page.width;
  canvas.height = page.height;
  ctx.putImageData(page, 0, 0);
}
export async function paintPage(
  b: Volume,
  index: number,
  canvas: HTMLCanvasElement | null,
  original = false,
): Promise<Evidence> {
  const p = b.pages[index];
  const label = b.title + " · p. " + (index + 1);
  if (!canvas) return { label, text: p?.text || "" };
  if (b.pdf) {
    const text = await pdfPage(b, index, canvas);
    if (!original) trimPaper(canvas);
    canvas.classList.toggle("clean", !original);
    return { label, text, image: canvas.toDataURL("image/jpeg", 0.85) };
  }
  const im = new Image();
  im.src = p.image!;
  await im.decode();
  canvas.width = im.width;
  canvas.height = im.height;
  canvas.getContext("2d")!.drawImage(im, 0, 0);
  return { label, text: p.text, image: p.image };
}
export function enableCrop(
  canvas: HTMLCanvasElement,
  done: (url: string) => void,
) {
  const frame = canvas.parentElement!,
    box = frame.querySelector<HTMLElement>(".selection-box")!;
  let start: number[] | undefined;
  const pos = (ev: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return [
      Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width)),
      Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height)),
    ];
  };
  frame.classList.add("cropping");
  const rectangle = (ev: PointerEvent) => {
    const [x, y] = pos(ev);
    return [
      Math.min(start![0], x),
      Math.min(start![1], y),
      Math.abs(x - start![0]),
      Math.abs(y - start![1]),
    ];
  };
  canvas.onpointerdown = (e) => {
    start = pos(e);
    canvas.setPointerCapture(e.pointerId);
    box.hidden = true;
  };
  canvas.onpointermove = (e) => {
    if (!start) return;
    const [x, y, w, h] = rectangle(e);
    box.hidden = false;
    Object.assign(box.style, {
      left: x * 100 + "%",
      top: y * 100 + "%",
      width: w * 100 + "%",
      height: h * 100 + "%",
    });
  };
  canvas.onpointercancel = () => {
    start = undefined;
    box.hidden = true;
  };
  canvas.onpointerup = (e) => {
    if (!start) return;
    const [x, y, w, h] = rectangle(e);
    start = undefined;
    if (w * canvas.width < 5 || h * canvas.height < 5) {
      box.hidden = true;
      return;
    }
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * canvas.width);
    c.height = Math.ceil(h * canvas.height);
    const ctx = c.getContext("2d")!;
    ctx.filter = canvas.classList.contains("clean") ? "contrast(1.2)" : "none";
    ctx.drawImage(
      canvas,
      x * canvas.width,
      y * canvas.height,
      w * canvas.width,
      h * canvas.height,
      0,
      0,
      c.width,
      c.height,
    );
    canvas.onpointerdown =
      canvas.onpointerup =
      canvas.onpointermove =
      canvas.onpointercancel =
        null;
    frame.classList.remove("cropping");
    done(c.toDataURL("image/png"));
  };
}
