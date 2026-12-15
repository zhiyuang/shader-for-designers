// Matching element IDs make browsers scroll the article as lazy iframes load.
// Treat the fragment as a deck key only, in both embedded and full views.
const slides = [...document.querySelectorAll(".slide")];
const slideHashes = slides.map(slide => `#${slide.dataset.slideId}`);

if (new URLSearchParams(location.search).has("embed")) {
  // Keep only the assigned slide before course-demos.js initializes its WebGL canvases.
  const slide = slides[slideHashes.indexOf(location.hash)] ?? slides[0];
  document.documentElement.classList.add("embedded");
  document.body.replaceChildren(slide);
  slide.hidden = false;
  const video = slide.querySelector("video");
  if (video) {
    slide.replaceChildren(video);
    video.controls = true;
  }
} else {
  startDeck();
}

function startDeck() {
  const english = document.documentElement.lang === "en";
  const stage = document.getElementById("stage");
  const viewer = stage.parentElement;
  const previous = document.getElementById("previous");
  const next = document.getElementById("next");
  const position = document.getElementById("position");
  const fullscreen = document.getElementById("fullscreen");
  const videoMenu = document.getElementById("video-menu");
  let active = 0;

  function showSlide(index) {
    const lastSlide = slides[active];
    active = Math.max(0, Math.min(slides.length - 1, index));
    const slide = slides[active];
    slides.forEach((slide, number) => { slide.hidden = number !== active; });
    if (lastSlide !== slide && lastSlide.classList.contains("video-slide")) {
      lastSlide.querySelector("video").load();
      setVideoState(lastSlide, "ready");
      lastSlide.querySelector(".video-error").hidden = true;
    }
    videoMenu.open = false;
    previous.disabled = active === 0;
    next.disabled = active === slides.length - 1;
    position.value = `${active + 1} / ${slides.length}`;

  }

  function showFromHash() {
    const index = slideHashes.indexOf(location.hash);
    showSlide(index < 0 ? 0 : index);
  }

  function goTo(index) {
    if (index < 0 || index >= slides.length || index === active) return;
    history.replaceState(null, "", slideHashes[index]);
    showSlide(index);
  }

  async function toggleFullscreen() {
    if (!document.fullscreenEnabled) return;
    if (document.fullscreenElement === viewer) await document.exitFullscreen();
    else await viewer.requestFullscreen();
  }

  previous.addEventListener("click", () => goTo(active - 1));
  next.addEventListener("click", () => goTo(active + 1));
  fullscreen.hidden = !document.fullscreenEnabled;
  fullscreen.addEventListener("click", toggleFullscreen);
  document.addEventListener("fullscreenchange", () => {
    fullscreen.textContent = document.fullscreenElement === viewer
      ? (english ? "Exit fullscreen" : "退出全屏")
      : (english ? "Fullscreen" : "全屏");
  });

  stage.addEventListener("click", event => {
    const slide = event.target.closest(".slide");
    if (!slide || slide.classList.contains("video-slide")) return;
    if (event.defaultPrevented || event.detail > 1 || window.getSelection()?.toString()) return;
    if (!event.target.closest("button, a, canvas, [data-demo-pointer]")) goTo(active + 1);
  });

  function setVideoState(slide, state) {
    const play = slide.querySelector(".video-play");
    const actions = english
      ? { ready: "Play ", paused: "Resume ", playing: "Pause ", ended: "Replay " }
      : { ready: "播放", paused: "继续播放", playing: "暂停", ended: "重播" };
    slide.dataset.videoState = state;
    play.setAttribute("aria-label", `${actions[state]}${slide.getAttribute("aria-label")}`);
    play.firstElementChild.textContent = state === "playing" ? "Ⅱ" : state === "ended" ? "↻" : "▶";
  }

  for (const slide of document.querySelectorAll(".video-slide")) {
    const video = slide.querySelector("video");
    const play = slide.querySelector(".video-play");
    const errorMessage = slide.querySelector(".video-error");
    play.addEventListener("click", () => {
      if (!video.paused) {
        video.pause();
        return;
      }
      errorMessage.hidden = true;
      video.play().catch(error => {
        if (error.name !== "AbortError" && !slide.hidden) errorMessage.hidden = false;
      });
    });
    slide.querySelector(".video-next").addEventListener("click", () => goTo(active + 1));
    video.addEventListener("playing", () => { if (!slide.hidden) setVideoState(slide, "playing"); });
    video.addEventListener("pause", () => { if (!slide.hidden && !video.ended) setVideoState(slide, "paused"); });
    video.addEventListener("ended", () => { if (!slide.hidden) setVideoState(slide, "ended"); });
  }

  videoMenu.addEventListener("click", event => {
    const link = event.target.closest("a");
    if (!link) return;
    event.preventDefault();
    videoMenu.open = false;
    goTo(slideHashes.indexOf(link.hash));
  });

  window.addEventListener("hashchange", showFromHash);
  document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
    if (event.target.closest("input, textarea, select, [contenteditable]")) return;
    if (event.key.toLowerCase() === "f") {
      toggleFullscreen();
      event.preventDefault();
    }
  });

  showFromHash();
}
