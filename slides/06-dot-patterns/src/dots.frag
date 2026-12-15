uniform float uTime;

void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  float count = 15.0;
  vec2 grid = uv * count;
  vec2 id = floor(grid);
  vec2 cell = fract(grid);

  float phase = id.x * 0.70 + id.y * 0.42;
  float wave = sin(phase - 6.2831853 * uTime / 4.0);
  float radius = 0.22 + 0.13 * wave;
  float d = length(cell - 0.5);
  float px = 0.5 * count / uResolution.y;
  float mask = smoothstep(radius - px, radius + px, d);
  vec3 paper = vec3(0.97, 0.88, 0.65);
  vec3 dark = vec3(0.16, 0.15, 0.48);
  vec3 light = vec3(0.31, 0.28, 0.69);
  vec3 ink = mix(dark, light, radius / 0.35);
  outColor = vec4(mix(ink, paper, mask), 1.0);
}
