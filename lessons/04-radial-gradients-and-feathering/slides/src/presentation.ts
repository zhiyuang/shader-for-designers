import finalShader from "./final.frag?raw";
import hljs from "highlight.js/lib/core";
import glsl from "highlight.js/lib/languages/glsl";

declare function makeProgram(gl: WebGL2RenderingContext, source: string): WebGLProgram;
hljs.registerLanguage("glsl", glsl);

const stage = document.querySelector("main")!;
const back = document.querySelector<HTMLButtonElement>("#back")!;
const next = document.querySelector<HTMLButtonElement>("#next-slide")!;
const counter = document.querySelector<HTMLOutputElement>("#slide-counter")!;
let step = 0;

const slides = Array.from(document.querySelectorAll<HTMLElement>(".function-slide"));
const radialSource = document.querySelector<HTMLTextAreaElement>("#radial-slide textarea")!.defaultValue;

document.querySelector<HTMLTextAreaElement>("#final-slide textarea")!.defaultValue = finalShader.trim();

function setupEditor(panel: HTMLElement, sourceFor: (value: string) => string) {
  const canvas = panel.querySelector("canvas")!;
  const input = panel.querySelector("textarea")!;
  const code = panel.querySelector<HTMLElement>("pre code")!;
  function highlight() {
    code.innerHTML = hljs.highlight(input.value, { language: "glsl" }).value + "\n";
    code.parentElement!.classList.toggle("cue", input.value === input.defaultValue);
  }
  input.addEventListener("input", highlight);
  input.addEventListener("scroll", () => {
    code.style.left = -input.scrollLeft + "px";
    code.style.top = -input.scrollTop + "px";
  });
  highlight();

  function render() {
    const error = panel.querySelector<HTMLOutputElement>(".error")!;
    try {
      const gl = canvas.getContext("webgl2");
      if (!gl) throw new Error((document.documentElement.lang === "en" ? "This demo requires WebGL 2." : "当前浏览器无法使用 WebGL 2。"));
      const program = makeProgram(gl, sourceFor(input.value));
      canvas.width = canvas.height = Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.uniform2f(gl.getUniformLocation(program, "uResolution"), canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(null);
      gl.deleteProgram(program);
      error.value = "";
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : String(reason);
    }
  }

  const runButton = panel.querySelector(".run");
  if (runButton) {
    runButton.addEventListener("click", render);
  } else {
    input.addEventListener("input", render);
  }
  return render;
}

function setupDemo(slide: HTMLElement) {
  const canvas = slide.querySelector("canvas")!;
  const controls = slide.querySelector<HTMLElement>(".demo-controls")!;
  const read = (id: string) => controls.querySelector<HTMLInputElement>("#demo-" + id)!.valueAsNumber;
  const source = "uniform float uRadius, uGradientRange, uFeather;\n" + finalShader
    .replace("radius = 0.42", "radius = uRadius")
    .replace("d / radius", "d / (radius * uGradientRange)")
    .replace("feather = 0.15", "feather = uFeather");
  let program: WebGLProgram | undefined;

  function draw() {
    const error = slide.querySelector<HTMLOutputElement>(".error")!;
    try {
      const gl = canvas.getContext("webgl2");
      if (!gl) throw new Error((document.documentElement.lang === "en" ? "This demo requires WebGL 2." : "当前浏览器无法使用 WebGL 2。"));
      program ??= makeProgram(gl, source);
      const size = Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio));
      if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
      gl.viewport(0, 0, size, size);
      gl.useProgram(program);
      gl.uniform2f(gl.getUniformLocation(program, "uResolution"), size, size);
      gl.uniform1f(gl.getUniformLocation(program, "uRadius"), read("radius"));
      gl.uniform1f(gl.getUniformLocation(program, "uGradientRange"), read("gradient-range") / 100);
      gl.uniform1f(gl.getUniformLocation(program, "uFeather"), read("feather"));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      error.value = "";
    } catch (reason) {
      error.value = reason instanceof Error ? reason.message : String(reason);
    }
  }
  controls.addEventListener("input", event => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    controls.querySelector<HTMLOutputElement>(`output[for="${input.id}"]`)!.value =
      input.id === "demo-gradient-range" ? input.value + "%" : input.valueAsNumber.toFixed(2);
    draw();
  });
  return draw;
}

const updateSlides = slides.map(slide => {
  const previews = Array.from(slide.querySelectorAll<HTMLElement>(".gradient-preview"));
  const renderers = previews.map(preview => setupEditor(preview, expression =>
    radialSource.replace("clamp(d / radius, 0.0, 1.0)", () => expression)
  ));
  if (slide.id === "demo-slide") renderers.push(setupDemo(slide));
  if (!previews.length && slide.querySelector("textarea")) {
    renderers.push(setupEditor(slide, source => source));
  }
  return (visible: boolean) => {
    slide.hidden = !visible;
    if (visible) renderers.forEach(render => render());
  };
});

const match = /^#slide-(\d+)$/.exec(location.hash);
const initialPage = Math.min(Number(match?.[1] ?? 0), slides.length);
const embedded = new URLSearchParams(location.search).has("embed");
document.documentElement.classList.toggle("embedded", embedded);
function showStep(target: number) {
  if (embedded && target !== initialPage) return;
  step = Math.max(0, Math.min(slides.length, target));
  const page = step;
  stage.dataset.view = page ? "lesson" : "cover";
  back.hidden = counter.hidden = page === 0;
  next.hidden = page === slides.length;
  counter.value = String(page).padStart(2, "0") + "/" + String(slides.length).padStart(2, "0");
  stage.setAttribute("aria-label", page ? slides[page - 1].querySelector("h2")!.textContent! : (document.documentElement.lang === "en" ? "Lesson 4 cover" : "第四集封面"));
  updateSlides.forEach((update, index) => update(index + 1 === page));
}
next.addEventListener("click", () => showStep(step + 1));
back.addEventListener("click", () => showStep(step - 1));
stage.addEventListener("click", event => {
  if (event.target instanceof Element && !event.target.closest("pre, button, .demo-controls")) showStep(step + 1);
});
showStep(initialPage);
const button = document.querySelector<HTMLButtonElement>("#fullscreen")!;
function syncFullscreen() {
  button.hidden = !document.fullscreenEnabled || Boolean(document.fullscreenElement);
}
function enterFullscreen() {
  if (document.fullscreenEnabled && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {
      button.textContent = (document.documentElement.lang === "en" ? "Open in a browser to use fullscreen" : "请在浏览器中打开以使用全屏");
    });
  }
}
button.addEventListener("click", enterFullscreen);
document.addEventListener("fullscreenchange", syncFullscreen);
document.addEventListener("keydown", event => {
  if (event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLInputElement || event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
  if (!(event.target instanceof HTMLButtonElement) && ["ArrowLeft", "ArrowRight", " "].includes(event.key)) {
    event.preventDefault();
    showStep(step + (event.key === "ArrowLeft" ? -1 : 1));
  }
  if (event.key.toLowerCase() === "f" && !event.repeat && !event.metaKey && !event.ctrlKey && !event.altKey) enterFullscreen();
});
syncFullscreen();
