import { allowedMime, type ActivityMedia } from "./activity-model";
import { native, bridge } from "./native";
import { base64 } from "./storage";
const maxBytes = 8 * 1024 * 1024;
export async function readMedia(file: Blob): Promise<ActivityMedia> {
  if (!file.size || file.size > maxBytes)
    throw Error(
      "Choose a file between 1 byte and 8 MB. Trim longer recordings first.",
    );
  if (!allowedMime.test(file.type))
    throw Error(
      "Choose a JPEG, PNG, WebP, or a supported audio or video file.",
    );
  return {
    mime: file.type,
    data: base64(new Uint8Array(await file.arrayBuffer())),
  };
}
type Capture = { stop: () => Promise<void> };
let live: Capture | undefined,
  starting: Promise<void> | undefined,
  finish: Promise<void> | undefined;
export async function finishCapture() {
  await starting;
  if (finish) return finish;
  const current = live;
  if (!current) return;
  live = undefined;
  finish = current.stop().finally(() => {
    finish = undefined;
  });
  return finish;
}
export function recording() {
  return !!(live || starting || finish);
}
export async function startCapture(
  video: boolean,
  onReady: (m: ActivityMedia) => Promise<void>,
  onTick: (seconds: number) => void,
  onError: (err: unknown) => void,
) {
  if (recording()) throw Error("Finish the current recording first.");
  const start = async () => {
    let collect: () => Promise<ActivityMedia>;
    if (native && !video) {
      await bridge("recordStart");
      collect = async () => {
        const data = await bridge("recordStop");
        if (!data || data.length > Math.ceil(maxBytes / 3) * 4)
          throw Error("The recording could not be saved. Try a shorter take.");
        return { mime: "audio/mp4", data };
      };
    } else {
      if (
        !navigator.mediaDevices?.getUserMedia ||
        typeof MediaRecorder === "undefined"
      )
        throw Error(
          "Recording is unavailable here. Attach a file or write your take.",
        );
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: video
          ? { width: { ideal: 640 }, height: { ideal: 360 } }
          : false,
      });
      try {
        const rec = new MediaRecorder(
            stream,
            video
              ? { videoBitsPerSecond: 512000, audioBitsPerSecond: 48000 }
              : undefined,
          ),
          chunks: Blob[] = [];
        rec.ondataavailable = (e) => {
          if (e.data.size) chunks.push(e.data);
        };
        let failed = false;
        const ended = new Promise<void>((resolve) => {
          rec.onstop = () => resolve();
          rec.onerror = () => {
            failed = true;
            resolve();
          };
        });
        rec.start(500);
        collect = async () => {
          try {
            if (rec.state !== "inactive") rec.stop();
            await ended;
            if (failed) throw Error("Recording interrupted. Try another take.");
            return await readMedia(new Blob(chunks, { type: rec.mimeType }));
          } finally {
            stream.getTracks().forEach((t) => t.stop());
          }
        };
      } catch (e) {
        stream.getTracks().forEach((t) => t.stop());
        throw e;
      }
    }
    const at = Date.now(),
      timer = window.setInterval(() => {
        const sec = Math.floor((Date.now() - at) / 1000);
        onTick(sec);
        if (sec >= 60) void finishCapture().catch(onError);
      }, 250);
    live = {
      stop: async () => {
        clearInterval(timer);
        await onReady(await collect());
      },
    };
    onTick(0);
  };
  starting = start();
  try {
    await starting;
  } finally {
    starting = undefined;
  }
}
export function mountSketch(
  canvas: HTMLCanvasElement,
  previous: ActivityMedia | undefined,
  save: (media: ActivityMedia) => void,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#fffdf6";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.lineWidth = 4;
  let pointer: number | null = null,
    edited = false, restoring = Boolean(previous?.data);
  if (previous?.data) {
    const im = new Image();
    im.onload = () => {
      restoring = false;
      if (!edited) ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
    };
    im.onerror = () => { restoring = false; };
    im.src = "data:" + previous.mime + ";base64," + previous.data;
  }
  const point = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return [
      ((e.clientX - r.left) * canvas.width) / r.width,
      ((e.clientY - r.top) * canvas.height) / r.height,
    ] as const;
  };
  canvas.onpointerdown = (e) => {
    if (pointer !== null || restoring) return;
    pointer = e.pointerId;
    edited = true;
    canvas.setPointerCapture(pointer);
    const erasing = canvas.dataset.eraser === "true";
    ctx.lineWidth = erasing ? 28 : 4;
    ctx.strokeStyle = erasing ? "#fffdf6" : canvas.dataset.ink || "#22513f";
    ctx.fillStyle = ctx.strokeStyle;
    const [x, y] = point(e);
    ctx.beginPath();
    ctx.arc(x, y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };
  canvas.onpointermove = (e) => {
    if (e.pointerId === pointer) {
      ctx.lineTo(...point(e));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(...point(e));
    }
  };
  const done = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    pointer = null;
    save({
      mime: "image/png",
      data: canvas.toDataURL("image/png").split(",")[1],
    });
  };
  canvas.onpointerup = done;
  canvas.onpointercancel = done;
  canvas.onlostpointercapture = done;
}
