void main() {
  vec2 uv = gl_FragCoord.xy / uResolution;
  vec2 center = vec2(0.5, 0.5);
  float radius = 0.25;
  float d = length(uv - center);

  vec3 plum = vec3(43.0, 20.0, 56.0) / 255.0;
  vec3 coral = vec3(255.0, 125.0, 89.0) / 255.0;
  float mask = step(radius, d);
  vec3 color = mix(coral, plum, mask);
  outColor = vec4(color, 1.0);
}
