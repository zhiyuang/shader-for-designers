function localize(chinese: string, english: string) {
  return document.documentElement.lang === "en" ? english : chinese;
}

const stage = document.querySelector<HTMLElement>(".stage")!;
let trailHistory: { x: number; y: number; time: number }[] = [];
stage.addEventListener("pointermove", (event) => {
  const bounds = stage.getBoundingClientRect();
  const current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top, time: event.timeStamp };
  trailHistory = trailHistory.filter(point => current.time - point.time < 350);
  trailHistory.push(current);
  const middle = trailHistory.find(point => current.time - point.time <= 120) ?? current;
  for (const [prefix, point] of [["", current], ["mid-", middle], ["tail-", trailHistory[0]]] as const) {
    stage.style.setProperty("--" + prefix + "x", point.x + "px");
    stage.style.setProperty("--" + prefix + "y", point.y + "px");
  }
});
stage.addEventListener("pointerleave", () => {
  trailHistory = [];
  for (const key of ["x", "y", "mid-x", "mid-y", "tail-x", "tail-y"]) {
    stage.style.removeProperty("--" + key);
  }
});

const button = document.querySelector<HTMLButtonElement>("#fullscreen")!;
function syncFullscreen() {
  button.hidden = !document.fullscreenEnabled || Boolean(document.fullscreenElement);
}
function enterFullscreen() {
  if (document.fullscreenEnabled && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {
      button.textContent = localize("请在浏览器中打开以使用全屏", "Open in a browser to use fullscreen");
    });
  }
}
button.addEventListener("click", enterFullscreen);
document.addEventListener("fullscreenchange", syncFullscreen);
document.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "f" && !event.metaKey && !event.ctrlKey && !event.altKey &&
      !(event.target instanceof Element && event.target.closest("textarea, input, [contenteditable=true]"))) {
    enterFullscreen();
  }
});
syncFullscreen();

import hljs from "highlight.js/lib/core";
import glsl from "highlight.js/lib/languages/glsl";
import recapSource from "./course04-final.frag?raw";
import orbitSource from "./orbit.frag?raw";
import spotlightSource from "./spotlight.frag?raw";

declare function makeProgram(gl: WebGL2RenderingContext, source: string, vertexCode?: string, header?: string): WebGLProgram;
const deck = document.querySelector("main")!;
const result = document.querySelector<HTMLElement>("#result")!;
const counter = document.querySelector<HTMLElement>("#counter")!;
const previous = document.querySelector<HTMLButtonElement>("#previous")!;
const next = document.querySelector<HTMLButtonElement>("#next")!;
const canvas = result.querySelector("canvas")!;
let mouseX = 0.5;
let mouseY = 0.5;
function moveLight(event: PointerEvent) {
  const bounds = (event.currentTarget as HTMLCanvasElement).getBoundingClientRect();
  mouseX = (event.clientX - bounds.left) / bounds.width;
  mouseY = 1 - (event.clientY - bounds.top) / bounds.height;
}
canvas.addEventListener("pointermove", moveLight);
canvas.addEventListener("pointerdown", moveLight);

function createRenderer(canvas: HTMLCanvasElement, source: string, header?: string) {
  const gl = canvas.getContext("webgl2", { alpha: false });
  if (!gl) { throw new Error(localize("此演示需要 WebGL 2。", "This demo requires WebGL 2.")); }
  const oldProgram = gl.getParameter(gl.CURRENT_PROGRAM);
  const program = makeProgram(gl, source, undefined, header);
  gl.useProgram(program);
  if (oldProgram) { gl.deleteProgram(oldProgram); }
  const resolution = gl.getUniformLocation(program, "uResolution");
  const time = gl.getUniformLocation(program, "uTime");
  const mouse = gl.getUniformLocation(program, "uMouse");
  return (seconds: number) => {
    const size = Math.max(1, Math.round(canvas.getBoundingClientRect().width * window.devicePixelRatio));
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = canvas.height = size;
    }
    gl.viewport(0, 0, size, size);
    gl.uniform2f(resolution, size, size);
    gl.uniform1f(time, seconds);
    gl.uniform2f(mouse, mouseX, mouseY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
let draw: ReturnType<typeof createRenderer>;
let frame = 0;
const recap = document.querySelector<HTMLElement>("#recap")!;
const uniformSlide = document.querySelector<HTMLElement>("#uniform")!;
const uniformValues = uniformSlide.querySelectorAll("[data-time]");
const uniformCaption = uniformSlide.querySelector("figcaption")!;
let uniformClockRunning = false;
function showUniformDraw(running: boolean) {
  cancelAnimationFrame(frame);
  uniformClockRunning = running;
  uniformCaption.textContent = running
    ? localize("每帧绘制前更新 uTime，同一帧的所有片元都读到相同的时间。", "Update uTime before each frame. All fragments in that frame read the same time.")
    : localize("本次绘制：程序把时间设为 1.00 秒。", "For this draw, the program sets the time to 1.00 second.");
  const start = performance.now();
  function update(now: number) {
    const seconds = (1 + (now - start) / 1000).toFixed(2);
    uniformValues.forEach(value => { value.textContent = seconds; });
    if (running) { frame = requestAnimationFrame(update); }
  }
  update(start);
}
hljs.registerLanguage("glsl", glsl);

const recapEditor = recap.querySelector("textarea")!;
const uniformDeclarations = "uniform float uTime;\nuniform vec2 uMouse;\n\n";
declare const fragmentHeader: string;
const explicitUniformHeader = fragmentHeader.replace("uniform float uTime;", "").replace("uniform vec2 uMouse;", "");
let recapStage = 0;
const recapDrafts = [recapSource.trimEnd()];

const recapCanvas = recap.querySelector("canvas")!;
recapCanvas.addEventListener("pointermove", moveLight);
recapCanvas.addEventListener("pointerdown", moveLight);

function setupEditor(slide: HTMLElement) {
  const preview = slide.querySelector("canvas")!;
  const input = slide.querySelector("textarea")!;
  const code = slide.querySelector("code")!;
  const message = slide.querySelector(".code-panel output")!;
  function highlight() {
    code.innerHTML = hljs.highlight(input.value, { language: "glsl" }).value + "\n";
  }
  highlight();
  input.addEventListener("input", highlight);
  input.addEventListener("scroll", () => {
    code.style.top = -input.scrollTop + "px";
    code.style.left = -input.scrollLeft + "px";
  });
  let draw: ReturnType<typeof createRenderer> | undefined;
  let startedAt: number | undefined;
  function refresh() {
    draw?.(startedAt === undefined ? 0 : (performance.now() - startedAt) / 1000);
  }
  function resetPreview() {
    cancelAnimationFrame(frame);
    startedAt = undefined;
    draw = createRenderer(preview, recapSource);
    refresh();
    message.textContent = "";
    recap.querySelector("figcaption")!.textContent = localize("径向渐变与羽化", "Radial gradient and feathered edge");
  }
  function run() {
    try {
      draw = createRenderer(preview, input.value, recapStage > 0 ? explicitUniformHeader : undefined);
      cancelAnimationFrame(frame);
      startedAt = performance.now();
      message.textContent = "";
      if (recapStage === 2) {
        recap.querySelector("figcaption")!.textContent = localize("鼠标控制圆心，时间控制半径", "The mouse sets the center. Time changes the radius.");
      }
      function animate() {
        refresh();
        frame = requestAnimationFrame(animate);
      }
      animate();
    } catch (error) {
      message.textContent = String(error);
    }
  }
  slide.querySelector("button")!.addEventListener("click", run);
  new ResizeObserver(() => {
    if (!slide.hidden) { refresh(); }
  }).observe(preview);
  return { resetPreview };
}
recapEditor.value = recapDrafts[0];
const recapPanel = setupEditor(recap);
function setRecapStage(stage: number) {
  if (stage === recapStage) { return; }
  if (recapDrafts[recapStage] !== recapEditor.value) {
    recapDrafts.splice(recapStage + 1);
    recapDrafts[recapStage] = recapEditor.value;
  }
  if (stage === 1) { recapDrafts[1] ??= uniformDeclarations + recapDrafts[0]; }
  if (stage === 2) {
    recapDrafts[2] ??= recapDrafts[1]
      .replace(/(vec2\s+center\s*=)[^;]+;/, "$1 uMouse;")
      .replace(/(float\s+radius\s*=)[^;]+;/, "$1 0.42 + 0.05 * sin(uTime);");
    mouseX = mouseY = 0.5;

  }
  const steppingBack = stage < recapStage;
  recapStage = stage;
  recapEditor.value = recapDrafts[stage];
  recap.classList.toggle("show-uniforms", stage === 1);
  recap.classList.toggle("use-uniforms", stage === 2);

  recapEditor.scrollTop = recapEditor.scrollLeft = 0;
  recapEditor.dispatchEvent(new Event("input"));
  if (steppingBack) { recapPanel.resetPreview(); }
}
const inputs = document.querySelector<HTMLElement>("#inputs")!;
const ticks = Array.from(inputs.querySelectorAll(".timeline li"));
const mouseField = inputs.querySelector<HTMLElement>("#mouse-field")!;
const crosshair = inputs.querySelector<HTMLElement>("#mouse-crosshair")!;
const coordinates = inputs.querySelector<HTMLElement>("#coordinates")!;
function setMousePosition(x: number, y: number) {
  crosshair.style.left = x * 100 + "%";
  crosshair.style.top = (1 - y) * 100 + "%";
  coordinates.textContent = "(" + x.toFixed(2) + ", " + y.toFixed(2) + ")";
}
function trackMouse(event: PointerEvent) {
  const bounds = mouseField.getBoundingClientRect();
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  setMousePosition(clamp((event.clientX - bounds.left) / bounds.width),
    clamp(1 - (event.clientY - bounds.top) / bounds.height));
}
mouseField.addEventListener("pointermove", trackMouse);
mouseField.addEventListener("pointerdown", trackMouse);
function startInputDemo() {
  setMousePosition(0.5, 0.5);
  const start = performance.now();
  function tick(now: number) {
    const active = Math.floor((now - start) / 800) % ticks.length;
    ticks.forEach((tick, index) => tick.classList.toggle("active", index === active));
    frame = requestAnimationFrame(tick);
  }
  tick(start);
}
const sine = document.querySelector<HTMLElement>("#sine")!;
const phase = sine.querySelector("input")!;
const effect = sine.querySelector<HTMLElement>("#sine-effect")!;
const expression = effect.querySelector("textarea")!;
const sineCanvas = effect.querySelector("canvas")!;
const marker = sine.querySelector("#sample")!;
const tau = 2 * Math.PI;
function plotWave(selector: string, fn: (angle: number) => number) {
  const points = Array.from({ length: 161 }, (_, i) =>
    (40 + 2 * i) + "," + (135 - 75 * fn(tau * i / 160)));
  sine.querySelector(selector)!.setAttribute("points", points.join(" "));
}
plotWave("#wave", Math.sin);
plotWave("#cos-wave", Math.cos);
const cosineMarker = sine.querySelector("#cos-sample")!;
let drawSine: ReturnType<typeof createRenderer> | undefined;
function updatePhase() {
  const fraction = phase.valueAsNumber / 400;
  const angle = tau * fraction;
  const value = Math.sin(angle);
  marker.setAttribute("cx", String(40 + 320 * fraction));
  marker.setAttribute("cy", String(135 - 75 * value));
  cosineMarker.setAttribute("cx", String(40 + 320 * fraction));
  cosineMarker.setAttribute("cy", String(135 - 75 * Math.cos(angle)));
  sine.querySelector("#sine-value")!.textContent =
    "x = " + (fraction * 2).toFixed(2) + "π　 sin = " + Number(value.toFixed(2)).toFixed(2) + "　 cos = " + Number(Math.cos(angle).toFixed(2)).toFixed(2);
  if (!effect.hidden) { drawSine?.(angle); }
}
function runSine() {
  try {
    const source = recapSource.replace("float radius = 0.42;", () => expression.value);
    drawSine = createRenderer(sineCanvas, source);
    effect.querySelector("output")!.textContent = "";
    updatePhase();
  } catch (error) { effect.querySelector("output")!.textContent = String(error); }
}
function highlightSine() {
  effect.querySelector("code")!.innerHTML = hljs.highlight(expression.value, { language: "glsl" }).value;
}
expression.addEventListener("input", highlightSine);
expression.addEventListener("scroll", () => {
  const code = effect.querySelector("code")!;
  code.style.left = -expression.scrollLeft + "px";
  code.style.top = -expression.scrollTop + "px";
});
highlightSine();
phase.addEventListener("input", updatePhase);
effect.querySelector("button")!.addEventListener("click", runSine);
function revealSine(show: boolean) {
  effect.hidden = !show;
  sine.querySelector<HTMLElement>("#sine-intro")!.hidden = show;
  if (show && !drawSine) { runSine(); } else { updatePhase(); }
}
new ResizeObserver(() => { if (!sine.hidden && !effect.hidden) { updatePhase(); } }).observe(sineCanvas);
const summary = document.querySelector<HTMLElement>("#summary")!;
let drawOrbit: ReturnType<typeof createRenderer>;
const views = ["cover", "result", "inputs", "uniform", "recap", "sine", "summary"];
const labels = [localize("第五集封面", "Lesson 5 cover"), localize("第五集最终效果", "Lesson 5 preview"), localize("时间与鼠标位置", "Time and mouse position"), localize("用 uniform 传值", "Passing a uniform"), localize("Shader 里使用 Uniform", "Using uniforms in the shader"), localize("sin() 与 cos() 的周期变化", "How sin() and cos() repeat"), localize("小结", "Recap")];
const embedded = new URLSearchParams(location.search).has("embed");
const initialSlide = Math.min(Number(/^#slide-(\d+)$/.exec(location.hash)?.[1] ?? 0), views.length - 1);
document.documentElement.classList.toggle("embedded", embedded);
let index = 0;
function showSlide(target: number) {
  if (target < 0 || target >= views.length || target === index) { return; }
  index = target;
  deck.dataset.view = views[index];
  deck.setAttribute("aria-label", labels[index]);
  result.hidden = index !== 1;
  inputs.hidden = index !== 2;
  uniformSlide.hidden = index !== 3;
  recap.hidden = index !== 4;
  sine.hidden = index !== 5;
  summary.hidden = index !== 6;
  if (!sine.hidden) { phase.value = "100"; revealSine(false); }
  counter.hidden = previous.hidden = index === 0;
  counter.textContent = String(index).padStart(2, "0") + "/" + String(views.length - 1).padStart(2, "0");
  next.hidden = index === views.length - 1;
  cancelAnimationFrame(frame);
  if (!inputs.hidden) { startInputDemo(); }
  if (!recap.hidden) {
    if (recapStage === 0) { recapPanel.resetPreview(); } else { setRecapStage(0); }
  }
  if (!uniformSlide.hidden) { showUniformDraw(false); }
  if (!result.hidden || !summary.hidden) {
    mouseX = mouseY = 0.5;
    try {
      const render = summary.hidden
        ? (draw ??= createRenderer(canvas, spotlightSource))
        : (drawOrbit ??= createRenderer(summary.querySelector("canvas")!, orbitSource));
      const start = performance.now();
      function animate(now: number) {
        render((now - start) / 1000);
        frame = requestAnimationFrame(animate);
      }
      animate(start);
    } catch (error) {
      (summary.hidden ? result : summary).querySelector("output")!.textContent = String(error);
    }
  }
}
function step(direction: number) {
  if (!recap.hidden && recapStage + direction >= 0 && recapStage + direction <= 2) {
    setRecapStage(recapStage + direction);
    return;
  }
  if (!uniformSlide.hidden && uniformClockRunning !== (direction > 0)) {
    showUniformDraw(direction > 0);
    return;
  }
  if (!sine.hidden && effect.hidden === (direction > 0)) {
    revealSine(direction > 0);
    return;
  }
  if (embedded) { return; }
  const fromSummary = !summary.hidden;
  const fromSine = !sine.hidden;
  const fromRecap = !recap.hidden;
  showSlide(index + direction);
  if (fromSummary && direction < 0) { revealSine(true); }
  if (fromSine && direction < 0) { setRecapStage(1); setRecapStage(2); }
  if (fromRecap && direction < 0) { showUniformDraw(true); }
}
next.addEventListener("click", () => showSlide(index + 1));
previous.addEventListener("click", () => showSlide(index - 1));
deck.addEventListener("click", (event) => {
  if (event.target instanceof Element && event.target.closest("canvas, .code-panel pre, button, #mouse-field, label, input, textarea")) { return; }
  step(1);
});
document.addEventListener("keydown", (event) => {
  if (event.target instanceof Element && event.target.closest("button, input, textarea, [contenteditable=true]")) { return; }
  if (["ArrowRight", "ArrowLeft", " "].includes(event.key)) {
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }
});

showSlide(initialSlide);
