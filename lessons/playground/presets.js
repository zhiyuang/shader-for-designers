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
    "folder": "06-dot-patterns",
    "zh": "波浪点阵",
    "en": "Dot Patterns",
    "source": "#version 300 es\nprecision highp float;\n\nuniform vec2 uResolution;\nout vec4 outColor;\nuniform float uTime;\n\nvoid main() {\n  vec2 uv = gl_FragCoord.xy / uResolution;\n  float count = 15.0;\n  vec2 grid = uv * count;\n  vec2 id = floor(grid);\n  vec2 cell = fract(grid);\n\n  float phase = id.x * 0.70 + id.y * 0.42;\n  float wave = sin(phase - 6.2831853 * uTime / 4.0);\n  float radius = 0.22 + 0.13 * wave;\n  float d = length(cell - 0.5);\n  float px = 0.5 * count / uResolution.y;\n  float mask = smoothstep(radius - px, radius + px, d);\n  vec3 paper = vec3(0.97, 0.88, 0.65);\n  vec3 dark = vec3(0.16, 0.15, 0.48);\n  vec3 light = vec3(0.31, 0.28, 0.69);\n  vec3 ink = mix(dark, light, radius / 0.35);\n  outColor = vec4(mix(ink, paper, mask), 1.0);\n}"
  },
  {
    folder: "07-grainy-gradient",
    en: "Grainy Gradient",
    zh: "噪点渐变",
    hint: { en: "Try changing grainSize from 4.0 to 16.0.", zh: "试试把 grainSize 从 4.0 改成 16.0。" },
    source: `#version 300 es
precision highp float;

uniform vec2 uResolution;
out vec4 outColor;

const float grainSize = 4.0;
const float strength = 0.21;

float hash(vec2 pixel) {
  vec3 p = fract(pixel.xyx * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

void main() {
  vec2 center = vec2(0.13, 0.14);
  float radius = 1.0;
  vec2 uv = gl_FragCoord.xy / uResolution;
  float d = length(uv - center) / radius;

  vec3 gold = vec3(1.0, 0.93, 0.68);
  vec3 coral = vec3(1.0, 0.46, 0.34);
  vec3 plum = vec3(0.17, 0.08, 0.22);

  float inner = smoothstep(0.0, 0.56, d);
  float outer = smoothstep(0.5, 0.96, d);
  vec3 color = mix(gold, coral, inner);
  color = mix(color, plum, outer);
  vec2 cell = floor(gl_FragCoord.xy / grainSize);
  float gray = hash(cell);
  color += (gray - 0.5) * strength;
  outColor = vec4(color, 1.0);
}`
  },
  {
    folder: "08-flowing-gradient",
    en: "Flowing Gradient",
    zh: "流动渐变",
    hint: { en: "Change 1.8 to 0.0 to see the image slide without bending.", zh: "试试把扭曲强度从 1.8 改成 0.0，看看只做平移的效果。" },
    source: `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
out vec4 outColor;

float hash(vec2 pixel) {
  vec3 p = fract(pixel.xyx * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float valueNoise(vec2 p) {
  vec2 id = floor(p);
  vec2 f = smoothstep(0.0, 1.0, fract(p));
  float a = hash(id);
  float b = hash(id + vec2(1.0, 0.0));
  float c = hash(id + vec2(0.0, 1.0));
  float d = hash(id + vec2(1.0, 1.0));
  float bottom = mix(a, b, f.x);
  float top = mix(c, d, f.x);
  return mix(bottom, top, f.y);
}

vec3 getColor(float n) {
  vec3 navy = vec3(0.018, 0.035, 0.18);
  vec3 blue = vec3(0.15, 0.24, 1.0);
  vec3 mint = vec3(0.0, 0.90, 0.85);
  vec3 lime = vec3(0.90, 1.0, 0.54);
  vec3 col = mix(navy, blue,
                 smoothstep(0.15, 0.45, n));
  col = mix(col, mint,
            smoothstep(0.41, 0.64, n));
  col = mix(col, lime,
            smoothstep(0.60, 0.82, n));
  return col;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 p = (uv - 0.5) * 3.5;
  float t = uTime * 0.18;

  float x = valueNoise(p + vec2(t, 4.0));
  float y = valueNoise(p + vec2(8.0, -t));
  vec2 flow = vec2(x, y) - 0.5;

  vec2 offset = 1.8 * flow;
  vec2 q = p + offset + vec2(2.0, t);
  float n = valueNoise(q);
  outColor = vec4(getColor(n), 1.0);
}`
  },
  {
    folder: "09-image-grayscale",
    en: "Converting an Image to Grayscale",
    zh: "图片灰度化",
    texture: true,
    hint: { en: "Replace vec3(gray) with rgb to see the original colors.", zh: "把 vec3(gray) 换成 rgb，看看原图的颜色。" },
    source: `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform sampler2D uTexture;
out vec4 outColor;

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec3 rgb = texture(uTexture, uv).rgb;
  vec3 weights = vec3(0.2126, 0.7152, 0.0722);
  float gray = dot(rgb, weights);
  vec3 result = vec3(gray);
  outColor = vec4(result, 1.0);
}`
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
  },
  {
    experiment: "ink-wash",
    en: "A River in Mist",
    zh: "烟江孤舟",
    hint: { en: "Pause to study the reflections.", zh: "暂停观察水中的倒影。" },
    source: `#version 300 es
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform float uControl;
out vec4 outColor;

// 烟江孤舟 · A river in mist
float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
             mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
}

float wash(vec2 p) {
  float n = 0., w = .53;
  for (int i=0; i<5; i++) {
    n += w * noise2(p);
    p = mat2(1.67,1.21,-1.21,1.67)*p + 13.7;
    w *= .49;
  }
  return n;
}

float peak(float x, float center, float width) {
  float t = (x-center)/width;
  return 1./(1.+t*t);
}

// Lay a diluted wash below each ridge. Pool pigment on the edge.
float ridge(float under, vec2 p, float top, float foot,
            float tone, float seed, float mist, float grain) {
  vec2 q = p + seed;
  float relief = wash(q*vec2(21,6))-.5;
  float d = top-p.y + .18*relief + .005*grain;
  if (d < -.025) return under;
  float edge = smoothstep(-.006,.003,d);
  float fog = smoothstep(foot-.03,foot+.19,p.y+.13*mist);
  vec2 brush = vec2(q.x-.32*p.y+.073*relief,q.y);
  float rock = wash(brush*vec2(58,12));
  float fibers = noise2(brush*vec2(330,40));
  float dry = smoothstep(.32,.69,rock+.13*grain+.17*(fibers-.5));
  float ink = .27+.72*dry+.28*relief+.18*fibers;
  ink += .31*exp(-abs(d)*94.) + .12*grain;
  return mix(under,tone*ink*(.055+.945*fog),edge)
       + .13*tone*exp(-abs(d)*100.);
}

float stroke(vec2 p, vec2 a, vec2 b, float r) {
  vec2 v = b-a;
  float t = clamp(dot(p-a,v)/dot(v,v),0.,1.);
  float aa = .7/uResolution.y;
  return 1.-smoothstep(r-aa,r+aa,length(p-a-v*t));
}

float boat(vec2 p) {
  float hull = abs(p.y-.003-4.*p.x*p.x) + .09*abs(p.x);
  float ink = 1.-smoothstep(.005,.0065,hull);
  float roof = length((p-vec2(-.013,.008))*vec2(.66,1));
  if (p.y>.007) ink = max(ink, .86*(1.-smoothstep(.014,.016,roof)));
  ink = max(ink,stroke(p,vec2(.024,.007),vec2(.030,.031),.004));
  ink = max(ink,stroke(p,vec2(.027,.024),vec2(.041,.018),.0016));
  ink = max(ink,stroke(p,vec2(.019,.032),vec2(.040,.032),.0014));
  ink = max(ink,stroke(p,vec2(.03,.032),vec2(.03,.035),.0033));
  return max(ink,stroke(p,vec2(.033,.028),vec2(.061,-.006),.0008));
}

float bird(vec2 p, float size) {
  p /= size;
  p.y -= .23*p.x;
  float x = abs(p.x);
  return (1.-smoothstep(.035,.14,abs(p.y-x*(1.2-.91*x))))
       * (1.-smoothstep(.36,1.,x));
}

void main() {
  vec2 uv = gl_FragCoord.xy/uResolution;
  float grain = hash(gl_FragCoord.xy)-.5;
  float paper = wash(uv*9.)-.5;
  float mist = wash(uv*vec2(4,17)-vec2(.045*uTime,0))-.5;
  float water = .303;
  float depth = max(0.,water-uv.y);
  float ripple = noise2(uv*vec2(23,360)+vec2(0,.52*uTime))-.5;
  vec2 p = uv + vec2(.002*grain,.0015*grain);
  p.y += 2.*depth;
  p += vec2(.14,.037)*ripple*smoothstep(0.,.08,depth);
  float x = p.x;
  float h = .56 + .19*(wash(vec2(x*6.,3.))-.5);
  float ink = ridge(0.,p,h,.395,.23,1.,mist,grain);
  h = .36+.39*peak(x,.36,.095)+.22*peak(x,.51,.059)+.23*peak(x,.91,.13);
  ink = ridge(ink,p,h,.35,.39,4.,mist,grain);
  h = .28+.48*peak(x,.19,.115)+.23*peak(x,.08,.053)+.16*peak(x,.32,.045);
  ink = ridge(ink,p,h,.30,.70,7.,mist,grain);
  h = .22+.32*peak(x,.99,.21)+.10*peak(x,.79,.054);
  ink = ridge(ink,p,h,.264,.65,12.,mist,grain);
  h = .20+.33*peak(x,-.02,.23)+.091*peak(x,.21,.072);
  ink = ridge(ink,p,h,.21,.91,17.,mist,grain);

  if (depth>0.) {
    ink *= (.45+.43*ripple)*exp(-depth*4.);
    ink += .11*smoothstep(.25,.49,ripple);
  }
  vec2 b = uv-vec2(.572+.055*sin(.13*uTime),.183+.001*sin(1.8*uTime));
  if (abs(b.x)<.10 && abs(b.y)<.06) {
    ink = max(ink,boat(b));
    if (b.y<0.) ink += .38*boat(vec2(b.x+.028*ripple,-b.y))*(.7+ripple);
    ink += .23*exp(-abs(b.y+.005)*450.-abs(b.x)*21.);
  }
  ink += .89*bird(uv-vec2(.543,.715),.019);
  ink += .76*bird(uv-vec2(.59,.696),.013);
  ink += .62*bird(uv-vec2(.617,.667),.010);

  vec3 sheet = vec3(.973,.948,.882) + .068*paper + .052*grain;
  float sun = 1.-smoothstep(.064,.067,length(uv-vec2(.733,.755))+.002*grain);
  sheet = mix(sheet,vec3(.81,.235,.135)+.12*paper+.09*grain,sun*.94);
  vec3 pigment = mix(vec3(.15,.228,.238),vec3(.028,.044,.047),smoothstep(.25,.95,ink));
  outColor = vec4(mix(sheet,pigment,clamp(ink*uControl,0.,1.)),1.);
}`
  }
];
