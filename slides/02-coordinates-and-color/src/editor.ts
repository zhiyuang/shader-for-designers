import { localize } from "./localize";
import { startGridFill, resetGridFill } from "./board";
import hljs from "highlight.js/lib/core";
import glsl from "highlight.js/lib/languages/glsl";

declare const vertexSource: string;
declare function makeProgram(gl: WebGL2RenderingContext, source: string, vertexCode: string): WebGLProgram;

const outputCanvas = document.querySelector<HTMLCanvasElement>("#shader-preview")!;
const source = document.querySelector<HTMLTextAreaElement>("#shader-source")!;
const statusText = document.querySelector<HTMLOutputElement>("#compile-status")!;


const highlighted = document.querySelector<HTMLPreElement>("#highlighted-source")!;
hljs.registerLanguage("glsl", glsl);

function syncScroll() {
  panel.style.setProperty("--scroll-y", source.scrollTop + "px");
  highlighted.scrollTop = source.scrollTop;
  highlighted.scrollLeft = source.scrollLeft;
}

function highlightSource() {
  highlighted.innerHTML = hljs.highlight(source.value, { language: "glsl" }).value + "\n";
  syncScroll();
}

const shaderTabs = Array.from(document.querySelectorAll<HTMLButtonElement>(".shader-tabs [role=tab]"));
const panel = document.getElementById("shader-panel")!;
export function clearRow() {
  if (highlighted.querySelector(".corner-values")) highlightSource();
  resetGridFill();
  delete panel.dataset.row;
  panel.style.removeProperty("--row");
}

export function cueRow(direction: 1 | -1) {
  if (panel.dataset.row === "fill") {
    if (direction === -1) {
      resetGridFill();
      panel.dataset.row = "2";
    }
    return;
  }
  if (panel.dataset.row === "2" && direction === 1) {
    panel.dataset.row = "fill";
    startGridFill();
    return;
  }
  const count = source.value.split("\n").length;
  const row = Number(panel.dataset.row ?? -1) + direction;
  if (row < 0 || row >= count) {
    clearRow();
    return;
  }
  panel.dataset.row = String(row);
  panel.style.setProperty("--row", String(row));
  const styles = getComputedStyle(source);
  const height = parseFloat(styles.lineHeight);
  const top = parseFloat(styles.paddingTop) + row * height;
  if (top < source.scrollTop) source.scrollTop = top - parseFloat(styles.paddingTop);
  else if (top + height > source.scrollTop + source.clientHeight) source.scrollTop = top + height - source.clientHeight;
  syncScroll();
}

function initialEditorState(fragment = source.defaultValue) {
  return {
    drafts: { fragment, vertex: vertexSource },
    program: undefined as WebGLProgram | undefined,
    stage: "fragment" as "fragment" | "vertex",
    status: "",
  };
}
const normalizationLine = "  vec2 uv = gl_FragCoord.xy / uResolution;";
const normalizedSource = source.defaultValue.replace("void main() {", "void main() {\n" + normalizationLine);
const uvOutput = "outColor = vec4(uv.x, uv.y, 0.0, 1.0);";
const editors = {
  2: initialEditorState(), 3: initialEditorState(), 4: initialEditorState(),
  normalized: initialEditorState(normalizedSource),
  uvColor: initialEditorState(normalizedSource.replace("outColor = vec4(1.0, 0.0, 0.0, 1.0);", uvOutput)),
};
let current = editors[2];
let drafts = current.drafts;
let stage: keyof typeof drafts = "fragment";

function selectTab(tab: HTMLButtonElement) {
  stage = tab.id === "vertex" ? "vertex" : "fragment";
  for (const item of shaderTabs) {
    item.setAttribute("aria-selected", String(item === tab));
    item.tabIndex = item === tab ? 0 : -1;
  }
  panel.setAttribute("aria-labelledby", tab.id);
  source.setAttribute("aria-labelledby", tab.id);
  source.value = drafts[stage];
  source.setSelectionRange(0, 0);
  source.scrollTop = source.scrollLeft = 0;
  highlightSource();
}

for (const [index, tab] of shaderTabs.entries()) {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", event => {
    const destinations: Record<string, number> = {
      ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1,
    };
    const next = destinations[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.stopPropagation();
    selectTab(shaderTabs[next]);
    shaderTabs[next].focus();
  });
}
source.addEventListener("input", () => {
  clearRow();
  drafts[stage] = source.value;
  highlightSource();
});
source.addEventListener("focus", () => {
  if (highlighted.querySelector(".corner-values")) highlightSource();
});
source.addEventListener("scroll", syncScroll);
highlightSource();

export function displayEditor(slide: keyof typeof editors) {
  clearRow();
  current.stage = stage;
  current.status = statusText.value;
  current = editors[slide];
  drafts = current.drafts;
  const fragmentOnly = slide !== 2;
  document.querySelector<HTMLElement>(".shader-tabs")!.hidden = fragmentOnly;
  document.getElementById("fragment-label")!.hidden = !fragmentOnly;
  selectTab(document.getElementById(current.stage) as HTMLButtonElement);
  if (fragmentOnly) {
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-labelledby", "fragment-label");
    source.setAttribute("aria-labelledby", "fragment-label");
  } else {
    panel.setAttribute("role", "tabpanel");
  }
  statusText.value = current.status;
  outputCanvas.hidden = slide === "uvColor" || !current.program;
  document.getElementById("board-caption")!.textContent = outputCanvas.hidden ? "" : localize("渲染结果", "Shader output");
  drawProgram();

  if (slide === "normalized" || slide === "uvColor") {
    const target = slide === "uvColor" ? uvOutput : normalizationLine.trim();
    const row = source.value.split("\n").findIndex(line => line.trim() === target);
    if (row >= 0) {
      panel.dataset.row = slide === "uvColor" ? "uv-output" : "normalization";
      panel.style.setProperty("--row", String(row));
    }
  }
}

// Show the value at one corner while keeping the editable shader executable for every fragment.
export function displayCornerValues(u: number, v: number) {
  if (panel.dataset.row !== "uv-output") return;
  const expression = "uv.x, uv.y";
  const start = source.value.indexOf(uvOutput) + uvOutput.indexOf(expression);
  const fragment = (text: string) => hljs.highlight(text, { language: "glsl" }).value;
  highlighted.innerHTML = fragment(source.value.slice(0, start))
    + `<span class="corner-values hljs-number">${u.toFixed(1)}, ${v.toFixed(1)}</span>`
    + fragment(source.value.slice(start + expression.length)) + "\n";
  return highlighted.querySelector<HTMLElement>(".corner-values")!;
}

function drawProgram() {
  const activeProgram = current.program;
  if (!activeProgram || outputCanvas.hidden) return;
  const gl = outputCanvas.getContext("webgl2")!;
  const size = Math.round(outputCanvas.clientWidth * devicePixelRatio);
  if (size < 1) return;
  if (outputCanvas.width !== size || outputCanvas.height !== size) {
    outputCanvas.width = outputCanvas.height = size;
  }
  gl.useProgram(activeProgram);
  gl.viewport(0, 0, size, size);
  gl.uniform2f(gl.getUniformLocation(activeProgram, "uResolution"), size, size);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

export function runShader() {
  const gl = outputCanvas.getContext("webgl2");
  if (!gl) {
    statusText.value = localize("当前浏览器无法使用 WebGL 2", "This browser does not support WebGL 2.");
    return;
  }
  try {
    const next = makeProgram(gl, drafts.fragment, drafts.vertex);
    if (panel.dataset.row === "uv-output") highlightSource();
    else clearRow();
    gl.useProgram(next);
    if (current.program) gl.deleteProgram(current.program);
    current.program = next;
    outputCanvas.hidden = false;
    drawProgram();
    document.getElementById("board-caption")!.textContent = localize("渲染结果", "Shader output");
    statusText.value = "";
  } catch (error) {
    statusText.value = error instanceof Error ? error.message : String(error);
  }
}

document.getElementById("run")!.addEventListener("click", runShader);
source.addEventListener("keydown", event => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    runShader();
  }
});
new ResizeObserver(drawProgram).observe(outputCanvas);
