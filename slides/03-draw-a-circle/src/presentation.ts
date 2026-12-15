function localize(chinese: string, english: string) {
  return document.documentElement.lang === "en" ? english : chinese;
}

import hljs from "highlight.js/lib/core";
import glsl from "highlight.js/lib/languages/glsl";

hljs.registerLanguage("glsl", glsl);
declare function makeProgram(gl: WebGL2RenderingContext, source: string): WebGLProgram;

function drawShader(preview: HTMLCanvasElement, source: string) {
  const gl = preview.getContext("webgl2");
  if (!gl) throw new Error(localize("当前浏览器无法使用 WebGL 2。", "This browser does not support WebGL 2."));
  const program = makeProgram(gl, source);
  const size = Math.max(1, Math.round(preview.clientWidth * devicePixelRatio));
  preview.width = preview.height = size;
  gl.useProgram(program);
  gl.viewport(0, 0, size, size);
  gl.uniform2f(gl.getUniformLocation(program, "uResolution"), size, size);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.useProgram(null);
  gl.deleteProgram(program);
}

document.querySelectorAll<HTMLElement>("section:has(.shader-source)").forEach(section => {
  const code = section.querySelector("code")!;
  const preview = section.querySelector("canvas")!;
  const caption = section.querySelector("figcaption")!;
  const errorOutput = section.querySelector("output")!;
  if (code.children.length) {
    for (const chunk of Array.from(code.children)) {
      chunk.innerHTML = hljs.highlight(chunk.textContent!, { language: "glsl" }).value;
    }
  } else {
    hljs.highlightElement(code);
  }
  section.querySelector("button")!.addEventListener("click", event => {
    event.stopPropagation();
    try {
      drawShader(preview, section.querySelector("textarea")!.value);
      if (section.hasAttribute("data-solution")) section.setAttribute("data-solution-rendered", "");
      caption.textContent = localize("渲染结果", "Rendered result");
      errorOutput.textContent = "";
    } catch (error) {
      errorOutput.textContent = error instanceof Error ? error.message : String(error);
    }
  });
});

const stage = document.querySelector("main")!;
const resultSlide = document.getElementById("result-slide")!;
const normalizeSlide = document.getElementById("normalize-slide")!;
const circleSlide = document.getElementById("circle-slide")!;
const circleTitle = document.getElementById("circle-title")!;
const lengthSlide = document.getElementById("length-slide")!;
const functionSlides = document.querySelectorAll<HTMLElement>(".function-slide");
document.querySelectorAll<HTMLElement>(".length-explanation pre code").forEach(code => hljs.highlightElement(code));
// Keep the authored reveal markup intact, with a session draft for each starter.
const codeEditors = Array.from(document.querySelectorAll<HTMLElement>("pre > code"), original => {
  const panel = original.parentElement!;
  const draft = document.createElement("code");
  const input = document.createElement("textarea");
  input.wrap = "off";
  input.spellcheck = false;
  input.autocapitalize = "off";
  input.setAttribute("aria-label", localize("编辑 GLSL 代码", "Edit GLSL code"));
  original.setAttribute("aria-hidden", "true");
  draft.setAttribute("aria-hidden", "true");
  draft.hidden = true;
  panel.append(draft, input);
  const drafts = new Map<string, string>();
  let starter = "";

  function displayDraft() {
    const changed = input.value !== starter;
    original.hidden = changed;
    draft.hidden = !changed;
    panel.classList.toggle("has-draft", changed);
    if (changed) draft.innerHTML = hljs.highlight(input.value, { language: "glsl" }).value + "\n";
  }
  input.addEventListener("input", () => {
    if (input.value === starter) drafts.delete(starter);
    else drafts.set(starter, input.value);
    displayDraft();
  });
  input.addEventListener("scroll", () => {
    for (const layer of [original, draft]) {
      layer.style.left = -input.scrollLeft + "px";
      layer.style.top = -input.scrollTop + "px";
    }
  });
  panel.addEventListener("click", event => event.stopPropagation());
  return () => {
    if (!panel.getClientRects().length || getComputedStyle(panel).visibility === "hidden") return;
    original.hidden = false;
    starter = original.innerText;
    input.value = drafts.get(starter) ?? starter;
    displayDraft();
  };
});

const maskSlide = document.getElementById("mask-slide")!;
const distanceQuestion = document.getElementById("distance-question")!;
const views = ["cover", "glow", "breakdown", "normalize", "circle", "construction", "parameters", "question", "length", "measure", "distance", "solution", "mix", "step", "stepMask", "blend", "blendMask", "playground", "summary"] as const;
const slideStarts = [0, 1, 3, 4, 8, 10, 12, 13, 15, 17, 18];
const slideCounter = document.querySelector<HTMLOutputElement>("#slide-counter")!;
const back = document.querySelector<HTMLButtonElement>("#back")!;
const next = document.querySelector<HTMLButtonElement>("#next-slide")!;
const match = /^#slide-(\d+)$/.exec(location.hash);
const initialSlide = Math.min(Number(match?.[1] ?? 0), slideStarts.length - 1);
const embedded = new URLSearchParams(location.search).has("embed");
document.documentElement.classList.toggle("embedded", embedded);
let step = 0;
let slide = 0;

function showStep(target: number) {
  const first = embedded ? slideStarts[initialSlide] : 0;
  const end = embedded ? (slideStarts[initialSlide + 1] ?? views.length) : views.length;
  step = Math.max(first, Math.min(target, end - 1));
  slide = slideStarts.filter(start => start <= step).length - 1;
  slideCounter.hidden = slide === 0;
  slideCounter.value = String(slide).padStart(2, "0") + "/" + String(slideStarts.length - 1).padStart(2, "0");
  back.hidden = slide === 0;
  next.hidden = slide === slideStarts.length - 1;
  const showQuestion = views[step] === "question";
  const measuring = views[step] === "measure";
  lengthSlide.toggleAttribute("data-measuring", measuring);
  const solution = views[step] === "solution";
  if (!solution && circleSlide.hasAttribute("data-solution-rendered")) {
    circleSlide.removeAttribute("data-solution-rendered");
    const canvas = circleSlide.querySelector("canvas")!;
    canvas.width = canvas.width;
    circleSlide.querySelector("figcaption")!.textContent = localize("UV 坐标", "UV coordinates");
  }
  circleSlide.toggleAttribute("data-solution", solution);
  const showStepMask = views[step] === "stepMask";
  stage.toggleAttribute("data-step-mask", showStepMask);
  const showBlendMask = views[step] === "blendMask";
  stage.toggleAttribute("data-blend-mask", showBlendMask);
  const playground = views[step] === "playground";
  const view = playground ? "mix" : showBlendMask ? "blend" : showStepMask ? "step" : solution ? "distance" : showQuestion ? "parameters" : measuring ? "length" : views[step];
  distanceQuestion.hidden = !showQuestion;
  stage.dataset.view = view;
  const onMaskSlide = view === "mix";
  const enteringMaskSlide = onMaskSlide && maskSlide.hidden;
  maskSlide.hidden = !onMaskSlide;
  if (onMaskSlide) maskSlide.querySelector("h2")!.textContent = playground ? "Playground" : localize("用 step 和 mix 画圆", "Drawing a circle with step() and mix()");
  const onCircleSlide = view === "circle" || view === "construction" || view === "parameters" || view === "distance";
  const circleHeading = view === "distance" ? localize("计算像素到圆心的距离", "From the pixel to the center") : localize("怎样画一个圆", "Defining the circle");
  circleTitle.querySelector(".heading-text")!.textContent = circleHeading;
  resultSlide.hidden = view !== "glow" && view !== "breakdown";
  lengthSlide.hidden = view !== "length";
  circleSlide.hidden = !onCircleSlide;
  normalizeSlide.hidden = view !== "normalize";
  for (const section of functionSlides) section.hidden = section.id !== view + "-slide";
  for (const syncEditor of codeEditors) syncEditor();
  if (enteringMaskSlide) maskSlide.querySelector("button")!.click();
  const visibleTitle = stage.querySelector("section:not([hidden]) h2");
  stage.setAttribute("aria-label", visibleTitle?.textContent ?? localize("第三集封面", "Lesson 3 cover"));
}

const blendFactor = document.querySelector<HTMLInputElement>("#blend-factor")!;
const blendBoard = document.querySelector<HTMLElement>(".blend-board")!;
const blendReading = document.querySelector<HTMLOutputElement>("#blend-reading")!;
blendFactor.addEventListener("input", () => {
  const t = blendFactor.valueAsNumber;
  blendBoard.style.setProperty("--plum-weight", `${t * 100}%`);
  blendReading.value = `t = ${t.toFixed(2)}`;
});
blendFactor.addEventListener("click", event => event.stopPropagation());

back.addEventListener("click", () => showStep(slideStarts[slide - 1]));
next.addEventListener("click", () => showStep(slideStarts[slide + 1]));
stage.addEventListener("click", () => showStep(step + 1));
const fullscreenButton = document.querySelector<HTMLButtonElement>("#fullscreen")!;
fullscreenButton.hidden = !document.fullscreenEnabled;
async function enterFullscreen() {
  try {
    await document.documentElement.requestFullscreen();
  } catch {
    fullscreenButton.textContent = localize("请在浏览器中打开以使用全屏", "Open in a browser to use fullscreen");
  }
}
fullscreenButton.addEventListener("click", enterFullscreen);
document.addEventListener("fullscreenchange", () => {
  fullscreenButton.hidden = !!document.fullscreenElement || !document.fullscreenEnabled;
  fullscreenButton.textContent = localize("全屏", "Fullscreen");
});

showStep(slideStarts[initialSlide]);
document.addEventListener("keydown", async (event) => {
  if (event.target instanceof HTMLTextAreaElement || event.target === blendFactor || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
  if (["ArrowRight", " ", "ArrowLeft"].includes(event.key)) {
    if (event.key === " " && event.target instanceof HTMLButtonElement) return;
    event.preventDefault();
    showStep(step + (event.key === "ArrowLeft" ? -1 : 1));
  } else if (event.key.toLowerCase() === "f" && document.fullscreenEnabled && !document.fullscreenElement) {
    event.preventDefault();
    await enterFullscreen();
  }
});
