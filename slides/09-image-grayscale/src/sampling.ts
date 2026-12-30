import hljs from "highlight.js/lib/core";
import glsl from "highlight.js/lib/languages/glsl";
import "./sampling.css";

declare function makeProgram(gl: WebGL2RenderingContext, source: string): WebGLProgram;
hljs.registerLanguage("glsl", glsl);

const samplingExamples = [
  {
    title: "把图片传给 Shader", uv: "vec2(0.5, 0.5)", cue: "uniform", rows: 1,
    caption: "左侧是着色器输出，右下角是输入的纹理。",
    label: "sampler2D", note: "程序把小老虎的图片作为二维纹理，绑定到 uTexture。",
  },
  {
    title: "用 texture() 读取一个位置的颜色", uv: "vec2(0.5, 0.5)", cue: "vec2 uv", rows: 2,
    caption: "所有片元都采样图片中心，画布就只有一种颜色。",
    label: "texture(uTexture, uv)", note: "指定纹理和坐标，得到 RGBA。用 .rgb 取出红、绿、蓝三个分量。",
  },
  {
    title: "用鼠标取色", uv: "uMouse / uResolution", cue: "vec2 uv", rows: 1,
    caption: "在左侧画布或右下角的缩略图上移动鼠标取色。",
    label: "", note: "所有片元共用鼠标坐标，整张画布一起变色。",
  },
  {
    title: "让每个片元用自己的 UV 采样", uv: "gl_FragCoord.xy / uResolution", cue: "vec2 uv", rows: 1,
    caption: "每个片元各自采样，画布就显示出完整的图片。",
    label: "gl_FragCoord.xy", note: "用当前片元的位置除以画布尺寸，得到它在纹理中的 UV 坐标。",
  },
];
export const samplingSteps = samplingExamples.length;
const grayExample = {
  title: "用 RGB 的平均值计算灰度", uv: "gl_FragCoord.xy / uResolution", cue: "float gray", rows: 2,
  caption: "对每个片元取平均值，就得到了整张灰度图。",
  label: "vec3(gray)", note: "这里的 RGB 分量已从 0～255 映射到 0～1。用同一个灰度值填充三个分量。",
};
const expandedExample = {
  ...grayExample, title: "分别计算三个通道的贡献", rows: 3,
  caption: "把三个通道分别乘以权重，再相加。",
  label: "加权灰度", note: "这里直接对采样值加权，近似表现不同颜色的明暗差异。",
};
const dotExample = {
  ...grayExample, title: "用 dot() 计算灰度", cue: "vec3 weights",
  caption: "换成点积，图片的灰度保持不变。",
  label: "dot(rgb, weights)", note: "把 RGB 和权重对应相乘，再把三个乘积相加，得到一个灰度值。",
};
const examples = [...samplingExamples, grayExample, expandedExample, dotExample];
function shader(example: typeof grayExample) {
  const [r, g, b] = [0.2126, 0.7152, 0.0722];
  let calculation = "float gray = (rgb.r + rgb.g + rgb.b) / 3.0;";
  if (example === expandedExample) {
    calculation = `float gray = rgb.r * ${r}
             + rgb.g * ${g}
             + rgb.b * ${b};`;
  } else if (example === dotExample) {
    calculation = `vec3 weights = vec3(${r}, ${g}, ${b});
  float gray = dot(rgb, weights);`;
  }
  const body = samplingExamples.includes(example)
    ? `vec3 color = texture(uTexture, uv).rgb;
  outColor = vec4(color, 1.0);`
    : `vec3 rgb = texture(uTexture, uv).rgb;
  ${calculation}
  vec3 result = vec3(gray);
  outColor = vec4(result, 1.0);`;
  return `uniform sampler2D uTexture;

void main() {
  vec2 uv = ${example.uv};
  ${body}
}`;
}

const view = document.querySelector<HTMLElement>("#walkthrough")!;
const canvas = view.querySelector("canvas")!;
const gl = canvas.getContext("webgl2", { preserveDrawingBuffer: true })!;
const thumbnail = view.querySelector<HTMLElement>(".thumbnail")!;
const image = thumbnail.querySelector("img")!;
const point = thumbnail.querySelector<HTMLElement>(".point")!;
const label = view.querySelector("strong")!;
const input = view.querySelector("textarea")!;
const pre = view.querySelector("pre")!;
const block = view.querySelector<HTMLElement>(".shader-block")!;
const status = view.querySelector("output")!;
const drafts = new Map<number, string>();
let step = 0, original = "", timer = 0;
let program: WebGLProgram | undefined;
let mouse: WebGLUniformLocation | null = null;
let u = 0.5, v = 0.5;

image.onload = () => {
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  const result = document.querySelector<HTMLCanvasElement>("#result canvas")!;
  renderReference(dotExample);
  result.getContext("2d")!.drawImage(canvas, 0, 0);
  if (!wipe.hidden) setComparison(examples[step] === dotExample);
  draw();
};

// Render the original lesson examples independently of any edits in the code panel.
function renderReference(example: typeof grayExample) {
  const baseline = makeProgram(gl, shader(example));
  gl.useProgram(baseline);
  gl.uniform2f(gl.getUniformLocation(baseline, "uResolution"), canvas.width, canvas.height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.useProgram(program ?? null);
  gl.deleteProgram(baseline);
}

function draw() {
  if (!program) return;
  gl.uniform2f(mouse, u * canvas.width, v * canvas.height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function run() {
  clearTimeout(timer);
  try {
    const next = makeProgram(gl, input.value);
    gl.useProgram(next);
    if (program) gl.deleteProgram(program);
    program = next;
    gl.uniform2f(gl.getUniformLocation(next, "uResolution"), canvas.width, canvas.height);
    mouse = gl.getUniformLocation(next, "uMouse");
    status.textContent = "";
    draw();
  } catch (error) {
    status.textContent = String(error);
  }
}

function updateMarker() {
  const picking = step === 2;
  view.classList.toggle("picking", picking);
  point.hidden = step >= 3 || (!picking && input.value !== original);
  thumbnail.style.setProperty("--u", u * 100 + "%");
  thumbnail.style.setProperty("--v", v * 100 + "%");
  label.textContent = picking ? `UV = (${u.toFixed(3)}, ${v.toFixed(3)})` : examples[step].label;
}
for (const target of [canvas, thumbnail]) {
  target.onpointerdown = target.onpointermove = event => {
    if (step !== 2) return;
    const box = target.getBoundingClientRect();
    u = Math.max(0, Math.min(1, (event.clientX - box.left) / box.width));
    v = Math.max(0, Math.min(1, (box.bottom - event.clientY) / box.height));
    updateMarker();
    draw();
  };
}

function syncScroll() {
  pre.scrollTop = input.scrollTop;
  pre.scrollLeft = input.scrollLeft;
  block.style.setProperty("--scroll", input.scrollTop + "px");
}
function highlight() {
  pre.innerHTML = hljs.highlight(input.value, { language: "glsl" }).value + "\n";
  const { cue, rows } = examples[step];
  const row = input.value.split("\n").findIndex(line => line.trimStart().startsWith(cue));
  block.style.setProperty("--row", String(Math.max(0, row)));
  block.style.setProperty("--rows", String(row < 0 ? 0 : rows));
  syncScroll();
  updateMarker();
}
input.oninput = () => {
  drafts.set(step, input.value);
  highlight();
  clearTimeout(timer);
  timer = window.setTimeout(run, 180);
};
input.onscroll = syncScroll;
input.onkeydown = event => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    run();
  }
};
view.querySelector<HTMLButtonElement>(".run")!.onclick = run;
view.querySelector<HTMLButtonElement>(".reset")!.onclick = () => {
  drafts.delete(step);
  input.value = original;
  highlight();
  run();
};

const wipe = view.querySelector<HTMLElement>(".wipe")!;
const split = wipe.querySelector("input")!;
const reference = wipe.querySelector("img")!;
let averageURL = "";
function setComparison(weighted: boolean) {
  reference.alt = weighted ? "平均灰度图" : "彩色原图";
  split.setAttribute("aria-label", weighted ? "平均灰度图显示比例" : "原图显示比例");
  if (weighted && !averageURL && image.naturalWidth) {
    renderReference(grayExample);
    averageURL = canvas.toDataURL();
    draw();
  }
  reference.src = weighted ? averageURL : image.src;
}
function moveSplit() {
  wipe.style.setProperty("--split", split.value + "%");
}
split.oninput = moveSplit;

export function showSampling(reveal: number, comparing = false) {
  step = reveal;
  const example = examples[step];
  const weighted = example === dotExample;
  wipe.hidden = !comparing;
  if (comparing) {
    setComparison(weighted);
    split.value = "50";
    moveSplit();
  }
  view.querySelector("h2")!.textContent = example.title;
  view.querySelector("figcaption")!.textContent = comparing
    ? weighted ? "拖动分隔线，左侧是平均灰度，右侧是加权灰度。" : "拖动分隔线，对比左侧原图和右侧灰度图。"
    : example.caption;
  view.querySelector("p")!.textContent = example.note;
  u = v = 0.5;
  original = shader(example);
  input.value = drafts.get(step) ?? original;
  input.scrollTop = input.scrollLeft = 0;
  block.style.setProperty("--lines", String(original.split("\n").length));
  highlight();
  run();
}
