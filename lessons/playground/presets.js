const presets = [
  {
    "folder": "01-what-is-a-shader",
    "zh": "什么是 Shader？",
    "en": "What Is a Shader?",
    "source": "#version 300 es\nprecision highp float;\n\nuniform vec2 uResolution;\nuniform vec2 uCenter;\nuniform float uTime;\nout vec4 outColor;\n\nvoid main() {\n  const float TAU = 6.2831853;\n  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;\n  vec2 center = (uCenter - 0.5) * uResolution / uResolution.y;\n  vec2 delta = p - center;\n  float distanceToCursor = length(delta);\n  float envelope = 1.0 - smoothstep(0.06, 0.53, distanceToCursor);\n  float phase = 46.0 * distanceToCursor - TAU * uTime;\n  float displacement = 0.059 * sin(phase) * envelope * smoothstep(0.0, 0.09, distanceToCursor);\n\n  // The same grid stays in place outside the pointer's ripple.\n  vec2 grid = (p + delta / max(distanceToCursor, 0.0001) * displacement) * 14.0;\n  vec2 edge = abs(fract(grid + 0.5) - 0.5);\n  vec2 aa = max(0.65 * fwidth(grid), vec2(0.001));\n  vec2 line = 1.0 - smoothstep(vec2(0.019), vec2(0.019) + aa, edge);\n  float gridMask = max(line.x, line.y);\n\n  float waveLight = (0.5 + 0.5 * cos(phase)) * envelope;\n  vec3 dark = vec3(0.042, 0.055, 0.13);\n  vec3 glow = mix(vec3(0.14, 0.12, 0.34), vec3(0.15, 0.34, 0.56), waveLight);\n  vec3 background = mix(dark, glow, envelope * (0.28 + 0.48 * waveLight));\n  vec3 ink = mix(vec3(0.23, 0.30, 0.50), vec3(0.48, 0.91, 1.0), waveLight);\n  outColor = vec4(mix(background, ink, gridMask * (0.44 + 0.52 * envelope)), 1.0);\n}"
  },
  {
    "folder": "02-coordinates-and-color",
    "zh": "坐标和颜色",
    "en": "Coordinates and Color",
    "source": "#version 300 es\nprecision highp float;\n\nuniform vec2 uResolution;\nout vec4 outColor;\n\nvoid main() {\n  vec2 uv = gl_FragCoord.xy / uResolution;\n  outColor = vec4(uv.x, uv.y, 0.0, 1.0);\n}"
  },
  {
    "folder": "03-draw-a-circle",
    "zh": "Shader 画圆",
    "en": "Drawing a Circle",
    "source": "#version 300 es\nprecision highp float;\n\nuniform vec2 uResolution;\nout vec4 outColor;\n\nvoid main() {\n  vec2 uv = gl_FragCoord.xy / uResolution;\n  vec2 center = vec2(0.5, 0.5);\n  float radius = 0.25;\n  vec2 offset = (uv - center) * uResolution;\n  float d = length(offset / uResolution.y);\n\n  vec3 plum = vec3(43.0, 20.0, 56.0) / 255.0;\n  vec3 coral = vec3(255.0, 125.0, 89.0) / 255.0;\n  float mask = step(radius, d);\n  vec3 color = mix(coral, plum, mask);\n  outColor = vec4(color, 1.0);\n}"
  },
  {
    "folder": "04-radial-gradients-and-feathering",
    "zh": "径向渐变与羽化",
    "en": "Radial Gradients and Feathering",
    "source": "#version 300 es\nprecision highp float;\n\nuniform vec2 uResolution;\nout vec4 outColor;\n\nvoid main() {\n  vec2 center = vec2(0.5, 0.5);\n  vec2 offset = gl_FragCoord.xy - center * uResolution;\n  float d = length(offset / uResolution.y);\n  float radius = 0.42;\n  float feather = 0.15;\n\n  vec3 gold = vec3(1.0, 0.90, 0.62);\n  vec3 coral = vec3(1.0, 0.46, 0.34);\n  vec3 plum = vec3(0.17, 0.08, 0.22);\n\n  float t = clamp(d / radius, 0.0, 1.0);\n  vec3 disk = mix(gold, coral, t);\n\n  float edge = smoothstep(radius - feather, radius, d);\n  outColor = vec4(mix(disk, plum, edge), 1.0);\n}"
  },
  {
    "folder": "05-animation-and-interaction",
    "zh": "动效和交互",
    "en": "Animation and Interaction",
    "source": "#version 300 es\nprecision highp float;\n\nuniform vec2 uResolution;\nuniform vec2 uMouse;\nuniform float uTime;\nout vec4 outColor;\n\nvoid main() {\n  vec2 center = uMouse;\n  vec2 offset = gl_FragCoord.xy - center * uResolution;\n  float d = length(offset / uResolution.y);\n  float radius = 0.42 + 0.05 * sin(uTime);\n  float feather = 0.15;\n\n  vec3 gold = vec3(1.0, 0.90, 0.62);\n  vec3 coral = vec3(1.0, 0.46, 0.34);\n  vec3 plum = vec3(0.17, 0.08, 0.22);\n\n  float t = clamp(d / radius, 0.0, 1.0);\n  vec3 disk = mix(gold, coral, t);\n\n  float edge = smoothstep(radius - feather, radius, d);\n  outColor = vec4(mix(disk, plum, edge), 1.0);\n}"
  },
  {
    experiment: "mesh-gradient",
    en: "Mesh Gradient",
    zh: "网格渐变",
    hint: { en: "Try moving the peach point to (0.3, 0.7).", zh: "试试把蜜桃色控制点移到 (0.3, 0.7)。" },
    source: `#version 300 es
precision highp float;
uniform vec2 uResolution;
out vec4 outColor;

// Move this interior mesh point, then run the shader.
const vec2 peachPoint = vec2(0.61, 0.44);
const vec3 peach = vec3(1.00, 0.69, 0.49);

vec3 colorRow(vec3 left, vec3 middle, vec3 right, float x, float knot) {
  return x < knot
    ? mix(left, middle, smoothstep(0.0, knot, x))
    : mix(middle, right, smoothstep(knot, 1.0, x));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 point = clamp(peachPoint, 0.01, 0.99);

  // Three rows of color. The middle row bends through the peach point.
  vec3 bottom = colorRow(vec3(0.08, 0.06, 0.27), vec3(0.46, 0.17, 0.70),
                         vec3(0.98, 0.36, 0.43), uv.x, 0.73);
  vec3 middle = colorRow(vec3(0.32, 0.38, 0.98), peach,
                         vec3(0.95, 0.21, 0.49), uv.x, point.x);
  vec3 top = colorRow(vec3(0.50, 0.96, 0.88), vec3(0.72, 0.69, 1.00),
                      vec3(0.28, 0.11, 0.53), uv.x, 0.34);

  float rowHeight = colorRow(vec3(0.27), vec3(point.y), vec3(0.76),
                             uv.x, point.x).x;
  outColor = vec4(colorRow(bottom, middle, top, uv.y, rowHeight), 1.0);
}`
  },
  {
    experiment: "moire-print",
    en: "Moiré Print",
    zh: "摩尔纹印刷",
    hint: { en: "Move sideways to rotate the coral lines. Try changing 4.0 to 12.0.", zh: "左右移动指针旋转珊瑚色线条。试试把角度从 4.0 改为 12.0。" },
    source: `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform vec2 uMouse;
out vec4 outColor;

const float angleDegrees = 4.0;

// Each plate prints one set of evenly spaced lines.
float inkLines(vec2 p, float angle, float density) {
  float phase = dot(p, vec2(cos(angle), sin(angle))) * density;
  float distanceToLine = abs(fract(phase + 0.5) - 0.5);
  float aa = 0.5 * fwidth(phase);
  return 1.0 - smoothstep(0.19 - aa, 0.19 + aa, distanceToLine);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  float density = min(58.0, uResolution.y / 6.0);
  float tilt = radians(-18.0);
  float turn = radians(angleDegrees + (uMouse.x - 0.5) * 12.0);

  float bluePlate = inkLines(p, tilt, density);
  float coralPlate = inkLines(p, tilt + turn, density);

  vec3 paper = vec3(1.00, 0.97, 0.89);
  vec3 blueInk = vec3(0.09, 0.25, 0.70);
  vec3 coralInk = vec3(0.98, 0.29, 0.20);
  vec3 color = paper * mix(vec3(1.0), blueInk, bluePlate);
  color *= mix(vec3(1.0), coralInk, coralPlate);
  outColor = vec4(color, 1.0);
}`
  },
  {
    experiment: "paper-texture",
    en: "Crumpled Paper",
    zh: "纸张褶皱",
    hint: { en: "Move the pointer to rake light across the folds.", zh: "移动指针改变侧光方向，观察折痕的明暗变化。" },
    source: `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uResolution;
uniform vec2 uMouse;
out vec4 outColor;

const float foldDepth = 1.0;
const vec3 paperTint = vec3(0.97, 0.955, 0.92);

uint pcgHash(uint v) {
    uint state = v * 747796405u + 2891336453u;
    uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
    return (word >> 22u) ^ word;
}

float uintToUnit(uint h) { return float(h >> 8u) * (1.0 / 16777216.0); }

float hash12(vec2 p) {
    uvec2 q = uvec2(ivec2(floor(p)));
    return uintToUnit(pcgHash(q.x + pcgHash(q.y)));
}

float valueNoise(vec2 p) {
  vec2 cell = floor(p);
  vec2 t = smoothstep(vec2(0.0), vec2(1.0), fract(p));
  float lower = mix(hash12(cell), hash12(cell + vec2(1, 0)), t.x);
  float upper = mix(hash12(cell + vec2(0, 1)), hash12(cell + 1.0), t.x);
  return mix(lower, upper, t.y);
}

// A crease tapers at both ends. Its narrow ridge rolls into a wider shoulder.
float fold(vec2 p, vec2 a, vec2 b, float width, float lift) {
  vec2 axis = b - a;
  float t = clamp(dot(p - a, axis) / dot(axis, axis), 0.0, 1.0);
  float envelope = sin(3.14159 * t);
  float side = dot(p - a, normalize(vec2(-axis.y, axis.x)));
  side += width * envelope * (0.28 * sin(8.0*t) - 0.3);
  float d = abs(side) / width;
  return lift * envelope * (0.33 * exp(-4.0*d) + 0.67 * exp(-d));
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5*uResolution) / uResolution.y;
  // Irregular clusters form broad, tilted facets, with finer creases between them.
  vec2 q = p * 3.0;
  q += 0.24 * vec2(valueNoise(1.9*q), valueNoise(1.9*q + 53.0));
  float h = 0.0;
  for (int i = 0; i < 3; ++i) {
    float peak = max(valueNoise(q), valueNoise(q + 19.3));
    h += (peak - 0.5) * (0.11 / pow(3.4, float(i)));
    q = mat2(0.8, 0.6, -0.6, 0.8) * q * 2.15 + 8.3;
  }
  vec2 knot = vec2(-0.13, 0.09);
  h += fold(p, vec2(-0.92,-0.26), knot, 0.047, 0.035);
  h += fold(p, knot, vec2(0.72,0.42), 0.058, 0.045);
  h += fold(p, knot, vec2(0.26,-0.46), 0.036,-0.026);
  h += fold(p, vec2(0.20,-0.35), vec2(0.95,-0.08), 0.033, 0.024);
  h += fold(p, vec2(-0.52,0.53), vec2(-0.41,-0.17), 0.040,-0.029);

  vec2 slope = vec2(dFdx(h), dFdy(h)) * uResolution.y * foldDepth;
  vec3 normal = normalize(vec3(-slope, 1.0));
  vec3 light = normalize(vec3(2.0*uMouse - 1.0 + vec2(-0.55,0.35), 0.50));
  float diffuse = max(dot(normal, light), 0.0);
  float grain = hash12(gl_FragCoord.xy) - 0.5;
  vec3 color = paperTint * sqrt(0.40 + 0.68*diffuse) + 0.016*grain;
  outColor = vec4(color, 1.0);
}`
  }
];
