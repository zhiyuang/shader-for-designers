import grain from "./grain.frag?raw";
import gradient from "./gradient.frag?raw";
import randomGray from "./random.frag?raw";
import hljs from "highlight.js/lib/core";
import glsl from "highlight.js/lib/languages/glsl";

declare const fragmentHeader: string;
hljs.registerLanguage("glsl", glsl);

const localize = (zh: string, en: string) => document.documentElement.lang === "en" ? en : zh;
const embedded = new URLSearchParams(location.search).has("embed");
document.documentElement.classList.toggle("embedded", embedded);
const exporting = new URLSearchParams(location.search).has("export");
const button = document.querySelector<HTMLButtonElement>("#fullscreen")!;
function syncFullscreen() {
  button.hidden = exporting || !document.fullscreenEnabled || Boolean(document.fullscreenElement);
}
function enterFullscreen() {
  if (!embedded && document.fullscreenEnabled && !document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {
      button.textContent = localize("请在浏览器中打开以使用全屏", "Open in a browser for fullscreen");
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


declare function makeProgram(gl: WebGL2RenderingContext, source: string, vertexCode?: string, header?: string): WebGLProgram;

const deck = document.querySelector("main")!;
const slides = Array.from(deck.querySelectorAll("section"));
const numbered = /^#slide-(\d+)$/.exec(location.hash);
const initial = numbered ? Number(numbered[1]) : slides.findIndex(slide => "#" + slide.id === location.hash);
const start = slides[initial] ? initial : 0;

// Each article iframe needs only its own WebGL context.
function contextFor(canvas: HTMLCanvasElement) {
  if (embedded && !slides[start].contains(canvas)) return null;
  return canvas.getContext("webgl2");
}

const canvas = document.querySelector<HTMLCanvasElement>("#result canvas")!;
const caption = document.querySelector("figcaption")!;
const gl = contextFor(canvas);
if (gl) {
  const program = makeProgram(gl, grain);
  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const mouse = uniform("uMouse");
  const strength = uniform("uControl");
  const resolution = uniform("uResolution");
  const ratio = uniform("uPixelRatio");
  gl.uniform1f(uniform("uGrainSize"), 1);

  let x = 0.13, y = 0.14;
  let comparing = false;
  function draw(context: WebGL2RenderingContext) {
    const width = canvas.clientWidth;
    if (!width) return;
    const size = Math.round(width * devicePixelRatio);
    if (canvas.width !== size) canvas.width = canvas.height = size;
    context.viewport(0, 0, size, size);
    context.uniform2f(resolution, size, size);
    context.uniform1f(ratio, size / width);
    context.uniform2f(mouse, x * size, y * size);
    context.uniform1f(strength, comparing ? 0 : 0.21);
    context.drawArrays(context.TRIANGLES, 0, 3);
  }
  new ResizeObserver(() => draw(gl)).observe(canvas);
  canvas.addEventListener("pointermove", event => {
    if (comparing || !event.isPrimary) return;
    const rect = canvas.getBoundingClientRect();
    x = (event.clientX - rect.left) / rect.width;
    y = (rect.bottom - event.clientY) / rect.height;
    draw(gl);
  });
  canvas.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    comparing = true;
    draw(gl);
  });
  canvas.addEventListener("lostpointercapture", () => {
    comparing = false;
    draw(gl);
  });
} else if (!embedded || slides[start].contains(canvas)) {
  canvas.replaceWith(document.querySelector("#cover img")!.cloneNode());
  caption.textContent = localize("当前浏览器不支持 WebGL 2，已显示静态预览。", "WebGL 2 is unavailable. Showing a static preview.");
}

function setupEditor(id: string, source: string, cue: string, wrap = (code: string) => code) {
  const slide = document.getElementById(id)!;
  const preview = slide.querySelector("canvas")!;
  const editor = slide.querySelector("textarea")!;
  const panel = slide.querySelector("pre")!;
  const code = slide.querySelector("code")!;
  const status = slide.querySelector<HTMLOutputElement>(".code-panel output")!;
  const gl = contextFor(preview);
  const header = fragmentHeader.replace("uniform vec2 uMouse;", "");
  let program: WebGLProgram | undefined;
  const sliders = slide.querySelectorAll<HTMLInputElement>("input[type=range]");
  const pixelLabel = slide.querySelector(".pixel-output span");
  function draw() {
    if (!gl || !program) return;
    for (const slider of sliders) {
      gl.uniform1f(gl.getUniformLocation(program, slider.dataset.uniform ?? "uControl"), slider.valueAsNumber);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (pixelLabel) {
      const pixel = new Uint8Array(4);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      pixelLabel.textContent =
        localize("像素 RGB  (", "Pixel RGB  (") + pixel.slice(0, 3).join(", ") + ")";
    }
  }
  function run() {
    try {
      if (embedded && slide !== slides[start]) return;
      if (!gl) throw new Error(localize("此演示需要 WebGL 2。", "This demo requires WebGL 2."));
      const next = makeProgram(gl, wrap(editor.value), undefined, header);
      gl.useProgram(next);
      if (program) gl.deleteProgram(program);
      program = next;
      gl.uniform2f(gl.getUniformLocation(program, "uResolution"), preview.width, preview.height);
      draw();
      status.textContent = "";
    } catch (error) {
      status.textContent = String(error);
    }
  }
  function highlight() {
    code.innerHTML = hljs.highlight(editor.value, { language: "glsl" }).value + "\n";
    panel.classList.toggle("cue", editor.value === source);
  }
  editor.value = source;
  panel.style.setProperty("--row", String(source.split("\n").findIndex(line => line.includes(cue))));
  editor.addEventListener("input", highlight);
  editor.addEventListener("scroll", () => {
    panel.style.setProperty("--scroll-y", editor.scrollTop + "px");
    code.style.top = -editor.scrollTop + "px";
    code.style.left = -editor.scrollLeft + "px";
  });
  if (["random", "overlay", "strength", "size"].includes(id)) {
    // Keep one independent sample per display pixel as the deck resizes.
    new ResizeObserver(() => {
      if (!gl || !program || !preview.clientWidth) return;
      const size = Math.round(preview.clientWidth * devicePixelRatio);
      if (preview.width !== size) preview.width = preview.height = size;
      gl.viewport(0, 0, size, size);
      gl.uniform2f(gl.getUniformLocation(program, "uResolution"), size, size);
      draw();
    }).observe(preview);
  }
  for (const slider of sliders) {
    const reading = slide.querySelector<HTMLOutputElement>(`output[for="${slider.id}"]`);
    slider.addEventListener("input", () => {
      if (reading) reading.value = slider.dataset.uniform === "grainSize" ? slider.value + " px" : slider.valueAsNumber.toFixed(2);
      draw();
    });
  }
  preview.addEventListener("webglcontextrestored", run);
  slide.querySelector("button")!.addEventListener("click", run);
  highlight();
  run();
  function setCue(line: string, rows = 1) {
    panel.style.setProperty("--row", String(source.split("\n").findIndex(text => text.includes(line))));
    panel.style.setProperty("--rows", String(rows));
  }
  function replaceSource(next: string, draft: string) {
    source = next;
    editor.value = draft;
    editor.scrollTop = editor.scrollLeft = 0;
    highlight();
    run();
  }
  return { setCue, replaceSource, editor };
}
setupEditor("gradient", gradient, "length(");
const { setCue: randomCue } = setupEditor("random", randomGray, "float gray = hash(");

// Compose the full editable shader from slides 02 and 03.
const hashHelper = randomGray.slice(0, randomGray.indexOf("void main"));
const overlaySlide = document.getElementById("overlay")!;
const overlayCaption = overlaySlide.querySelector("figcaption")!;
const rawCaption = overlayCaption.textContent;
const rawOverlay = gradient.trimEnd()
  .replace("void main", hashHelper + "void main")
  .replace("  outColor =", "\n  float gray = hash(gl_FragCoord.xy);\n  color += gray;\n  outColor =");
const overlaySources = [rawOverlay, rawOverlay.replace("color += gray;", "color += gray - 0.5;")];
const overlayDrafts = [...overlaySources];
const overlay = setupEditor("overlay", rawOverlay, "color +=");
let overlayStep = 0;
function showOverlay(centered: boolean) {
  const step = centered ? 1 : 0;
  if (overlayStep !== step) {
    overlayDrafts[overlayStep] = overlay.editor.value;
    overlayStep = step;
    overlay.replaceSource(overlaySources[step], overlayDrafts[step]);
  }
  overlay.setCue("color +=");
  overlayCaption.textContent = centered ? localize("减去 0.5，噪点就有明有暗了。", "Subtract 0.5 to get both light and dark grain.") : rawCaption;
}

const strengthSource = "uniform float strength;\n\n" + overlaySources[1]
  .replace("color += gray - 0.5;", "color += (gray - 0.5) * strength;");
setupEditor("strength", strengthSource, "color +=");

const sizeSource = strengthSource
  .replace("uniform float strength;", "uniform float strength;\nuniform float grainSize;")
  .replace("  float gray = hash(gl_FragCoord.xy);", `  vec2 cell = floor(gl_FragCoord.xy / grainSize);
  float gray = hash(cell);`);
const sizeEditor = setupEditor("size", sizeSource, "vec2 cell =");
sizeEditor.setCue("vec2 cell =", 2);

const dotSlide = document.getElementById("dot")!;
const slider = dotSlide.querySelector("input")!;
const diagram = dotSlide.querySelector(".dot-diagram")!;
const labels = Array.from(diagram.querySelectorAll(".vector-a span, .vector-b span, .products span, strong"));
const symbols = labels.map(label => label.textContent);
const weights = [0.5, 0.25, 0.25];
const fixed = [0.4, 0.6];
setupEditor("dot", `float gray = dot(a, b);
outColor = vec4(vec3(gray), 1.0);`, "dot(a, b)", code => `void main() {
  vec3 a = vec3(uControl, ${fixed.join(", ")});
  vec3 b = vec3(${weights.join(", ")});
  #line 1
  ${code}
}`);

function updateDiagram() {
  const a = [slider.valueAsNumber, ...fixed];
  const terms = a.map((value, i) => value * weights[i]);
  const values = [...a, ...weights, ...terms, terms.reduce((x, y) => x + y)];
  labels.forEach((label, i) => {
    label.textContent = revealed ? values[i].toFixed(2) : symbols[i];
  });
  slider.nextElementSibling!.textContent = a[0].toFixed(2);
}
slider.addEventListener("input", updateDiagram);

const randomSlide = document.getElementById("random")!;
const randomCaption = randomSlide.querySelector("figcaption")!;
const originalCaption = randomCaption.textContent;
let revealed = false;
function setReveal(show: boolean) {
  revealed = show;
  if (slides[index] === overlaySlide) showOverlay(show);
  const explain = show && slides[index] === randomSlide;
  randomSlide.classList.toggle("explaining", explain);
  randomSlide.querySelector<HTMLElement>(".hash-steps")!.hidden = !explain;
  randomCaption.textContent = explain ? localize("同一个像素坐标，每次都得到相同的灰度。", "The same pixel always gets the same gray value.") : originalCaption;
  randomCue(explain ? "vec3 p =" : "float gray = hash(", explain ? 3 : 1);
  const demo = show && slides[index] === dotSlide;
  dotSlide.querySelector<HTMLElement>(".dot-intro")!.hidden = demo;
  dotSlide.querySelector<HTMLElement>(".dot-demo")!.hidden = !demo;
  diagram.classList.toggle("numeric", demo);
  updateDiagram();
}

const previous = document.querySelector<HTMLButtonElement>("#previous")!;
const next = document.querySelector<HTMLButtonElement>("#next")!;
const counter = document.querySelector<HTMLElement>("#counter")!;
let index = 0;
function showSlide(target: number, show = false) {
  if (target < 0 || target >= slides.length) return;
  index = target;
  setReveal(show);
  slides.forEach((slide, i) => slide.hidden = i !== index);
  previous.hidden = counter.hidden = exporting || index === 0;
  next.hidden = exporting || index === slides.length - 1;
  counter.textContent = [index, slides.length - 1].map(n => String(n).padStart(2, "0")).join("/");
}
function hasReveal(target: number) {
  return [randomSlide, dotSlide, overlaySlide].includes(slides[target]);
}
function advance(direction: number) {
  if (hasReveal(index) && revealed === (direction < 0)) {
    setReveal(!revealed);
    return;
  }
  if (embedded) return;
  showSlide(index + direction, direction < 0 && hasReveal(index - 1));
}
previous.addEventListener("click", () => showSlide(index - 1));
next.addEventListener("click", () => showSlide(index + 1));
deck.addEventListener("click", event => {
  if (event.target instanceof Element && event.target.closest("canvas, pre, button, label, input")) return;
  advance(1);
});
document.addEventListener("keydown", event => {
  if (event.target instanceof Element && event.target.closest("button, input, textarea, [contenteditable=true]")) return;
  if (["ArrowRight", "ArrowLeft", " "].includes(event.key)) {
    event.preventDefault();
    advance(event.key === "ArrowLeft" ? -1 : 1);
  }
});
showSlide(start);
