void main() {
  float phase = uTime * 0.8;
  float orbitRadius = 0.19;
  vec2 center = vec2(0.5) + orbitRadius * vec2(cos(phase), sin(phase));
  vec2 offset = gl_FragCoord.xy - center * uResolution;
  float d = length(offset / uResolution.y);
  float radius = 0.24 + 0.05 * sin(2.0 * phase);
  float feather = 0.09;

  vec3 gold = vec3(1.0, 0.90, 0.62);
  vec3 coral = vec3(1.0, 0.46, 0.34);
  vec3 plum = vec3(0.17, 0.08, 0.22);

  float t = clamp(d / radius, 0.0, 1.0);
  vec3 disk = mix(gold, coral, t);

  float edge = smoothstep(radius - feather, radius, d);
  vec3 color = mix(disk, plum, edge);
  vec2 uv = gl_FragCoord.xy / uResolution;
  float pixel = 1.0 / uResolution.y;
  float track = abs(length(uv - 0.5) - orbitRadius);
  color = mix(color, vec3(0.9), 0.28 * (1.0 - smoothstep(0.0, 1.2 * pixel, track)));
  float marker = 1.0 - smoothstep(0.008, 0.008 + pixel, d);
  outColor = vec4(mix(color, plum, marker), 1.0);
}
