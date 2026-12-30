declare function makeProgram(gl: WebGL2RenderingContext, source: string): WebGLProgram;

const section = document.querySelector<HTMLElement>("#uv")!;
const map = section.querySelector<HTMLElement>(".uv-map")!;
const image = map.querySelector("img")!;
const coordinates = section.querySelector(".dimensions")!;
const channels = section.querySelectorAll(".rgb b");
const captions = [
  "知道了图片的宽和高，怎样告诉 Shader 要读取哪个位置的颜色？",
  "把宽和高都看作 1。U 从左向右增大，V 从下向上增大。",
  "左下角是 (0, 0)，右上角是 (1, 1)，图片中心是 (0.5, 0.5)。",
  "拖动左图中的采样点。根据 UV 坐标从纹理中读取颜色，这个过程叫做纹理采样。",
];

let u = 0.5, v = 0.5;
let step = 0;
let sample: ((u: number, v: number) => void) | undefined;

// Render one fragment so the swatch and numbers use the same texture lookup.
function createSampler() {
  const gl = section.querySelector("canvas")!.getContext("webgl2", { preserveDrawingBuffer: true })!;
  const program = makeProgram(gl, `
    uniform sampler2D uTexture;
    uniform vec2 uv;
    void main() { outColor = texture(uTexture, uv); }
  `);
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  const location = gl.getUniformLocation(program, "uv");
  const pixel = new Uint8Array(4);
  return (x: number, y: number) => {
    gl.uniform2f(location, x, y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    channels.forEach((label, i) => label.textContent = String(pixel[i]));
  };
}

function paint() {
  if (!image.naturalWidth) return;
  if (step === 0) coordinates.textContent = image.naturalWidth + " × " + image.naturalHeight + " 像素";
  if (step === 1) coordinates.textContent = "U ∈ [0, 1]     V ∈ [0, 1]";
  if (step === 2) coordinates.textContent = "UV = (0.5, 0.5)";
  if (step === 3) {
    coordinates.textContent = "UV = (" + u.toFixed(3) + ", " + v.toFixed(3) + ")";
    sample ??= createSampler();
    sample(u, v);
  }
  map.style.setProperty("--u", u * 100 + "%");
  map.style.setProperty("--v", v * 100 + "%");
}

export function showUV(reveal: number) {
  step = reveal;
  u = v = 0.5;
  section.dataset.step = String(step);
  section.classList.toggle("sampling", step === 3);
  section.querySelector("figcaption")!.textContent = captions[step];
  paint();
}

const normalize = (n: number) => Math.round(Math.max(0, Math.min(1, n)) * 1000) / 1000;
function pick(event: PointerEvent) {
  const box = map.getBoundingClientRect();
  u = normalize((event.clientX - box.left) / box.width);
  v = normalize((box.bottom - event.clientY) / box.height);
  paint();
}
map.onpointerdown = event => {
  if (step !== 3 || event.button !== 0) return;
  map.setPointerCapture(event.pointerId);
  pick(event);
};
map.onpointermove = event => {
  if (map.hasPointerCapture(event.pointerId)) pick(event);
};
image.onload = paint;
