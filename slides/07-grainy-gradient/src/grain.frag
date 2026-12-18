uniform float uGrainSize;

// Each grain cell gets a repeatable number from 0 to 1.
float hash(vec2 cell) {
  vec3 p = fract(cell.xyx * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

void main() {
  float d = length(gl_FragCoord.xy - uMouse) / uResolution.y;
  vec3 gold = vec3(1.0, 0.93, 0.68);
  vec3 coral = vec3(1.0, 0.46, 0.34);
  vec3 plum = vec3(0.17, 0.08, 0.22);
  vec3 color = mix(gold, coral, smoothstep(0.0, 0.56, d));
  color = mix(color, plum, smoothstep(0.5, 0.96, d));

  vec2 pixel = gl_FragCoord.xy / uPixelRatio;
  vec2 cell = floor(pixel / uGrainSize);
  float grain = hash(cell) - 0.5;
  outColor = vec4(color + grain * uControl, 1.0);
}
