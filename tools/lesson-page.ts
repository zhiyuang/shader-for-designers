type Lesson = {
  folder: string;
  directory: string;
  id: string;
  title: string;
  metadata: string;
  blocks: string[];
};

const reveals: Record<string, number[]> = {
  '02': [3, 4, 5],
  '03': [1, 3, 4, 5, 7, 8],
  '05': [3, 4, 5],
  '06': [3, 4, 5, 6, 7],
  '07': [3, 4, 5],
  '08': [3, 4, 5, 6, 7, 8],
  '09': [2, 3, 4, 5, 6],
};

function escape(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#x27;');
}

function inline(value: string) {
  return escape(value).replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
}

function embed(id: string, deck: string, assets: string, en: boolean) {
  return (label: string, slide: string) => {
    const fullscreen = slide.startsWith('video-') ? ' allowfullscreen' : '';
    const frame = `<iframe loading="lazy"${fullscreen} title="${label}" src="${deck}?embed=1#${slide}"></iframe>`;
    if (!reveals[id]?.some(n => slide === `slide-${n}`)) return `<figure>\n  ${frame}\n</figure>`;
    return `<figure class="click-reveal">
  ${frame}
  <figcaption class="click-hint">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="${assets}hints/click-still.png">
      <img loading="lazy" src="${assets}hints/click.gif" width="32" height="32" alt="">
    </picture>
    <span>${en ? 'Click blank space<br> to continue' : '点课件空白处<br>看下一步'}</span>
  </figcaption>
</figure>`;
  };
}

function indent(html: string, spaces: number) {
  return html.replace(/^(?=.)/gm, ' '.repeat(spaces));
}

export function renderPage(current: Lesson, course: Lesson[], en: boolean) {
  const { id, title, metadata, blocks, directory } = current;
  const first = id === '01';
  const lessons = en ? '../../' : '../';
  const assets = lessons + '../assets/';
  const lesson = en ? '../' : '';
  const slides = lessons + '../slides/';
  const deckDir = slides + current.folder + (en ? '/en/' : '/');
  const deckLink = blocks.find(block => {
    const path = block.match(/^\[[^\]]+\]\(([^)]+)\)$/)?.[1];
    return path === deckDir + 'index.html' || path === deckDir + 'dist/index.html';
  });
  if (!deckLink) throw new Error(`Missing deck link in ${directory}/README.md`);
  const deck = deckLink.split('](')[1].slice(0, -1);
  const figure = embed(id, deck, assets, en);
  const sections: string[] = [];
  const parts: string[] = [];
  for (const block of blocks) {
    if (block === deckLink) continue;
    const link = block.match(/^\[([^\]]+)\]\(([^#]+)#([a-z0-9-]+)\)$/);
    if (link && link[2] === deck) {
      parts.push(figure(escape(link[1]), link[3]));
    } else if (block.startsWith('## ')) {
      const n = sections.length + 1;
      const heading = `<span aria-hidden="true">${String(n).padStart(2, '0')}</span>${inline(block.slice(3))}`;
      sections.push(`<li><a href="#section-${n}">${first ? heading : heading.replace(' aria-hidden="true"', '')}</a></li>`);
      parts.push(`<div class="slide-heading">\n  <h2 id="section-${n}">${heading}</h2>\n</div>`);
    } else if (block.startsWith('```')) {
      parts.push(`<pre><code>${escape(block.split('\n').slice(1, -1).join('\n'))}</code></pre>`);
    } else if (block.startsWith('# ')) {
      parts.push(`<h1>${inline(block.slice(2))}</h1>`);
    } else {
      parts.push(`<p>${inline(block)}</p>`);
    }
  }

  const playground = `${lessons}playground/${en ? 'en/' : ''}index.html?lesson=${id}`;
  const number = en ? `Lesson ${id}` : `第 ${id} 课`;
  const courseTitle = en ? 'Shader for Designers' : '给设计师的 Shader 课程';
  const contents = en ? 'Contents' : '本课目录';
  const cover = first && !en
    ? `<img src="${deckDir}assets/course-cover.webp" width="1920" height="1080" alt=""><div>给设计师的<br><b>shader</b> 课程</div>`
    : `<img src="${id === '09' ? lesson : ''}cover.png" width="${first ? 960 : 1920}" height="${first ? 540 : 1080}" alt="">`;
  const presenter = slides + '01-what-is-a-shader/assets/presenter.png';
  const links = course.map(item => {
    const active = item === current ? ' aria-current="page"' : '';
    const href = lessons + item.folder + (en ? '/en/' : '/index.html');
    return `<a href="${href}"${active}><small>${item.id}</small>${escape(item.title)}</a>`;
  }).join('\n');
  const distance = (item: Lesson) => Math.abs(Number(item.id) - Number(id));
  const related = course.filter(item => item !== current)
    .sort((a, b) => distance(a) - distance(b) || Number(b.id) - Number(a.id))
    .slice(0, 2).map(item => {
      const href = lessons + item.folder + (en ? '/en/index.html' : '/index.html');
      const label = en ? `Lesson ${item.id}` : `第 ${item.id} 课`;
      return `<a href="${href}"><small>${label}</small>${escape(item.title)}</a>`;
    });
  if (related.length) parts.push(`<nav class="related-lessons" aria-labelledby="related-lessons">
  <h2 id="related-lessons">${en ? 'Keep learning' : '继续学习'}</h2>
  <div>${related.join('')}</div>
  <a class="playground-link" href="${playground}">${en ? 'Try this shader in the playground' : '在 Playground 中试试本课的 Shader'} &rarr;</a>
</nav>`);
  const topbar = `<header class="coursebar">
  <nav aria-label="${en ? 'Course navigation' : '课程导航'}">
    <span class="brand">
      <a class="home-icon" href="${lessons}../${en ? 'en/' : ''}index.html" aria-label="${en ? 'Course homepage' : '课程首页'}"><img width="26" height="26" src="${assets}brand/reader.svg" alt=""></a>
      <span>${courseTitle}</span>
    </span>
    <a class="playground-nav" target="_blank" rel="noopener" href="${playground}"${en && !first ? ' lang="en"' : ''}>${en ? 'Playground' : '动手试一试'}</a>
    <details class="picker">
      <summary>${number}<i aria-hidden="true"></i></summary>
      <div class="options">
${indent(links, 8)}
      </div>
    </details>
    <span class="rule"></span>
    <a class="language" href="${en ? '../' : 'en/'}" hreflang="${en ? 'zh-CN' : 'en'}" aria-label="${en ? '切换到中文' : 'Switch to English'}">
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>
      <span lang="${en ? 'zh-CN' : 'en'}">${en ? '中文' : 'EN'}</span>
    </a>
    <a class="github-link" target="_blank" rel="noopener" href="https://github.com/zhiyuang/shader-for-designers" aria-label="${en ? 'View course source on GitHub' : '在 GitHub 上查看课程源码'}" title="${en ? 'View course source on GitHub' : '在 GitHub 上查看课程源码'}"><img src="${assets}brand/github.svg" width="18" height="18" alt=""></a>
  </nav>
</header>`;
  const header = `<header class="lesson-head">
  <div class="cover" aria-hidden="true">
    ${cover}
  </div>
  <div class="identity">
    <p class="eyebrow">${inline(metadata)}</p>
    <h1>${inline(title)}</h1>
    <div class="deck-link">
      <span class="author"><img src="${presenter}" width="18" height="18" alt="">${en ? 'Gavin' : '盖文'}</span>
      ${inline(deckLink)}
    </div>
  </div>
</header>
<details class="contents">
  <summary>${contents} <span>${sections.length} ${en ? 'sections' : '个小节'}</span></summary>
  <nav aria-label="${contents}">
    <ol>
${indent(sections.join('\n'), 6)}
    </ol>
  </nav>
</details>`;
  const article = [header, ...parts].map(part => part.startsWith('<pre>') ? '        ' + part : indent(part, 8)).join('\n');
  return `<!doctype html>
<html lang="${en ? 'en' : 'zh-CN'}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${escape(title)} · ${first ? courseTitle : 'Shader for Designers'}</title>
    <link rel="icon" href="${assets}brand/reader.svg">
    <link rel="stylesheet" href="${lesson}article.css">
    <script defer src="${assets}scripts/course-language.js"></script>
    <script defer src="${assets}scripts/topbar.js"></script>
  </head>
  <body>
${indent(topbar, 4)}
    <main>
      <article>
${article}
      </article>
    </main>
  </body>
</html>
`;
}
