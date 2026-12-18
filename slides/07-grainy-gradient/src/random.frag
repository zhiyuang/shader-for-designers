float hash(vec2 pixel) {
  vec3 p = fract(pixel.xyx * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

void main() {
  float gray = hash(gl_FragCoord.xy);
  outColor = vec4(vec3(gray), 1.0);
}
