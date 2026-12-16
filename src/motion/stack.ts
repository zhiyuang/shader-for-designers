import type { Motion } from './shared.ts';

export function stack({ lessons, count, wrap, reduce, carousel, showDetail }: Motion) {
  const stack = document.querySelector<HTMLElement>('#stack')!;
  const pile = stack.querySelector<HTMLButtonElement>('.pile')!;
  const stackTitle = stack.querySelector<HTMLButtonElement>('.stack-title')!;
  const scheduleStack = carousel(stack, stack, stackTitle, moveStack);
  const covers = lessons.map(({ art }) => {
    const image = new Image();
    image.alt = '';
    image.src = art;
    pile.append(image);
    return image;
  });
  let topCard = 0;
  let transferring = false;
  let pending = 0;

  function pose(depth: number) {
    const side = depth % 2 ? 1 : -1;
    const lean = depth ? side * (7 + depth * 1.9) : -2;
    return `translate3d(${side * depth * 2.1}%,${-depth * 1.5}%,0) rotate(${lean}deg) scale(${1 - depth * .022})`;
  }

  function arrangeStack() {
    covers.forEach((cover, i) => {
      const depth = wrap(i - topCard);
      cover.style.transform = pose(depth);
      cover.style.zIndex = String(count - depth);
    });
    const lesson = lessons[topCard];
    stackTitle.querySelector('small')!.textContent = lesson.id + ' / ' + String(count).padStart(2, '0');
    stackTitle.querySelector('b')!.textContent = lesson.title;
  }

  async function moveStack(delta: number) {
    scheduleStack();
    if (transferring) {
      pending = delta;
      return;
    }
    const next = wrap(topCard + delta);
    if (reduce.matches) {
      topCard = next;
      arrangeStack();
      return;
    }
    transferring = true;
    // Play the same path backwards to draw the previous cover out from below.
    const first = delta > 0 ? topCard : next;
    const direction = delta > 0 ? 'normal' : 'reverse';
    const animations = covers.map((cover, i) => {
      const depth = wrap(i - first);
      if (depth) {
        return cover.animate([
          { transform: pose(depth) },
          { transform: pose(depth - 1) },
        ], { duration: 760, direction, easing: 'cubic-bezier(.36,0,.16,1)' });
      }
      // Switch layers only when the moving cover has fully cleared the stack.
      const outside = 'translate3d(-149%,-12%,0) rotate(-19deg) scale(1.035)';
      return cover.animate([
        { transform: pose(0), zIndex: count + 1, easing: 'cubic-bezier(.42,0,.24,1)' },
        { transform: outside, zIndex: count + 1, offset: .46 },
        { transform: outside, zIndex: 0, offset: .47, easing: 'cubic-bezier(.52,0,.17,1)' },
        { transform: pose(count - 1), zIndex: 0 },
      ], { duration: 760, direction });
    });
    stackTitle.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 640 });
    await new Promise(resolve => setTimeout(resolve, 320));
    topCard = next;
    arrangeStack();
    await Promise.all(animations.map(animation => animation.finished));
    transferring = false;
    if (pending) {
      const step = pending;
      pending = 0;
      moveStack(step);
    }
  }

  stack.querySelector<HTMLButtonElement>('.back')!.onclick = () => moveStack(-1);
  stack.querySelector<HTMLButtonElement>('.forward')!.onclick = () => moveStack(1);
  pile.onclick = stackTitle.onclick = () => showDetail(topCard);
  arrangeStack();
}
