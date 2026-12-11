// The geometry is shared. Each program has its own constant color rule.
const triangleDemo = document.getElementById("triangle-demo");
const triangleCanvas = document.getElementById("triangle-canvas");
const triangleToggle = document.getElementById("triangle-toggle");
const triangleColor = document.getElementById("triangle-color");
const triangleFallback = document.getElementById("triangle-fallback");
const swatches = {
  blue: { name: "蓝色", rgb: [105, 130, 255] },
  yellow: { name: "黄色", rgb: [255, 234, 105] },
};
let currentColor = "blue";
let paintTriangle;

function makeTrianglePainter(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: false, preserveDrawingBuffer: true });
  if (!gl) return;

  function compile(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const error = gl.getShaderInfoLog(shader);
      gl.deleteShader(shader);
      throw new Error(error);
    }
    return shader;
  }

  const vertex = compile(gl.VERTEX_SHADER, `#version 300 es
    void main() {
      const vec2 corners[3] = vec2[3](
        vec2(0.0, 0.64), vec2(-0.6, -0.6), vec2(0.6, -0.6)
      );
      gl_Position = vec4(corners[gl_VertexID], 0.0, 1.0);
    }`);
  const programs = new Map();

  for (const [color, { rgb }] of Object.entries(swatches)) {
    const channels = rgb.map(channel => (channel / 255).toFixed(6)).join(", ");
    const fragment = compile(gl.FRAGMENT_SHADER, `#version 300 es
      precision mediump float;
      out vec4 pixelColor;
      void main() {
        pixelColor = vec4(${channels}, 1.0);
      }`);
    const program = gl.createProgram();
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const error = gl.getProgramInfoLog(program);
      gl.deleteProgram(program);
      throw new Error(error);
    }
    programs.set(color, program);
  }
  gl.deleteShader(vertex);

  return (color) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(23 / 255, 29 / 255, 70 / 255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(programs.get(color));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

function updateTriangle() {
  const nextColor = currentColor === "blue" ? "yellow" : "blue";
  const currentName = swatches[currentColor].name;
  triangleDemo.dataset.color = currentColor;
  triangleDemo.setAttribute("aria-label", `纯${currentName}三角形，三个角固定`);
  triangleColor.textContent = currentName;
  triangleToggle.textContent = `换成${swatches[nextColor].name}`;
  if (paintTriangle) paintTriangle(currentColor);
}

function showTriangleFallback() {
  paintTriangle = undefined;
  triangleCanvas.hidden = true;
  triangleFallback.hidden = false;
}

try {
  paintTriangle = makeTrianglePainter(triangleCanvas);
} catch (error) {
  console.warn("Triangle shader unavailable", error);
}
if (paintTriangle) triangleCanvas.hidden = false;
else showTriangleFallback();

triangleCanvas.addEventListener("webglcontextlost", showTriangleFallback);
triangleToggle.addEventListener("click", () => {
  currentColor = currentColor === "blue" ? "yellow" : "blue";
  updateTriangle();
});

updateTriangle();
