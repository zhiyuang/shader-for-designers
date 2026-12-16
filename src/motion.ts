import { setup } from './motion/shared.ts';
import { books } from './motion/books.ts';
import { arc } from './motion/arc.ts';
import { stack } from './motion/stack.ts';
import copy from './home/zh.json' with { type: 'json' };
import { shelf as catalog } from './home/shelf.ts';

const lessons = catalog.map(([id, slug, name]) => ({
  ...copy.lessons[id], id, name,
  art: '../assets/books/' + id + '.webp',
  href: document.querySelector('script[src^="../assets/"]')
    ? '../lessons/' + id + '-' + slug + '/index.html'
    : '../lessons/' + id + '/',
}));

const motion = setup(lessons);
books(motion);
arc(motion);
stack(motion);
