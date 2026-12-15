const localize = (zh: string, en: string) => document.documentElement.lang === "en" ? en : zh;
const embedded = new URLSearchParams(location.search).has("embed");
document.documentElement.classList.toggle("embedded", embedded);

// Draw the Course 06 playground pattern as vectors for crisp cover exports.
function paintDot(dot: SVGCircleElement, radius: number) {
  dot.setAttribute("r", String(radius));
  dot.setAttribute("fill", `color-mix(in srgb, rgb(31% 28% 69%) ${radius / 0.35 * 100}%, rgb(16% 15% 48%))`);
}
const pattern = document.querySelector<SVGSVGElement>("#cover svg")!;
for (let y = 0; y < 15; y++) {
  for (let x = 0; x < 15; x++) {
    const radius = 0.22 + 0.13 * Math.sin(x * 0.70 + y * 0.42);
    const dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    dot.setAttribute("cx", String(x + 0.5));
    dot.setAttribute("cy", String(14.5 - y));
    paintDot(dot, radius);
    pattern.append(dot);
  }
}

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

import dots from "./dots.frag?raw";
import circle from "./course03-final.frag?raw";
import hljs from "highlight.js/lib/core";
import glsl from "highlight.js/lib/languages/glsl";
declare const fragmentHeader: string;
declare function makeProgram(gl: WebGL2RenderingContext, source: string, vertexCode?: string, header?: string): WebGLProgram;
const courseHeader = fragmentHeader.replace("uniform float uTime;", "");

const canvas = document.querySelector<HTMLCanvasElement>("#result canvas")!;
function createRenderer() {
  const gl = canvas.getContext("webgl2");
  if (!gl) {
    const fallback = pattern.cloneNode(true) as SVGSVGElement;
    canvas.replaceWith(fallback);
    const circles = fallback.querySelectorAll("circle");
    return (seconds: number) => {
      circles.forEach((circle, i) => {
        const wave = Math.sin(i % 15 * 0.70 + Math.floor(i / 15) * 0.42 - seconds * Math.PI / 2);
        paintDot(circle, 0.22 + 0.13 * wave);
      });
    };
  }
  const program = makeProgram(gl, dots, undefined, courseHeader);
  gl.useProgram(program);
  gl.uniform2f(gl.getUniformLocation(program, "uResolution"), canvas.width, canvas.height);
  const time = gl.getUniformLocation(program, "uTime");
  return (seconds: number) => {
    gl.uniform1f(time, seconds);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
let render: ReturnType<typeof createRenderer> | undefined;
canvas.addEventListener("webglcontextrestored", () => { render = createRenderer(); });
let frame = 0;
function animate(draw: (seconds: number) => void) {
  const start = performance.now();
  function tick(now: number) {
    draw((now - start) / 1000);
    frame = requestAnimationFrame(tick);
  }
  tick(start);
}

hljs.registerLanguage("glsl", glsl);
const original = circle.trimEnd();
const scaled = original.replace("  vec2 center", "  uv = uv * 3.0;\n  vec2 center");
const tiled = scaled.replace("  vec2 center", "  uv = fract(uv);\n  vec2 center");
const repeatStages = [
  { source: original, row: 1, caption: localize("横纵坐标都从 0 到 1，圆心在 (0.5, 0.5)。", "Both axes run from 0 to 1. Center: (0.5, 0.5).") },
  { source: scaled, row: 2, grid: true, caption: localize("坐标扩大到 0～3，圆只出现在左下格。", "Scale to 0–3. Only the bottom left has a circle.") },
  { source: tiled, row: 3, caption: localize("每格中心的局部坐标都是 (0.5, 0.5)。", "Every cell has a local center at (0.5, 0.5).") },
];

const identified = tiled.replace("  uv = fract(uv);", "  vec2 id = floor(uv);\n  uv = fract(uv);");
const columns = identified.replace("radius = 0.25", "radius = 0.10 + 0.04 * id.x");
const numbered = columns.replace("  float radius", "  float n = id.x + 3.0 * id.y;\n  float radius")
  .replace("0.04 * id.x", "0.04 * n");
const cellStages = [
  {
    source: identified, row: 3, grid: true,
    caption: localize("从左下角 (0, 0) 开始，向右数列，向上数行。", "Count right and up from (0, 0) at the bottom left."),
    note: [localize("floor() 对两个分量分别向下取整，得到格子坐标。", "floor() rounds down each coordinate to find the cell."), localize("例如 (2.4, 1.7) → (2, 1)，格内坐标为 (0.4, 0.7)。", "(2.4, 1.7) lies in cell (2, 1) at local position (0.4, 0.7).")],
  },
  {
    source: columns, row: 6, grid: true,
    caption: localize("只用列号，同行的圆从左到右逐渐变大。", "Circles grow from left to right in each row."),
    note: [localize("id.x 是列号，同一列的圆一样大。", "id.x is the column. All dots in a column share a radius."), localize("列号为 0、1、2 时，半径分别为 0.10、0.14、0.18。", "Columns 0, 1 and 2 have radii 0.10, 0.14 and 0.18.")],
  },
  {
    source: numbered, row: 6, rows: 2,
    caption: localize("九个圆的半径从 0.10 依次增大到 0.42。", "The nine radii increase from 0.10 to 0.42."),
    note: [localize("每行有 3 格，行号乘以 3 再加列号，得到编号 0～8。", "With 3 cells per row, row × 3 + column gives IDs 0–8."), localize("格子 (2, 1) 的编号是 5，半径为 0.10 + 0.04 × 5 = 0.30。", "Cell (2, 1) has ID 5. Its radius is 0.10 + 0.04 × 5 = 0.30.")],
  },
];

function setupFunction(slide: HTMLElement, name: "fract" | "floor") {
  const signature = slide.querySelector<HTMLElement>(".signature")!;
  const controls = slide.querySelector<HTMLElement>(".function-controls")!;
  const slider = slide.querySelector("input")!;
  const graph = slide.querySelector("svg")!;
  const sample = graph.querySelector(".sample")!;
  const guides = graph.querySelector(".guides")!;
  const reading = slide.querySelector("output")!;
  const marker = slide.querySelector<HTMLElement>(".row-sample b")!;
  const columns = slide.querySelectorAll(".row-sample i");
  const interval = slide.querySelector(".interval");

  function update() {
    const x = slider.valueAsNumber;
    const id = Math.floor(x);
    const value = name === "fract" ? x - id : id;
    const px = 48 + 108 * x;
    const py = 342 - (name === "fract" ? 240 : 80) * value;
    guides.setAttribute("d", `M48 ${py}H${px}V342`);
    sample.setAttribute("cx", String(px));
    sample.setAttribute("cy", String(py));
    reading.value = `${name}(${x.toFixed(2)}) = ${value.toFixed(2)}`;
    marker.style.left = `${100 * x / 3}%`;
    if (interval) {
      columns.forEach((column, i) => column.classList.toggle("active", i === id));
      interval.textContent = id === 3
        ? localize("当 x 等于 3 时，列号变成 3，已经超出这三格。", "At x = 3 we reach column 3, beyond these three cells.")
        : localize(`当 ${id} ≤ x < ${id + 1} 时，列号始终为 ${id}。到达 ${id + 1} 时，列号才变成 ${id + 1}。`,
          `For ${id} ≤ x < ${id + 1}, the column stays at ${id}. It changes to ${id + 1} at x = ${id + 1}.`);
    }
  }
  slider.addEventListener("input", update);
  function scrub(event: PointerEvent) {
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(graph.getScreenCTM()!.inverse());
    slider.value = ((point.x - 48) / 108).toFixed(2);
    update();
  }
  graph.addEventListener("pointerdown", event => {
    if (controls.hidden) return;
    graph.setPointerCapture(event.pointerId);
    scrub(event);
  });
  graph.addEventListener("pointermove", event => {
    if (graph.hasPointerCapture(event.pointerId)) scrub(event);
  });
  function show(step: number) {
    signature.hidden = step !== 0;
    controls.hidden = step === 0;
    slide.classList.toggle("interactive", step !== 0);
    update();
  }
  return { show, count: 2 };
}

const cells = document.querySelector<HTMLElement>("#cells")!;
const labels = cells.querySelector(".cell-labels")!;
for (let y = 2; y >= 0; y--) {
  for (let x = 0; x < 3; x++) {
    const label = document.createElement("span");
    label.textContent = `(${x}, ${y})`;
    labels.append(label);
  }
}

type Stage = {
  source: string;
  row?: number;
  rows?: number;
  grid?: boolean;
  caption?: string;
  note?: string[];
};

const movingWave = dots.trimEnd();
const diagonalWave = movingWave
  .replace("uniform float uTime;\n\n", "")
  .replace("sin(phase - 6.2831853 * uTime / 4.0)", "sin(phase)");
const columnWave = diagonalWave.replace(" + id.y * 0.42", "");
const evenDots = columnWave.replace("  float phase = id.x * 0.70;\n  float wave = sin(phase);\n  float radius = 0.22 + 0.13 * wave;", "  float radius = 0.22;");
const waveStages: Stage[] = [
  {
    source: evenDots, row: 2, rows: 4,
    caption: localize("先画出 15 × 15 个大小相同的圆。", "Start with 15 × 15 equal circles."),
    note: [localize("把每边的格子数从 3 增加到 15。", "Increase the cell count on each axis from 3 to 15."), localize("id 表示格子坐标，cell 表示格子内的位置。", "id identifies the cell. cell gives the position inside it.")],
  },
  {
    source: columnWave, row: 7, rows: 3,
    caption: localize("圆点从左到右周期性地变大、变小。", "Dot sizes repeat from left to right."),
    note: [localize("每向右一格，相位就增加 0.70 弧度。", "Each step right adds 0.70 radians to the phase."), localize("正弦值从 −1 到 1，半径在 0.09 和 0.35 之间变化。", "Sine ranges from −1 to 1, so radii range from 0.09 to 0.35.")],
  },
  {
    source: diagonalWave, row: 7,
    caption: localize("每一行的波峰都向左错开，形成斜纹。", "Peaks shift left in each row, forming stripes."),
    note: [localize("再把行号加入相位，每向上一格，相位增加 0.42 弧度。", "Each step up adds 0.42 radians to the phase."), localize("同一列的圆点也有了大小变化。", "Dots in a single column now vary in size too.")],
  },
  {
    source: movingWave, row: 10,
    caption: localize("圆心不动，波浪向右上方移动。", "The centers stay fixed as the wave travels."),
    note: [localize("让相位随时间减小，各个圆点依次变大、变小。", "As phase decreases, the dots pulse in sequence."), localize("每 4 秒相位减少 2π，画面回到起点。", "The phase drops by 2π every 4 seconds, repeating the wave.")],
  },
];

function setupEditor(slide: HTMLElement, stages: Stage[]) {
  const drafts = stages.map(step => step.source);
  const panel = slide.querySelector("pre")!;
  let stage = 0;
  const preview = slide.querySelector("canvas")!;
  const editor = slide.querySelector("textarea")!;
  const code = slide.querySelector("code")!;
  const message = slide.querySelector("output")!;
  function highlight() {
    code.innerHTML = hljs.highlight(editor.value, { language: "glsl" }).value + "\n";
  }

  editor.addEventListener("input", () => {
    drafts[stage] = editor.value;
    highlight();
    syncCue();
  });
  editor.addEventListener("scroll", () => {
    panel.style.setProperty("--scroll-y", editor.scrollTop + "px");
    code.style.top = -editor.scrollTop + "px";
    code.style.left = -editor.scrollLeft + "px";
  });
  function runShader() {
    try {
      const gl = preview.getContext("webgl2");
      if (!gl) throw new Error(localize("此演示需要 WebGL 2。", "This demo requires WebGL 2."));
      const program = makeProgram(gl, editor.value, undefined, courseHeader);
      gl.useProgram(program);
      gl.uniform2f(gl.getUniformLocation(program, "uResolution"), preview.width, preview.height);
      const time = gl.getUniformLocation(program, "uTime");
      if (!slide.hidden) cancelAnimationFrame(frame);
      if (time && !slide.hidden) {
        animate(seconds => {
          gl.uniform1f(time, seconds);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        });
      } else {
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      gl.deleteProgram(program);
      message.textContent = "";
    } catch (error) {
      message.textContent = String(error);
    }
  }
  slide.querySelector("button")!.addEventListener("click", runShader);
  preview.addEventListener("webglcontextrestored", runShader);

  function syncCue() {
    const current = stages[stage];
    if (current.row === undefined) return;
    const unchanged = editor.value === current.source;
    panel.classList.toggle("cue", unchanged);
    panel.style.setProperty("--row", String(current.row));
    panel.style.setProperty("--rows", String(current.rows ?? 1));
    slide.classList.toggle("grid", unchanged && !!current.grid);
    slide.querySelector("figcaption")!.textContent = unchanged ? current.caption ?? "" : "";
    slide.querySelectorAll(".cell-note p").forEach((line, i) => {
      line.textContent = unchanged ? current.note?.[i] ?? "" : "";
    });
  }
  function show(step: number) {
    stage = step;
    editor.value = drafts[stage];
    editor.scrollTop = editor.scrollLeft = 0;
    highlight();
    syncCue();
    runShader();
  }
  return { show, count: stages.length };
}
const recap = document.querySelector<HTMLElement>("#recap")!;
const repeat = document.querySelector<HTMLElement>("#repeat")!;
const fraction = document.querySelector<HTMLElement>("#fraction")!;
const floorSlide = document.querySelector<HTMLElement>("#floor")!;
const waves = document.querySelector<HTMLElement>("#waves")!;
const sequences = new Map([
  [recap, setupEditor(recap, [{ source: original }])],
  [waves, setupEditor(waves, waveStages)],
  [fraction, setupFunction(fraction, "fract")],
  [floorSlide, setupFunction(floorSlide, "floor")],
  [repeat, setupEditor(repeat, repeatStages)],
  [cells, setupEditor(cells, cellStages)],
]);

const deck = document.querySelector("main")!;
const slides = [...deck.querySelectorAll("section")];
const previous = document.querySelector<HTMLButtonElement>("#previous")!;
const next = document.querySelector<HTMLButtonElement>("#next")!;
const counter = document.querySelector<HTMLElement>("#counter")!;
let index = 0;
let reveal = 0;
function showSlide(target: number, step = 0) {
  if (target < 0 || target >= slides.length) return;
  index = target;
  reveal = step;
  slides.forEach((slide, i) => slide.hidden = i !== index);
  cancelAnimationFrame(frame);
  sequences.get(slides[index])?.show(reveal);
  if (slides[index].id === "result") animate(render ??= createRenderer());
  previous.hidden = counter.hidden = exporting || index === 0;
  next.hidden = exporting || index === slides.length - 1;
  counter.textContent = [index, slides.length - 1].map(n => String(n).padStart(2, "0")).join("/");
}
function advance(direction: number) {
  const step = reveal + direction;
  const sequence = sequences.get(slides[index]);
  if (sequence && step >= 0 && step < sequence.count) {
    reveal = step;
    sequence.show(reveal);
    return;
  }
  if (embedded) return;
  const target = index + direction;
  showSlide(target, direction < 0 ? (sequences.get(slides[target])?.count ?? 1) - 1 : 0);
}
previous.addEventListener("click", () => showSlide(index - 1));
next.addEventListener("click", () => showSlide(index + 1));
deck.addEventListener("click", event => {
  if (event.target instanceof Element && event.target.closest("pre, button, label, input, .interactive svg")) return;
  advance(1);
});
document.addEventListener("keydown", event => {
  if (event.target instanceof Element && event.target.closest("input, textarea, [contenteditable=true]")) return;
  if (event.key === " " && event.target instanceof HTMLButtonElement) return;
  if (["ArrowRight", "ArrowLeft", " "].includes(event.key)) {
    event.preventDefault();
    advance(event.key === "ArrowLeft" ? -1 : 1);
  }
});
const initial = Number(/^#slide-(\d+)$/.exec(location.hash)?.[1] ?? 0);
showSlide(initial < slides.length ? initial : 0);
