import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build, transform } from 'esbuild';
import { shelf } from '../src/home/shelf.ts';
import copy from '../src/home/zh.json' with { type: 'json' };
import { origin } from './seo.ts';

const read = (file: string) => readFileSync(file, 'utf8');
const json = (value: unknown) => JSON.stringify(value, null, 2).replaceAll('<', '\\u003c');

export async function buildMotionDownloads(art: Record<string, string>) {
  const page = read('motion/index.html');
  const dialog = page.match(/<dialog\b[\s\S]*?<\/dialog>/)?.[0];
  if (!dialog) throw new Error('Missing motion detail dialog');
  const lessons = shelf.map(([id, , name]) => ({
    id, name, ...copy.lessons[id], href: origin + '/lessons/' + id + '/',
  }));
  const covers = Object.fromEntries(shelf.map(([id]) => [id, art[id + '.webp']]));
  const paper = 'data:image/svg+xml;base64,' + readFileSync('assets/books/paper.svg', 'base64');
  const colors = read('src/styles/theme.css').match(/--color-book-\d+-(?:bg|text):[^;]+;/g);
  const output = 'assets/downloads';
  mkdirSync(output, { recursive: true });

  for (const effect of ['books', 'arc', 'stack']) {
    const section = page.match(new RegExp(`<section id="${effect}"[^]*?</section>`))?.[0];
    const link = section?.match(/<a class="download" href=".*?\/([\w-]+\.html)" download>.*?<\/a>/);
    if (!section || !link) throw new Error('Missing motion download for ' + effect);
    const css = await transform(`
      :root {
        --font-text: system-ui, sans-serif;
        --font-code: ui-monospace, monospace;
        ${effect === 'books' ? colors?.join('\n') : ''}
      }
      ${read('src/styles/motion-shared.css')}
      ${read('src/styles/motion-' + effect + '.css')}
    `.replaceAll('../books/paper.svg', paper), { loader: 'css' });

    const js = await build({
      stdin: {
        contents: `
          import { setup } from './shared.ts';
          import { ${effect} } from './${effect}.ts';
          const lessons = ${json(lessons)};
          const covers = JSON.parse(document.getElementById('covers').textContent);
          ${effect}(setup(lessons.map(book => ({ ...book, art: covers[book.id] }))));
        `,
        resolveDir: 'src/motion',
      },
      bundle: true, write: false, format: 'iife', charset: 'utf8',
    });

    // Keep large image data separate so the animation code stays easy to edit.
    writeFileSync(output + '/' + link[1], `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>${section.match(/aria-label="([^"]+)"/)?.[1]} · Shader for Designers</title>
  <style>
${css.code}</style>
</head>
<body>
  <main>
    ${section.replace(link[0], '')}
  </main>
  ${dialog}
  <script type="application/json" id="covers">
${json(covers)}
  </script>
  <script>
${js.outputFiles[0].text}</script>
</body>
</html>
`);
  }
}
