import type { Motion } from './shared.ts';

export function books({ lessons, count, wrap, reduce, carousel, showDetail, smooth }: Motion) {
  const shelf = document.querySelector<HTMLElement>('.rack')!;
  const open = document.querySelector<HTMLButtonElement>('#open')!;
  let selected = 4;
  let position = selected;
  let frame = 0;
  let from = position;
  let started = 0;
  let duration = 0;
  let caption = selected;
  const schedule = carousel(document.querySelector<HTMLElement>('.books')!, shelf, open, move);
  const tabs = lessons.map(({ id, title }, i) => {
    const button = document.createElement('button');
    button.textContent = id;
    button.ariaLabel = title;
    button.onclick = () => move(wrap(i - selected + count / 2) - count / 2);
    document.querySelector('.index')!.append(button);
    return button;
  });
  function move(delta: number) {
    selected += delta;
    schedule();
    if (delta) {
      from = position;
      started = performance.now();
      duration = 650 + 225 * Math.max(0, Math.abs(selected - from) - 1);
    }
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function updateCaption(index: number) {
    const book = lessons[wrap(index)];
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === wrap(index))));
    open.querySelector('b')!.textContent = book.name;
    open.querySelector('small')!.textContent = book.label + '  /  ' + book.title;
    if (caption !== index && !reduce.matches) {
      open.animate([{ opacity: .2, transform: 'translateY(9px)' }, { opacity: 1, transform: 'none' }],
        { duration: 220, easing: 'ease-out' });
    }
    caption = index;
  }

  function makeBook(index: number) {
    const { id, art, title, name } = lessons[wrap(index)];
    const button = document.createElement('button');
    button.tabIndex = -1;
    button.ariaLabel = title;
    button.style.setProperty('--ink', 'var(--color-book-' + id + '-text)');
    button.style.setProperty('--cloth', 'var(--color-book-' + id + '-bg)');
    button.innerHTML = `<span class="volume">
      <span class="spine"><img alt="" src="${art}"><b>${name}</b><small>${id}</small></span>
      <img class="front" alt="" src="${art}">
    </span>`;
    button.onclick = () => index === caption ? showDetail(caption) : move(index - selected);
    shelf.append(button);
    return button;
  }

  // Keep a window of repeated volumes around the current fractional shelf position.
  const visible = new Map<number, HTMLButtonElement>();
  let radius = 0;
  function draw(now: number) {
    const progress = duration && !reduce.matches ? Math.max(0, Math.min(1, (now - started) / duration)) : 1;
    // Ease into the glide and let the last few degrees settle more slowly.
    const eased = 1 - (1 - progress) ** 4 * (1 + 4 * progress);
    position = from + (selected - from) * eased;
    const center = Math.round(position);
    if (center !== caption || !visible.size) updateCaption(center);
    for (const [i, button] of visible) {
      if (Math.abs(i - center) > radius) {
        button.remove();
        visible.delete(i);
      }
    }
    // Keep the surrounding spines on a fixed pitch. Transfer the space for
    // one open cover between neighbors independently of their rotation.
    for (let i = center - radius; i <= center + radius; i++) {
      if (!visible.has(i)) visible.set(i, makeBook(i));
      const button = visible.get(i)!;
      const offset = i - position;
      const side = Math.sign(offset);
      const distance = Math.min(1, Math.abs(offset));
      const spread = smooth(distance);
      const x = offset * 21 + side * spread * 26;
      const face = 1 - spread;
      const closed = side < 0 ? 86.2 : 90;
      const angle = closed - (closed - 9) * face ** 1.6;
      // Anchor the near edge at the shelf plane as the jacket swings back.
      const radians = angle * Math.PI / 180;
      const depth = (100 / 3) * Math.sin(radians) + 8.5 * Math.cos(radians);
      button.style.transform = `translate3d(${x}em,0,0) rotate(${-3 * face}deg)`;
      button.style.zIndex = String(Math.round(face * 100));
      button.style.setProperty('--turn', angle + 'deg');
      button.style.setProperty('--depth', -depth + 'em');
      button.style.setProperty('--shade', String(.42 * spread));
      button.style.setProperty('--print', String(smooth(Math.min(1, spread * 3))));
      button.toggleAttribute('data-front', i === caption);
    }
    frame = progress === 1 ? 0 : requestAnimationFrame(draw);
  }

  new ResizeObserver(() => {
    radius = Math.ceil(shelf.clientWidth / (.4 * shelf.clientHeight)) + 1;
    move(0);
  }).observe(shelf);
  document.querySelector<HTMLButtonElement>('#prev')!.onclick = () => move(-1);
  document.querySelector<HTMLButtonElement>('#next')!.onclick = () => move(1);
  open.onclick = () => showDetail(caption);
}
