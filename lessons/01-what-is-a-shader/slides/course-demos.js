(() => {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const vertexSource = `#version 300 es
    void main() {
      vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
      gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
    }`;
  const fragmentHeader = `#version 300 es
    precision highp float;
    uniform vec2 uResolution;
    uniform vec2 uCenter;
    uniform float uTime;
    out vec4 outColor;
  `;

  // These previews use the same distance, repetition, and time principles as the lessons.
  const effects = {
    light: `void main() {
      vec2 uv = gl_FragCoord.xy / uResolution;
      vec2 delta = (uv - uCenter) * vec2(uResolution.x / uResolution.y, 1.0);
      float distanceToLight = length(delta);
      vec3 plum = mix(vec3(0.11, 0.06, 0.20), vec3(0.26, 0.11, 0.35), uv.y);
      vec3 rose = mix(plum, vec3(0.85, 0.26, 0.43), 1.0 - smoothstep(0.10, 0.76, distanceToLight));
      vec3 amber = mix(rose, vec3(0.99, 0.55, 0.26), 1.0 - smoothstep(0.04, 0.39, distanceToLight));
      vec3 color = mix(amber, vec3(1.0, 0.90, 0.65), 1.0 - smoothstep(0.0, 0.22, distanceToLight));
      outColor = vec4(color, 1.0);
    }`,
    pattern: `void main() {
      const float CELLS_PER_HEIGHT = 8.5;
      const float TAU = 6.2831853;
      vec2 grid = gl_FragCoord.xy / uResolution.y * CELLS_PER_HEIGHT;
      float row = floor(grid.y);
      grid.x += 0.5 * mod(row, 2.0);
      vec2 cell = floor(grid);
      vec2 local = fract(grid) - 0.5;
      float wave = 0.5 + 0.5 * sin(dot(cell, vec2(0.64, 0.49)) - TAU * uTime / 4.0);
      float radius = mix(0.085, 0.34, wave);
      float aa = CELLS_PER_HEIGHT / uResolution.y;
      float dotMask = 1.0 - smoothstep(radius - aa, radius + aa, length(local));
      vec3 paper = vec3(0.96, 0.88, 0.68);
      vec3 ink = mix(vec3(0.14, 0.15, 0.43), vec3(0.31, 0.28, 0.68), wave);
      outColor = vec4(mix(paper, ink, dotMask), 1.0);
    }`,
    orbit: `void main() {
      vec2 uv = gl_FragCoord.xy / uResolution;
      vec2 delta = (uv - uCenter) * vec2(uResolution.x / uResolution.y, 1.0);
      float distanceToCenter = length(delta);
      float edge = abs(distanceToCenter - 0.20) - 0.011;
      float aa = 0.75 / uResolution.y;
      float ring = 1.0 - smoothstep(-aa, aa, edge);
      float glow = 1.0 - smoothstep(0.0, 0.57, distanceToCenter);
      float halo = 1.0 - smoothstep(0.0, 0.14, abs(distanceToCenter - 0.20));
      vec3 space = vec3(0.05, 0.07, 0.19);
      vec3 color = mix(space, vec3(0.22, 0.42, 0.80), glow * 0.7);
      color = mix(color, vec3(0.24, 0.69, 0.91), halo * 0.24);
      outColor = vec4(mix(color, vec3(0.76, 1.0, 0.99), ring), 1.0);
    }`,
    ripple: `void main() {
      const float TAU = 6.2831853;
      vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
      vec2 center = (uCenter - 0.5) * uResolution / uResolution.y;
      vec2 delta = p - center;
      float distanceToCursor = length(delta);
      float envelope = 1.0 - smoothstep(0.06, 0.53, distanceToCursor);
      float phase = 46.0 * distanceToCursor - TAU * uTime;
      float displacement = 0.059 * sin(phase) * envelope * smoothstep(0.0, 0.09, distanceToCursor);

      // The same grid stays in place outside the pointer's ripple.
      vec2 grid = (p + delta / max(distanceToCursor, 0.0001) * displacement) * 14.0;
      vec2 edge = abs(fract(grid + 0.5) - 0.5);
      vec2 aa = max(0.65 * fwidth(grid), vec2(0.001));
      vec2 line = 1.0 - smoothstep(vec2(0.019), vec2(0.019) + aa, edge);
      float gridMask = max(line.x, line.y);

      float waveLight = (0.5 + 0.5 * cos(phase)) * envelope;
      vec3 dark = vec3(0.042, 0.055, 0.13);
      vec3 glow = mix(vec3(0.14, 0.12, 0.34), vec3(0.15, 0.34, 0.56), waveLight);
      vec3 background = mix(dark, glow, envelope * (0.28 + 0.48 * waveLight));
      vec3 ink = mix(vec3(0.23, 0.30, 0.50), vec3(0.48, 0.91, 1.0), waveLight);
      outColor = vec4(mix(background, ink, gridMask * (0.44 + 0.52 * envelope)), 1.0);
    }`,
  };

  function compile(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
    const error = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(error);
  }

  function makePainter(canvas, effect) {
    const gl = canvas.getContext("webgl2", { alpha: false, antialias: false });
    if (!gl) return null;

    const shaders = [];
    const program = gl.createProgram();
    try {
      shaders.push(compile(gl, gl.VERTEX_SHADER, vertexSource));
      shaders.push(compile(gl, gl.FRAGMENT_SHADER, fragmentHeader + effects[effect]));
      for (const shader of shaders) gl.attachShader(program, shader);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    } catch (error) {
      gl.deleteProgram(program);
      console.warn("Course shader preview fell back to CSS.", error);
      return null;
    } finally {
      for (const shader of shaders) gl.deleteShader(shader);
    }

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.uniform2f(gl.getUniformLocation(program, "uResolution"), canvas.width, canvas.height);
    const centerUniform = gl.getUniformLocation(program, "uCenter");
    const timeUniform = gl.getUniformLocation(program, "uTime");
    return (time, center) => {
      gl.uniform2fv(centerUniform, center);
      gl.uniform1f(timeUniform, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (canvas.hidden) canvas.hidden = false;
    };
  }

  function paintFallback(view, effect, time, [x, y]) {
    if (effect === "pattern") {
      view.style.setProperty("--demo-offset", `${1.8 * ((time % 4) / 4)}cqw`);
      return;
    }
    view.style.setProperty("--demo-x", `${x * 100}%`);
    view.style.setProperty("--demo-y", `${(1 - y) * 100}%`);
  }

  function installDemos(slide) {
    const toggle = slide.querySelector("[data-demo-toggle]");
    const demos = Array.from(slide.querySelectorAll("[data-course-demo]"), canvas => {
      const effect = canvas.dataset.courseDemo;
      const view = canvas.parentElement;
      let paint = makePainter(canvas, effect);
      canvas.addEventListener("webglcontextlost", event => {
        event.preventDefault();
        canvas.hidden = true;
        paint = null;
        draw();
      });
      canvas.addEventListener("webglcontextrestored", () => {
        paint = makePainter(canvas, effect);
        draw();
      });
      return {
        effect,
        paint(time, center) {
          if (paint) paint(time, center);
          else paintFallback(view, effect, time, center);
        },
      };
    });

    let paused = reducedMotion.matches;
    let running = false;
    let elapsed = 0;
    let startedAt = 0;
    let frame = 0;
    let target = null;

    function draw(now = performance.now()) {
      if (slide.hidden || document.hidden) return;
      const time = (elapsed + (running ? (now - startedAt) / 1000 : 0)) % 120;
      const lightPhase = time * Math.PI / 3;
      const orbitPhase = time * Math.PI / 2;
      const centers = {
        light: target || [0.42 + 0.20 * Math.sin(lightPhase), 0.55 + 0.17 * Math.cos(lightPhase)],
        pattern: [0.5, 0.5],
        orbit: [0.5 + 0.13 * Math.cos(orbitPhase), 0.5 + 0.16 * Math.sin(orbitPhase)],
        ripple: target || [0.5, 0.5],
      };
      for (const demo of demos) demo.paint(time, centers[demo.effect]);
    }

    function tick(now) {
      draw(now);
      frame = requestAnimationFrame(tick);
    }

    function syncPlayback() {
      const shouldRun = !paused && !slide.hidden && !document.hidden;
      if (running !== shouldRun) {
        const now = performance.now();
        if (running) elapsed += (now - startedAt) / 1000;
        startedAt = now;
        running = shouldRun;
        cancelAnimationFrame(frame);
        if (running) frame = requestAnimationFrame(tick);
      }
      const english = document.documentElement.lang === "en";
      toggle.textContent = paused
        ? (english ? "Play animation" : "播放动画")
        : (english ? "Pause animation" : "暂停动画");
      if (!running) draw();
    }

    const pointerView = slide.querySelector("[data-demo-pointer]");
    function movePointer(event) {
      const bounds = pointerView.getBoundingClientRect();
      target = [(event.clientX - bounds.left) / bounds.width, 1 - (event.clientY - bounds.top) / bounds.height];
      if (!running) draw();
    }
    pointerView.addEventListener("pointerdown", movePointer);
    pointerView.addEventListener("pointermove", movePointer);
    pointerView.addEventListener("pointerleave", () => {
      target = null;
      if (!running) draw();
    });

    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      paused = !paused;
      syncPlayback();
    });
    reducedMotion.addEventListener("change", event => {
      if (!event.matches) return;
      paused = true;
      syncPlayback();
    });
    document.addEventListener("visibilitychange", syncPlayback);
    new MutationObserver(syncPlayback).observe(slide, { attributes: true, attributeFilter: ["hidden"] });
    syncPlayback();
  }

  document.querySelectorAll("[data-demo-slide]").forEach(installDemos);
})();
