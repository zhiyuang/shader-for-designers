const embedded = new URLSearchParams(location.search).has("embed");
import { showGray } from "./gray";
import { showSampling, samplingSteps } from "./sampling";
import { showUV } from "./uv";
import { showPixels } from "./pixels";
const fullscreen = document.querySelector<HTMLButtonElement>("#fullscreen")!;
let slide = 0;
let step = 0;
const main = document.querySelector("main")!;
const slides = Array.from(main.querySelectorAll("section"));
const lastSteps = [0, 3, 3, samplingSteps - 1, 4, 2];
const prev = document.querySelector<HTMLButtonElement>("#prev")!;
const next = document.querySelector<HTMLButtonElement>("#next")!;
const counter = document.querySelector("#counter")!;
const twoDigits = (n: number) => String(n).padStart(2, "0");

function show(index: number, reveal = 0) {
  if (index < 0 || index >= lastSteps.length) return;
  slide = index;
  step = reveal;
  const grayCode = slide === 4 && step >= 3;
  const visible = grayCode || slide === 5 ? 3 : slide;
  slides.forEach((section, i) => section.hidden = i !== visible);
  prev.hidden = slide === 0;
  next.hidden = slide === lastSteps.length - 1;
  counter.textContent = twoDigits(slide + 1) + "/" + twoDigits(lastSteps.length);
  if (slide === 1) showPixels(step);
  else if (slide === 2) showUV(step);
  else if (slide === 3) showSampling(step);
  else if (grayCode) showSampling(samplingSteps, step === 3);
  else if (slide === 4) showGray(step);
  else if (slide === 5) showSampling(samplingSteps + (step === 0 ? 1 : 2), step === 2);
}

function advance(delta: number) {
  const target = step + delta;
  if (embedded && (target < 0 || target > lastSteps[slide])) return;
  if (target < 0) show(slide - 1, lastSteps[slide - 1]);
  else if (target > lastSteps[slide]) show(slide + 1);
  else show(slide, target);
}

prev.onclick = () => { show(slide - 1); main.focus(); };
next.onclick = () => { show(slide + 1); main.focus(); };
main.onclick = event => {
  if (!(event.target as Element).closest(".inspecting .source, .sampling .uv-map, .shader-editor, #walkthrough.picking canvas, .gray-source, .wipe")) advance(1);
};
const requestedSlide = location.hash.match(/^#slide-(\d+)$/);
if (requestedSlide) show(Number(requestedSlide[1]) - 1);
if (embedded) {
  document.querySelector<HTMLElement>(".slide-nav")!.hidden = true;
  counter.setAttribute("hidden", "");
}

function syncFullscreen() {
  fullscreen.hidden = embedded || !document.fullscreenEnabled || !!document.fullscreenElement;
}
function enterFullscreen() {
  if (!fullscreen.hidden) void document.documentElement.requestFullscreen();
}
fullscreen.onclick = enterFullscreen;
document.onfullscreenchange = syncFullscreen;
syncFullscreen();
document.onkeydown = event => {
  if (event.altKey || event.metaKey || event.ctrlKey ||
      (event.target as Element).closest("button, input, textarea, [contenteditable]")) return;
  if (event.key.toLowerCase() === "f") enterFullscreen();
  else if (event.key === "ArrowLeft") advance(-1);
  else if (event.key === "ArrowRight" || event.code === "Space") advance(1);
  else return;
  event.preventDefault();
};
