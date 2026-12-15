(() => {
  const en = document.documentElement.lang === 'en';
  const poster = document.querySelector('#webgl .single img');
  const caption = poster.closest("figure").querySelector("figcaption");
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
  if (!gl) return;

  const program = gl.createProgram();
  const vertex = `#version 300 es
    void main() {
      gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.);
    }`;
  const fragment = presets.find(p => p.experiment === "ink-wash").source;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  const time = gl.getUniformLocation(program, "uTime");
  const resolution = gl.getUniformLocation(program, "uResolution");
  gl.uniform1f(gl.getUniformLocation(program, "uControl"), 1);

  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", poster.alt);
  const button = document.createElement("button");
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = false, elapsed = 0, last = null, frame;
  function draw() {
    gl.uniform1f(time, elapsed);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(now) {
    if (last !== null) elapsed += (now - last) / 1000;
    last = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = null;
    button.textContent = paused ? (en ? "Play" : "播放") : (en ? "Pause" : "暂停");
    if (visible && !paused && !document.hidden) frame = requestAnimationFrame(tick);
  }
  button.onclick = () => { paused = !paused; sync(); };
  caption.append(button);
  poster.hidden = true;
  poster.after(canvas);
  const size = new ResizeObserver(() => {
    const side = Math.min(1080, Math.round(canvas.clientWidth * devicePixelRatio));
    canvas.width = canvas.height = side;
    gl.viewport(0, 0, side, side);
    gl.uniform2f(resolution, side, side);
    draw();
  });
  size.observe(canvas);
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  view.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  canvas.addEventListener("webglcontextlost", () => {
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", sync);
    view.disconnect();
    size.disconnect();
    button.remove();
    canvas.remove();
    poster.hidden = false;
  });
})();
