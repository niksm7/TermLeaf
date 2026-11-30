const ink = { hue: 151, saturation: 0.55, value: 0.32, hex: "#25523b", erase: false };
export const sketchToolsView = () => `
  <div class="sketch-tools"><h2>Your drawing</h2><div class="sketch-actions">
    <details class="colour-menu"><summary aria-label="Choose pen colour"><span class="wheel-icon"></span>Colour</summary>
      <div class="colour-panel">
        <div class="hue-wheel" aria-hidden="true"><span class="colour-marker"></span></div>
        <label>Brightness<input type="range" id="inkBrightness" min="0" max="100"></label>
        <label>Pen colour<input type="color" id="inkColour"></label>
      </div></details>
    <button type="button" class="soft" id="sketchEraser" aria-pressed="${ink.erase}">Eraser</button>
    <button type="button" class="soft" id="clearDrawing">Clear drawing</button>
  </div></div>
  <div id="confirmDrawing" hidden>Clear the whole drawing?
    <button type="button" class="soft" id="confirmClear">Clear</button>
    <button type="button" class="soft" id="cancelClear">Cancel</button></div>`;

function toHex() {
  const h = ink.hue / 60, v = ink.value, c = v * ink.saturation;
  const x = c * (1 - Math.abs(h % 2 - 1));
  const rgb = [[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][Math.floor(h) % 6];
  return "#" + rgb.map(n => Math.round((n + v - c) * 255).toString(16).padStart(2, "0")).join("");
}
export function mountSketchTools(canvas: HTMLCanvasElement, clear: () => Promise<void>) {
  const root = canvas.parentElement!;
  const colour = root.querySelector<HTMLInputElement>("#inkColour")!;
  const brightness = root.querySelector<HTMLInputElement>("#inkBrightness")!;
  const wheel = root.querySelector<HTMLElement>(".hue-wheel")!;
  const marker = root.querySelector<HTMLElement>(".colour-marker")!;
  const eraser = root.querySelector<HTMLButtonElement>("#sketchEraser")!;
  const confirm = root.querySelector<HTMLElement>("#confirmDrawing")!;
  const clearButton = root.querySelector<HTMLButtonElement>("#clearDrawing")!;
  function sync() {
    canvas.dataset.ink = ink.hex;
    canvas.dataset.eraser = String(ink.erase);
    colour.value = ink.hex;
    brightness.value = String(Math.round(ink.value * 100));
    const radians = ink.hue * Math.PI / 180;
    marker.style.left = (50 + 50 * Math.cos(radians) * ink.saturation) + "%";
    marker.style.top = (50 + 50 * Math.sin(radians) * ink.saturation) + "%";
    marker.style.background = ink.hex;
    wheel.style.setProperty("--shade", String(1 - ink.value));
    eraser.setAttribute("aria-pressed", String(ink.erase));
  }
  function paintColour() { ink.hex = toHex(); ink.erase = false; sync(); }
  function pick(e: PointerEvent) {
    const rect = wheel.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width * 2 - 1;
    const y = (e.clientY - rect.top) / rect.height * 2 - 1;
    ink.hue = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
    ink.saturation = Math.min(1, Math.hypot(x, y));
    paintColour();
  }
  wheel.onpointerdown = e => { wheel.setPointerCapture(e.pointerId); pick(e); };
  wheel.onpointermove = e => { if (wheel.hasPointerCapture(e.pointerId)) pick(e); };
  brightness.oninput = () => { ink.value = Number(brightness.value) / 100; paintColour(); };
  colour.oninput = () => {
    const [r,g,b] = colour.value.slice(1).match(/../g)!.map(n => parseInt(n, 16) / 255);
    const max = Math.max(r,g,b), delta = max - Math.min(r,g,b);
    if (delta) {
      const sector = max === r ? (g-b)/delta : max === g ? 2+(b-r)/delta : 4+(r-g)/delta;
      ink.hue = (sector * 60 + 360) % 360;
    }
    ink.saturation = max ? delta/max : 0; ink.value = max; ink.hex = colour.value;
    ink.erase = false; sync();
  };
  eraser.onclick = () => { ink.erase = !ink.erase; sync(); };
  clearButton.onclick = () => { confirm.hidden = false; root.querySelector<HTMLElement>("#cancelClear")!.focus(); };
  root.querySelector<HTMLElement>("#cancelClear")!.onclick = () => { confirm.hidden = true; clearButton.focus(); };
  root.querySelector<HTMLElement>("#confirmClear")!.onclick = () => { confirm.hidden = true; void clear(); };
  sync();
}
