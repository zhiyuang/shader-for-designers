import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';

// Lesson 1 embeds videos directly and isolates each interactive demo in its own page.
function relocate(markup: string, prefix: string) {
  return markup.replace(/(src|poster|href)="([^"#]+)"/g, (attr, name, url) =>
    /^(?:[a-z][a-z\d+.-]*:|\/)/i.test(url) ? attr : `${name}="${posix.join(prefix, url)}"`);
}

export function slideExtractor(directory: string, en: boolean) {
  const deck = readFileSync(join(directory, 'slides/index.html'), 'utf8');
  const shared = en ? '../../slides/' : '../slides/';
  const figures = join(directory, 'figures');
  mkdirSync(figures, { recursive: true });

  return (label: string, slide: string) => {
    const section = deck.match(new RegExp(`<section\\b[^>]*\\bid="${slide}"[^>]*>.*?</section>`, 's'))?.[0];
    if (!section) throw new Error(`Missing slide ${slide} in ${directory}`);
    if (slide.startsWith('video-')) {
      const video = section.match(/<video\b.*?<\/video>/s)?.[0];
      if (!video) throw new Error(`Missing video in ${slide}`);
      const player = video.replace('<video ', '<video controls style="display:block;width:100%;height:auto" ');
      return `<figure>\n${relocate(player, 'slides/').replace(/^(?=.)/gm, '  ')}\n</figure>`;
    }

    const script = section.includes('data-demo-slide')
      ? `\n    <script defer src="${shared}course-demos.js"></script>` : '';
    writeFileSync(join(figures, `${slide}.html`), `<!doctype html>
<html lang="${en ? 'en' : 'zh-CN'}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${label}</title>
    <link rel="stylesheet" href="${shared}slides.css">${script}
  </head>
  <body>
    ${relocate(section.replace(' hidden', ''), '../slides/')}
  </body>
</html>
`);
    return `<figure>\n  <iframe loading="lazy" title="${label}" src="figures/${slide}.html"></iframe>\n</figure>`;
  };
}
