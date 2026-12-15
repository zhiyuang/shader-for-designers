void main() {
  vec2 center = uMouse;
  vec2 offset = gl_FragCoord.xy - center * uResolution;
  float d = length(offset / uResolution.y);
  float radius = 0.42 + 0.05 * sin(uTime);
  float feather = 0.15;

  vec3 gold = vec3(1.0, 0.90, 0.62);
  vec3 coral = vec3(1.0, 0.46, 0.34);
  vec3 plum = vec3(0.17, 0.08, 0.22);

  float t = clamp(d / radius, 0.0, 1.0);
  vec3 disk = mix(gold, coral, t);

  float edge = smoothstep(radius - feather, radius, d);
  outColor = vec4(mix(disk, plum, edge), 1.0);
}
