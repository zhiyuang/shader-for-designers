import type { Motion } from './shared.ts';

export function arc({ lessons, count, wrap, reduce, carousel, showDetail, smooth }: Motion) {
  const arc = document.querySelector<HTMLElement>('#arc')!;
  const focus = arc.querySelector<HTMLElement>('.focus')!;
  const scheduleArc = carousel(arc, arc, focus, moveArc);
  // Two laps let the farthest card wrap around outside the clipped arc.
  let arcPosition = 0;
  let target = 0;
  let active = -1;
  let arcFrame = 0;
  const orbit = arc.querySelector('.orbit')!;
  const dots = lessons.map(({ title }, i) => {
    const dot = document.createElement('button');
    dot.ariaLabel = title;
    dot.onclick = () => moveArc(wrap(i - target + count / 2) - count / 2);
    arc.querySelector('.dots')!.append(dot);
    return dot;
  });
  const tiles = [...lessons, ...lessons].map(({ art, title }, i) => {
    const card = document.createElement('button');
    card.tabIndex = -1;
    card.ariaLabel = title;
    card.onclick = () => {
      const center = Math.round(arcPosition);
      const offset = wrap(i - center + count, tiles.length) - count;
      if (offset === 0) showDetail(active);
      else moveArc(center + offset - target);
    };
    card.innerHTML = `<img src="${art}" alt="">`;
    orbit.append(card);
    return card;
  });

  function renderArc() {
    const center = Math.round(arcPosition);
    const index = wrap(center);
    if (index !== active) {
      active = index;
      focus.querySelector('h2')!.textContent = lessons[index].title;
      focus.querySelector('p')!.textContent = lessons[index].summary;
      dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === index)));
      if (!reduce.matches) {
        for (const text of focus.querySelectorAll('h2,p')) {
          text.animate([{ opacity: .15, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
            { duration: 210, easing: 'ease-out' });
        }
      }
    }
    tiles.forEach((card, i) => {
      const offset = wrap(i - center + count, tiles.length) - count;
      const distance = center + offset - arcPosition;
      card.hidden = Math.abs(distance) > 3.8;
      if (card.hidden) return;
      const angle = distance * .39;
      const emphasis = smooth(Math.max(0, 1 - Math.abs(distance)));
      const radius = 3.22;
      const x = Math.sin(angle) * radius;
      const y = (1 - Math.cos(angle)) * radius + .12 * (1 - emphasis);
      card.style.transform = `translate(-50%,-50%) translate3d(${x}em,${y}em,0) rotate(${angle}rad) scale(${.68 + .32 * emphasis})`;
      card.style.zIndex = String(Math.round(10 * emphasis));
    });
  }

  function moveArc(delta: number) {
    scheduleArc();
    cancelAnimationFrame(arcFrame);
    target += delta;
    const start = performance.now();
    const origin = arcPosition;
    const ms = 640 + 120 * Math.max(0, Math.abs(target - origin) - 1);
    function tick(now: number) {
      const t = reduce.matches ? 1 : Math.max(0, Math.min(1, (now - start) / ms));
      arcPosition = origin + (target - origin) * smooth(t);
      renderArc();
      if (t < 1) arcFrame = requestAnimationFrame(tick);
    }
    arcFrame = requestAnimationFrame(tick);
  }

  arc.querySelector<HTMLButtonElement>('.back')!.onclick = () => moveArc(-1);
  arc.querySelector<HTMLButtonElement>('.forward')!.onclick = () => moveArc(1);
  arc.querySelector<HTMLButtonElement>('.details')!.onclick = () => showDetail(active);
  renderArc();
}
