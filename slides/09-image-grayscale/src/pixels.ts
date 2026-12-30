import { samplePixel } from "./texture";
const section = document.querySelector<HTMLElement>("#pixels")!;
const source = section.querySelector<HTMLElement>(".source")!;
const photo = source.querySelector("img")!;
const marker = source.querySelector<HTMLElement>(".selection")!;
const zoom = section.querySelector("canvas")!;
const ctx = zoom.getContext("2d")!;
const rgb = section.querySelector<HTMLElement>(".rgb")!;
const captions = [
  "把这张图片放大，会看到什么？",
  "拖动左图中的方框，观察虎纹边缘的颜色变化。",
  "继续放大，每一个小方格就是一个像素。",
  "每个像素都有自己的颜色。我们把这张供 Shader 读取的图片称为纹理（Texture）。",
];

let column = samplePixel.x, row = samplePixel.y;
let step = 0;

function paint() {
  const width = photo.naturalWidth, height = photo.naturalHeight;
  if (!width) return;
  section.querySelector(".dimensions")!.textContent = width + " × " + height + " 像素";
  if (!step) return;
  const side = step === 1 ? 81 : 9;
  const half = Math.floor(side / 2);
  column = Math.max(half, Math.min(width - half - 1, column));
  row = Math.max(half, Math.min(height - half - 1, row));
  marker.style.left = (column + 0.5) / width * 100 + "%";
  marker.style.top = (row + 0.5) / height * 100 + "%";
  marker.style.width = side / width * 100 + "%";
  if (zoom.width !== side) zoom.width = zoom.height = side;
  ctx.drawImage(photo, column - half, row - half, side, side, 0, 0, side, side);
  section.querySelector(".size")!.textContent = side + " × " + side + " 像素";
  if (step === 3) {
    const channels = ctx.getImageData(half, half, 1, 1).data;
    rgb.style.setProperty("--color", "rgb(" + channels.slice(0, 3).join(",") + ")");
    rgb.querySelectorAll("b").forEach((b, i) => b.textContent = String(channels[i]));
  }
}

export function showPixels(reveal: number) {
  step = reveal;
  if (step === 0) { column = samplePixel.x; row = samplePixel.y; }
  section.classList.toggle("inspecting", step > 0);
  section.classList.toggle("grid", step >= 2);
  section.classList.toggle("reading", step === 3);
  section.querySelector("figcaption")!.textContent = captions[step];
  paint();
}

function pick(event: PointerEvent) {
  const box = source.getBoundingClientRect();
  column = Math.floor((event.clientX - box.left) / box.width * photo.naturalWidth);
  row = Math.floor((event.clientY - box.top) / box.height * photo.naturalHeight);
  paint();
}
source.onpointerdown = event => {
  if (!step || event.button !== 0) return;
  source.setPointerCapture(event.pointerId);
  pick(event);
};
source.onpointermove = event => {
  if (source.hasPointerCapture(event.pointerId)) pick(event);
};
photo.onload = paint;
