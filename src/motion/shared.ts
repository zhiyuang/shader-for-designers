export type Lesson = {
  id: string; name: string; label: string; title: string; summary: string; art: string; href: string;
};

export function setup(lessons: Lesson[]) {
  const count = lessons.length;
  const wrap = (n: number, size = count) => ((n % size) + size) % size;
  const detail = document.querySelector('dialog')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const schedules: (() => void)[] = [];

  function carousel(root: HTMLElement, track: HTMLElement, label: HTMLElement, step: (delta: number) => void) {
    document.addEventListener('keydown', event => {
      if (detail.open || event.altKey || event.metaKey || event.ctrlKey) return;
      const { top, bottom } = root.getBoundingClientRect();
      if (top > innerHeight / 2 || bottom <= innerHeight / 2) return;
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    });
    const playback = root.querySelector<HTMLButtonElement>('.playback')!;
    let autoplay = !reduce.matches;
    let hovering = false;
    let inView = false;
    let timer: number | undefined;
    let startX = 0;
    let swiped = false;

    function schedule() {
      window.clearTimeout(timer);
      const playing = autoplay && inView && !hovering && !detail.open && !document.hidden;
      label.setAttribute('aria-live', playing ? 'off' : 'polite');
      if (playing) timer = window.setTimeout(() => step(1), 1200);
    }

    function setAutoplay(enabled: boolean) {
      autoplay = enabled;
      playback.classList.toggle('paused', !enabled);
      playback.ariaLabel = playback.title = enabled ? '暂停自动播放' : '开启自动播放';
      schedule();
    }

    new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= .35;
      schedule();
    }, { threshold: .35 }).observe(root);
    playback.onclick = () => setAutoplay(!autoplay);
    reduce.addEventListener('change', () => setAutoplay(!reduce.matches));
    document.addEventListener('visibilitychange', schedule);
    detail.addEventListener('close', schedule);
    schedules.push(schedule);
    track.onpointermove = event => {
      const over = event.pointerType === 'mouse' && event.target !== root && event.target !== playback;
      if (hovering !== over) {
        hovering = over;
        schedule();
      }
    };
    track.onpointerleave = () => {
      hovering = false;
      schedule();
    };
    track.onpointerdown = event => {
      if ((event.target as Element).closest('a')) return;
      window.clearTimeout(timer);
      startX = event.clientX;
      swiped = false;
      (event.target as HTMLElement).setPointerCapture(event.pointerId);
    };
    track.onpointercancel = schedule;
    track.onpointerup = event => {
      if ((event.target as Element).closest('a')) return;
      schedule();
      const distance = startX - event.clientX;
      if (Math.abs(distance) > 30) {
        swiped = true;
        step(Math.sign(distance));
      }
    };
    track.addEventListener('click', event => {
      if (swiped && event.detail) event.stopPropagation();
    }, true);
    setAutoplay(autoplay);
    return schedule;
  }
  function showDetail(index: number) {
    const book = lessons[wrap(index)];
    detail.querySelector('small')!.textContent = book.label;
    detail.querySelector('h1')!.textContent = book.name;
    detail.querySelector('h2')!.textContent = book.title;
    detail.querySelector('p')!.textContent = book.summary;
    detail.querySelector('img')!.src = book.art;
    detail.querySelector('a')!.href = book.href;
    detail.showModal();
    schedules.forEach(schedule => schedule());
  }
  function smooth(t: number) {
    return t * t * (3 - 2 * t);
  }
  document.querySelector<HTMLButtonElement>('#close')!.onclick = () => detail.close();

  return { lessons, count, wrap, reduce, carousel, showDetail, smooth };
}

export type Motion = ReturnType<typeof setup>;
