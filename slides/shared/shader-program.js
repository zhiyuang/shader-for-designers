const vertexSource = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragmentHeader = `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uControl;
uniform float uTime;
uniform vec2 uMouse;
uniform float uPixelRatio;
out vec4 outColor;
#line 1
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const error = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(error || "Shader compilation failed.");
  }
  return shader;
}

function makeProgram(gl, source, vertexCode = vertexSource, header = fragmentHeader) {
  const vertex = compile(gl, gl.VERTEX_SHADER, vertexCode);
  let fragment;
  try {
    fragment = compile(gl, gl.FRAGMENT_SHADER, header + source);
  } catch (error) {
    gl.deleteShader(vertex);
    throw error;
  }
  const next = gl.createProgram();
  gl.attachShader(next, vertex);
  gl.attachShader(next, fragment);
  gl.linkProgram(next);
  gl.detachShader(next, vertex);
  gl.detachShader(next, fragment);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(next, gl.LINK_STATUS)) {
    const error = gl.getProgramInfoLog(next);
    gl.deleteProgram(next);
    throw new Error(error || "Shader linking failed.");
  }
  return next;
}

