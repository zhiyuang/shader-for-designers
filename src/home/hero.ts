declare const CourseBook: typeof import('./book.ts');

// The book loops silently; the shelf entries provide lesson navigation.
(() => {
  const stage = document.querySelector<HTMLElement>('.folio-stage');
  const entries = [...document.querySelectorAll('.shelf .entry')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const bundleName = location.protocol === 'file:' ? '.book-3d.local.js' : 'book-3d.min.js';
  const url = new URL(bundleName, (document.currentScript as HTMLScriptElement).src);
  let book: Awaited<ReturnType<typeof CourseBook.create>> | null = null;
  let bundle: Promise<void> | undefined;
  let generation = 0,
    visible = true;
  const controls = document.querySelector<HTMLElement>('.book-timeline');
  const slider = controls?.querySelector('input');
  const toggle = controls?.querySelector('button');
  // Start the article on the comparison frame. The homepage still autoplays.
  let paused = !!controls || reduce.matches;
  let progressFrame = 0;
  function reportTime() {
    if (!slider || !book) return;
    slider.value = String(Math.round(book.time));
    progressFrame = requestAnimationFrame(reportTime);
  }
  if (slider && toggle) {
    slider.oninput = () => {
      paused = true;
      book?.seek(slider.valueAsNumber);
      sync();
    };
    toggle.onclick = () => {
      paused = !paused;
      sync();
    };
  }
  async function start() {
    const id = ++generation;
    if (controls) controls.hidden = true;
    book?.dispose();
    book = null;
    if ((reduce.matches && !controls) || !stage || !entries.length) return;
    try {
      bundle ??= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = url.href;
        script.onload = () => resolve();
        script.onerror = reject;
        document.head.append(script);
      });
      await bundle;
      if (id !== generation) return;
      const next = await CourseBook.create(stage, entries, () => {
        if (controls) controls.hidden = true;
        book = null;
      });
      if (id !== generation) {
        next.dispose();
        return;
      }
      book = next;
      if (controls && slider) {
        controls.hidden = false;
        slider.max = String(next.duration);
        slider.value = String(next.time);
      }
      sync();
    } catch {
      /* The printed cover stays visible if 3D is unavailable. */
    }
  }
  function sync() {
    const playing = visible && !document.hidden && !paused;
    book?.setPlaying(playing);
    if (toggle) {
      toggle.textContent = (paused ? toggle.dataset.play : toggle.dataset.pause)!;
      cancelAnimationFrame(progressFrame);
      if (playing) reportTime();
    }
  }
  if (!stage) return;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(controls?.closest('figure') ?? stage);
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', () => {
    paused = reduce.matches;
    if (controls) sync();
    else start();
  });
  start();
})();
