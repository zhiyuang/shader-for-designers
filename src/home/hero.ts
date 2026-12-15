declare const CourseBook: typeof import('./book.ts');

// The book loops silently; the five shelf entries provide lesson navigation.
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
  async function start() {
    const id = ++generation;
    book?.dispose();
    book = null;
    if (reduce.matches || !stage || !entries.length) return;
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
        book = null;
      });
      if (id !== generation) {
        next.dispose();
        return;
      }
      book = next;
      sync();
    } catch {
      /* The printed cover stays visible if 3D is unavailable. */
    }
  }
  function sync() {
    book?.setPlaying(visible && !document.hidden);
  }
  if (!stage) return;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(stage);
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener('change', start);
  start();
})();
