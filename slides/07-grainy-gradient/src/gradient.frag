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
  outColor = vec4(color, 1.0);
}
