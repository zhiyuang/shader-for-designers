import { samplePixel } from "./texture";
import "./gray.css";

const section = document.querySelector<HTMLElement>("#gray")!;
const source = section.querySelector<HTMLElement>(".gray-source")!;
const image = source.querySelector("img")!;
const swatches = section.querySelectorAll<HTMLElement>(".swatches i");
const bars = section.querySelectorAll<HTMLElement>(".channel");
const formula = section.querySelector<HTMLElement>(".average")!;
const ctx = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
const captions = [
  "在图片上拖动，观察一个像素的 RGB 分量。",
  "把三个分量相加，再除以 3。",
  "当 R、G、B 相等时，像素就呈现灰度。",
];
let step = 0;
let x = samplePixel.x, y = samplePixel.y;

function paint() {
  if (!image.naturalWidth) return;
  source.style.setProperty("--u", (x + 0.5) / image.naturalWidth * 100 + "%");
  source.style.setProperty("--v", (1 - (y + 0.5) / image.naturalHeight) * 100 + "%");
  ctx.drawImage(image, x, y, 1, 1, 0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  const mean = (r + g + b) / 3;
  const gray = Math.round(mean);
  const values = step === 2 ? [gray, gray, gray] : [r, g, b];
  swatches[0].style.background = `rgb(${r}, ${g}, ${b})`;
  swatches[1].style.background = `rgb(${gray}, ${gray}, ${gray})`;
  bars.forEach((bar, i) => {
    bar.querySelector("i")!.style.width = values[i] / 255 * 100 + "%";
    bar.querySelector("b")!.textContent = String(values[i]);
  });
  formula.textContent = `(${r} + ${g} + ${b}) ÷ 3 ${mean === gray ? "=" : "≈"} ${gray}`;
}

export function showGray(reveal: number) {
  step = reveal;
  if (!step) { x = samplePixel.x; y = samplePixel.y; }
  section.dataset.step = String(step);
  section.querySelector("figcaption")!.textContent = captions[step];
  paint();
}
function pick(event: PointerEvent) {
  const box = source.getBoundingClientRect();
  x = Math.max(0, Math.min(image.naturalWidth - 1, Math.floor((event.clientX - box.left) / box.width * image.naturalWidth)));
  y = Math.max(0, Math.min(image.naturalHeight - 1, Math.floor((event.clientY - box.top) / box.height * image.naturalHeight)));
  paint();
}
source.onpointerdown = event => {
  if (event.button !== 0) return;
  source.setPointerCapture(event.pointerId);
  pick(event);
};
source.onpointermove = event => {
  if (source.hasPointerCapture(event.pointerId)) pick(event);
};
image.onload = paint;
