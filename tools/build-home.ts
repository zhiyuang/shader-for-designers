import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import Mustache from 'mustache';
import english from '../src/home/en.json' with { type: 'json' };
import chinese from '../src/home/zh.json' with { type: 'json' };

const shelf = [
  ['01', 'what-is-a-shader', 'Pixels'],
  ['02', 'coordinates-and-color', 'Coordinates'],
  ['03', 'draw-a-circle', 'Distance'],
  ['04', 'radial-gradients-and-feathering', 'Feathering'],
  ['05', 'animation-and-interaction', 'Motion'],
  ['06', 'dot-patterns', 'Dot Patterns'],
] as const;

export function buildHome() {
  const template = readFileSync('src/home/template.html', 'utf8');
  mkdirSync('en', { recursive: true });
  for (const en of [false, true]) {
    const copy: typeof chinese = en ? english : chinese;
    const root = en ? '../' : '';
    const index = en ? 'en/index.html' : 'index.html';
    const lessons = shelf.map(([id, slug, cover]) => ({
      ...copy.lessons[id], id, cover, href: root + 'lessons/' + id + '-' + slug + '/' + index,
    }));
    const html = Mustache.render(template, {
      ...copy, lessons, root, en,
      lang: en ? 'en' : 'zh-CN',
      otherLang: en ? 'zh-CN' : 'en',
      switchPath: en ? '../index.html' : 'en/index.html',
      playgroundPath: root + 'lessons/playground/' + index,
      startPath: lessons[0].href,
      experimentPath: root + 'experiments/ink-wash/' + index,
    });
    writeFileSync(index, html);
  }
}
