import { localize } from "./localize";
import { clearRow, cueRow, displayEditor, displayCornerValues, runShader } from "./editor";
import { corners, isGridFilled, showCorners } from "./board";

const fullscreenButton = document.querySelector<HTMLButtonElement>("#fullscreen");

if (fullscreenButton && document.fullscreenEnabled) {
  fullscreenButton.hidden = false;

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      if (fullscreenButton) fullscreenButton.textContent = localize("请在浏览器中打开以使用全屏", "Open in a browser to use fullscreen");
    }
  }

  fullscreenButton.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", () => {
    const label = document.fullscreenElement ? localize("退出全屏", "Exit fullscreen") : localize("全屏", "Fullscreen");
    fullscreenButton.textContent = label;
    fullscreenButton.title = label + " (F)";
  });
  document.addEventListener("keydown", (event) => {
    if (event.target instanceof HTMLTextAreaElement || event.key.toLowerCase() !== "f" || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    void toggleFullscreen();
  });
}

const stage = document.querySelector("main")!;
const resultFigure = document.querySelector<HTMLElement>("#result")!;
const direction = document.querySelector<HTMLElement>(".direction")!;
const editor = document.querySelector<HTMLElement>(".editor")!;
const back = document.querySelector<HTMLButtonElement>("#back")!;
const previewCanvas = document.querySelector<HTMLCanvasElement>("#shader-preview")!;
const nextSlide = document.querySelector<HTMLButtonElement>("#next-slide")!;
const originLabel = document.getElementById("origin-label")!;
const axes = document.querySelector<HTMLElement>(".axes")!;
const normalizedLabel = document.getElementById("normalized-label")!;
const xCorner = axes.querySelector<HTMLElement>(".corner-x")!;
const yCorner = axes.querySelector<HTMLElement>(".corner-y")!;
const xyCorner = axes.querySelector<HTMLElement>(".corner-xy")!;
let coordinateCue = 0;
let cornerFlight: Animation | undefined;

const cornerLabels = [originLabel, xCorner, xyCorner, yCorner];
const firstCornerCue = 6;
const gradientCue = firstCornerCue + corners.length;

function demonstrateCorner(index: number, animate: boolean) {
  const label = cornerLabels[index];
  const [u, v] = corners[index];
  const values = displayCornerValues(u, v);
  if (!animate || !values || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    showCorners(index + 1);
    return;
  }
  const from = label.getBoundingClientRect();
  const to = values.getBoundingClientRect();
  const dx = to.left + to.width / 2 - from.left - from.width / 2;
  const dy = to.top + to.height / 2 - from.top - from.height / 2;
  const marker = document.createElement("span");
  marker.className = "corner-flight";
  marker.textContent = label.textContent;
  marker.setAttribute("aria-hidden", "true");
  marker.style.left = from.left + "px";
  marker.style.top = from.top + "px";
  marker.style.font = getComputedStyle(label).font;
  marker.style.color = getComputedStyle(label).color;
  document.body.append(marker);
  values.classList.add("awaiting-corner");
  cornerFlight = marker.animate([
    { transform: "translate(0, 0)", opacity: 1 },
    { transform: `translate(${dx}px, ${dy}px) scale(.8)`, opacity: 1, offset: .88 },
    { transform: `translate(${dx}px, ${dy}px) scale(.8)`, opacity: 0 },
  ], { duration: 1100, easing: "ease-in-out" });
  cornerFlight.oncancel = () => marker.remove();
  cornerFlight.onfinish = () => {
    marker.remove();
    values.classList.remove("awaiting-corner");
    showCorners(index + 1);
    cornerFlight = undefined;
  };
}

function showCoordinateCue(next: number) {
  const previous = coordinateCue;
  coordinateCue = Math.max(0, Math.min(gradientCue, next));
  if (previous !== coordinateCue) {
    cornerFlight?.cancel();
    cornerFlight = undefined;
    showCorners(Math.max(0, coordinateCue - firstCornerCue));
  }
  const normalized = coordinateCue === 3 || coordinateCue >= 5;
  normalizedLabel.setAttribute("aria-hidden", String(coordinateCue !== 3));
  stage.classList.toggle("with-editor", coordinateCue >= 4);
  if (coordinateCue >= 4 && previous !== coordinateCue) {
    editor.hidden = false;
    if (coordinateCue >= firstCornerCue) {
      displayEditor("uvColor");
      if (coordinateCue === gradientCue) runShader();
      else demonstrateCorner(coordinateCue - firstCornerCue, previous < coordinateCue);
    }
    else displayEditor(normalized ? "normalized" : 4);
  } else if (previous >= 4 && coordinateCue < 4) {
    editor.hidden = true;
    previewCanvas.hidden = true;
  }
  axes.classList.toggle("normalized", normalized);
  xCorner.textContent = normalized ? "(1, 0)" : "(width, 0)";
  yCorner.textContent = normalized ? "(0, 1)" : "(0, height)";
  xyCorner.textContent = normalized ? "(1, 1)" : "(width, height)";
  originLabel.setAttribute("aria-hidden", String(coordinateCue < 1));
  axes.setAttribute("aria-hidden", String(coordinateCue < 2));
}

function linkedStep() {
  if (!location.hash || location.hash === "#cover") return -1;
  if (location.hash === "#slide-5") return 5;
  if (location.hash === "#slide-4") return 4;
  if (location.hash === "#slide-3") return 3;
  return location.hash === "#slide-2" ? 2 : 0;
}
// Article embeds retain the original reveals but stay on their assigned slide.
const embed = new URLSearchParams(location.search).has("embed");
const initial = linkedStep();
const embeddedStep = embed && initial === 0 ? 1 : initial;
if (embed) document.documentElement.classList.add("embedded");
let step = embed ? embeddedStep : initial;
const questions = Array.from(document.querySelectorAll<HTMLElement>(".summary-question"));
let summaryCue = 0;

function showSummaryCue(next: number) {
  summaryCue = Math.max(0, Math.min(next, questions.length * 2 - 1));
  questions.forEach((question, index) => {
    question.hidden = index !== Math.floor(summaryCue / 2);
    question.querySelector("div")!.hidden = summaryCue !== index * 2 + 1;
  });
}

const slideHeadings = [
  { icon: "🎯", title: localize("本节课效果", "The finished effect") },
  { icon: "🎨", title: localize("着色器", "Shaders") },
  { icon: "💻", title: localize("着色器代码", "Reading the shader code") },
  { icon: "📐", title: localize("坐标", "Coordinates") },
  { icon: "💬", title: localize("小结与答疑", "Recap and questions") },
];

function showStep(next: number) {
  if (embed && next !== embeddedStep) return;
  if (step === 3 && next !== step) clearRow();
  step = Math.max(-1, Math.min(5, next));
  const cover = step === -1;
  stage.classList.toggle("cover", cover);
  const editing = step === 2 || step === 3;
  stage.classList.toggle("coordinates", step === 4);
  stage.classList.toggle("summary", step === 5);
  showSummaryCue(0);
  document.getElementById("coordinate-reference")!.hidden = !cover && step !== 5;
  showCoordinateCue(0);
  nextSlide.hidden = step !== 3;
  const heading = slideHeadings[Math.max(1, step) - 1];
  document.querySelector(".title-icon")!.textContent = heading.icon;
  document.getElementById("slide-title")!.textContent = heading.title;
  document.getElementById("board-caption")!.textContent = localize("初始屏幕", "Starting screen");
  resultFigure.setAttribute("aria-hidden", String(step !== 1));
  resultFigure.hidden = direction.hidden = cover || step >= 2;
  editor.hidden = !editing;
  back.hidden = cover;
  if (step === 2 || step === 3) displayEditor(step);
  else previewCanvas.hidden = true;
  const hash = cover ? "#cover" : "#slide-" + Math.max(1, step);
  if (location.hash !== hash) history.replaceState(null, "", hash);
}
showStep(step);
if (embed && step === 4) showCoordinateCue(2);
if (embed && step === 5) showSummaryCue(2);
window.addEventListener("hashchange", () => showStep(linkedStep()));
function advance() {
  if (step === 3 && !isGridFilled()) cueRow(1);
  else if (step === 4 && coordinateCue < gradientCue) showCoordinateCue(coordinateCue + 1);
  else if (step === 5) showSummaryCue(summaryCue + 1);
  else showStep(step + 1);
}
stage.addEventListener("click", event => {
  if (!(event.target instanceof Element) || event.target.closest(".editor")) return;
  advance();
});
nextSlide.addEventListener("click", () => showStep(4));
back.addEventListener("click", () => showStep(step - 1));
window.addEventListener("keydown", event => {
  if (event.target instanceof HTMLTextAreaElement || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.repeat) return;
  if (event.key === " " && event.target instanceof HTMLButtonElement) return;
  if (["ArrowRight", " ", "ArrowLeft"].includes(event.key)) {
    event.preventDefault();
    if (event.key !== "ArrowLeft") advance();
    else if (step === 3 && document.querySelector(".code-block[data-row]")) cueRow(-1);
    else if (step === 4 && coordinateCue > 0) showCoordinateCue(coordinateCue - 1);
    else if (step === 5 && summaryCue > 0) showSummaryCue(summaryCue - 1);
    else showStep(step - 1);
  }
});
