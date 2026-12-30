"use strict";
const el = id => document.getElementById(id);
const canvas = el("preview"), editor = el("source"), selector = el("lesson");
const gl = canvas.getContext("webgl2", {alpha:false});
const query = new URLSearchParams(location.search);
const en = document.documentElement.lang === "en";
// Forward links saved before the English page had its own path.
if (!en && query.get("lang") === "en") {
  const target = new URL(el("lang").href);
  query.delete("lang");
  target.search = query.toString();
  location.replace(target);
}
const lesson = query.get("lesson");
const experiment = query.get("experiment") ?? (lesson ? null : "ink-wash");
let index = Math.max(0, presets.findIndex(p => experiment !== null
  ? p.experiment === experiment
  : p.folder?.slice(0,2) === lesson));
const drafts = presets.map(p => p.source);
let program, uniforms, started, frame, message = "", detail = "";
let pausedAt = null;
const mouse = [0.5, 0.5];
const strings = {
  ok:["运行成功","Running"], dirty:["已修改，运行后查看结果","Edited — run to preview"],
  error:["编译失败","Compilation failed"], unavailable:["此浏览器无法使用 WebGL 2","WebGL 2 is unavailable in this browser"]
};
const highlighted = el("highlight");
function alignHighlight() {
  highlighted.style.width = editor.clientWidth + "px";
  highlighted.style.height = editor.clientHeight + "px";
  highlighted.scrollTop = editor.scrollTop;
  highlighted.scrollLeft = editor.scrollLeft;
}
function highlightSource() {
  highlighted.innerHTML = shaderSyntax.highlight(editor.value) + "\n";
  alignHighlight();
}
editor.addEventListener("scroll", alignHighlight);
new ResizeObserver(alignHighlight).observe(editor);
function status(key, log = "") {
  message = key; detail = log;
  el("status").textContent = strings[key][Number(en)] + (log ? "\n"+log : "");
  el("status").classList.toggle("error", key === "error" || key === "unavailable");
}
function labels() {
  const preset = presets[index];
  const language = en ? "en" : "zh";
  const inkWash = preset.experiment === "ink-wash";
  el("inkControls").hidden = !inkWash;
  canvas.parentElement.classList.toggle("square", inkWash || Boolean(preset.texture));
  el("previewHint").textContent = preset.hint?.[language] ?? ([0,4].includes(index)
    ? (en ? "Move the pointer on the canvas" : "移动指针与画布互动")
    : (en ? "Shader output" : "着色器输出"));
  el("lessonLabel").textContent = preset.experiment ? (en ? "Experiment" : "实验") : (en ? "Lesson" : "课程");
  el("currentNumber").textContent = preset.folder?.slice(0,2) ?? "✦";
  el("currentTitle").textContent = presets[index][language];
  const buttons = presets.map((preset,i) => {
    const button = document.createElement("button");
    const number = document.createElement("span");
    number.className = "number";
    number.textContent = preset.folder?.slice(0,2) ?? "✦";
    button.append(number, document.createTextNode(preset[language]));
    if (i === index) button.setAttribute("aria-current","true");
    button.onclick = () => {
      closePicker();
      if (index === i) return;
      index = i; editor.value = drafts[index]; highlightSource();
      mouse.fill(0.5); labels(); syncURL(); run();
    };
    return button;
  });
  const groups = [false,true].map(experiment => {
    const group = document.createElement("div");
    const heading = document.createElement("div");
    heading.className = "choice-group";
    heading.textContent = experiment ? (en ? "Experiments" : "实验") : (en ? "Lessons" : "课程");
    group.setAttribute("role","group");
    group.setAttribute("aria-label",heading.textContent);
    group.append(heading,...buttons.filter((_,i) => Boolean(presets[i].experiment) === experiment));
    return group;
  });
  el("choices").replaceChildren(...groups);
  el("read").hidden = Boolean(preset.experiment);
  if (preset.experiment) el("read").removeAttribute("href");
  else if (/^\/(?:en\/)?playground\//.test(location.pathname)) {
    el("read").href = "../lessons/" + preset.folder.slice(0,2) + "/";
  } else {
    el("read").href = en ? "../../" + preset.folder + "/en/index.html" : "../" + preset.folder + "/index.html";
  }
  el("lang").search = presetQuery(preset);
  if (message) status(message,detail);
}
function presetQuery(preset) {
  return new URLSearchParams(preset.experiment
    ? {experiment:preset.experiment}
    : {lesson:preset.folder.slice(0,2)}).toString();
}
function syncURL() {
  const url = new URL(location.href);
  url.search = presetQuery(presets[index]);
  if (location.protocol !== "file:") history.replaceState(null,"",url);
}
function draw() {
  if (!program) return;
  const scale = Math.min(devicePixelRatio,2);
  const width = Math.max(1,Math.round(canvas.clientWidth * scale));
  const height = Math.max(1,Math.round(canvas.clientHeight * scale));
  if (canvas.width !== width || canvas.height !== height || !el("dimensions").textContent) {
    canvas.width = width;
    canvas.height = height;
    el("dimensions").textContent = width + " × " + height;
  }
  gl.viewport(0,0,width,height);
  gl.uniform2f(uniforms.uResolution,width,height);
  gl.uniform1f(uniforms.uTime,((pausedAt ?? performance.now())-started)/1000);
  gl.uniform1f(uniforms.uControl, el("density").valueAsNumber);
  for (const name of ["uCenter","uMouse"]) gl.uniform2f(uniforms[name],...mouse);
  gl.drawArrays(gl.TRIANGLES,0,3);
}
function setPaused(time) {
  pausedAt = time;
  el("pause").textContent = time === null ? (en ? "Pause" : "暂停") : (en ? "Resume" : "继续");
}
el("density").oninput = draw;
el("pause").onclick = () => {
  if (pausedAt === null) {
    cancelAnimationFrame(frame);
    setPaused(performance.now());
    draw();
  } else {
    started += performance.now() - pausedAt;
    setPaused(null);
    animate();
  }
};
function animate() {
  draw();
  if (uniforms.uTime !== null) frame = requestAnimationFrame(animate);
}
let texture;
function loadTexture() {
  if (texture) return;
  texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  const image = new Image();
  image.onload = () => {
    // Match the square crop and UV origin in the Course 09 deck.
    const square = document.createElement("canvas");
    const size = image.naturalWidth;
    square.width = square.height = size;
    square.getContext("2d").drawImage(image, 0, 68, size, size, 0, 0, size, size);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, square);
    gl.generateMipmap(gl.TEXTURE_2D);
    draw();
  };
  image.src = tigerImage;
}
function run() {
  if (!gl) {status("unavailable"); return;}
  try {
    const next = makeProgram(gl,editor.value,vertexSource,"");
    cancelAnimationFrame(frame);
    gl.useProgram(next);
    if (program) gl.deleteProgram(program);
    program = next;
    if (presets[index].texture) loadTexture();
    uniforms = Object.fromEntries(["uResolution","uMouse","uCenter","uTime","uControl"].map(n=>[n,gl.getUniformLocation(program,n)]));
    setPaused(null);
    started = performance.now(); animate(); status("ok");
  } catch (e) {status("error",e.message);}
}
function closePicker() {
  selector.open = false;
  selector.querySelector("summary").focus();
}
selector.onkeydown = e => {
  if (e.key === "Escape" && selector.open) {e.preventDefault(); closePicker(); return;}
  if (!["ArrowDown","ArrowUp","Home","End"].includes(e.key)) return;
  e.preventDefault();
  const options = Array.from(el("choices").querySelectorAll("button"));
  const current = options.indexOf(document.activeElement);
  selector.open = true;
  const next = e.key === "Home" ? 0 : e.key === "End" ? options.length-1 :
    current < 0 ? index : (current + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length;
  options[next].focus();
};
document.addEventListener("pointerdown", e => {if (!selector.contains(e.target)) selector.open = false;});
selector.addEventListener("focusout", e => {if (!selector.contains(e.relatedTarget)) selector.open = false;});
// Keep edits across the page navigation when tab storage is available.
const draftKey = "shader-playground:drafts:v1";
try {
  const saved = JSON.parse(sessionStorage.getItem(draftKey) || "{}");
  presets.forEach((p,i) => {
    const value = saved[p.experiment || p.folder];
    if (typeof value === "string") drafts[i] = value;
  });
} catch {}
el("lang").addEventListener("click", () => {
  const edits = Object.fromEntries(presets.flatMap((p,i) => drafts[i] === p.source
    ? [] : [[p.experiment || p.folder,drafts[i]]]));
  try {sessionStorage.setItem(draftKey, JSON.stringify(edits));} catch {}
});
editor.oninput = () => {highlightSource(); drafts[index] = editor.value; status(gl?"dirty":"unavailable");};
function runFromEditor() {
  run();
  const preset = presets[index];
  if (editor.value !== preset.source && (message === "ok" || message === "error")) {
    window.courseAnalytics?.editedShaderRun(preset, message);
  }
}
el("run").onclick = runFromEditor;
editor.onkeydown = e => {if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {e.preventDefault(); runFromEditor();}};
canvas.onpointermove = e => {
  const r = canvas.getBoundingClientRect();
  mouse[0] = (e.clientX-r.left)/r.width; mouse[1] = 1-(e.clientY-r.top)/r.height; draw();
};
new ResizeObserver(draw).observe(canvas);
editor.value = drafts[index]; highlightSource(); labels(); run();
