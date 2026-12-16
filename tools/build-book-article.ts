import { readFileSync, writeFileSync } from 'node:fs';
import Mustache from 'mustache';
import enCopy from '../src/home/en.json' with { type: 'json' };
import zhCopy from '../src/home/zh.json' with { type: 'json' };
import { shelf } from '../src/home/shelf.ts';

const demos = new Map([['books', 'bookshelf'], ['arc', 'arc-carousel'], ['stack', 'stacked-cards']]);
const sections = ['paper', 'experiments', 'books', 'arc', 'stack', 'conclusion'];
const root = 'experiments/book-motion/';

function inline(text: string) {
  return Mustache.escape(text).replaceAll('&#x2F;', '/').replaceAll('&#x60;', '`').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2">$1</a>');
}

export function buildBookArticle() {
  const template = readFileSync(root + 'template.mustache', 'utf8');
  for (const en of [false, true]) {
    const edition = en ? 'en/' : '';
    const base = en ? '../../../' : '../../';
    const copy = en ? enCopy : zhCopy;
    const [title, ...blocks] = readFileSync(root + edition + 'README.md', 'utf8').trim().split(/\n\n+/);
    let heading = 0;
    const body = blocks.map(block => {
      if (block.startsWith('##')) {
        const level = block.startsWith('###') ? 'h3' : 'h2';
        return `<div class="slide-heading"><${level} id="${sections[heading++]}">${inline(block.replace(/^#+ /, ''))}</${level}></div>`;
      }
      if (block.startsWith('1. ')) {
        const items = block.split('\n').map(item => `<li>${inline(item.replace(/^\d+\. /, ''))}</li>`);
        return `<ol>${items.join('')}</ol>`;
      }
      const illustration = block.match(/^!\[(.+?)\]\((\.\.\/)?workflow\.svg\)$/);
      if (illustration) {
        const labels = illustration[1].split(' → ').map(label => `<span>${inline(label)}</span>`).join('');
        return `<figure class="workflow"><img src="${illustration[2] ?? ''}workflow.svg" alt="" width="162" height="26">
          <figcaption>${labels}</figcaption></figure>`;
      }
      const prompt = block.match(/^> \*\*(.+?)\*\*\n> (.+)$/);
      if (prompt) {
        return `<blockquote><small>${inline(prompt[1])}</small>${inline(prompt[2])}</blockquote>`;
      }
      const embed = block.match(/^\[(.*?)\]\(#(\w+)\)$/);
      if (!embed) return '<p>' + inline(block) + '</p>';
      const [, label, id] = embed;
      if (id === 'book') return null;
      const file = demos.get(id);
      if (!file) throw new Error('Unknown motion demo ' + id);
      const src = base + 'assets/downloads/' + file + '.html';
      return `<figure><iframe loading="lazy" title="${inline(label)}" src="${src}"></iframe>
        <figcaption><a href="${base}motion/index.html#${id}">${en ? 'Full demo' : '打开演示'}</a>
        <a href="${src}" download>${en ? 'Download HTML' : '下载 HTML'}</a></figcaption></figure>`;
    });
    if (heading !== sections.length) throw new Error('Check book article section anchors');
    const book = body.indexOf(null);
    if (book < 0) throw new Error('Missing homepage book');
    const html = Mustache.render(template, {
      ...copy, base, edition, en, title: title.slice(2),
      before: body.slice(0, book).join('\n'),
      after: body.slice(book + 1).join('\n'),
      entries: shelf.map(([id]) => ({ id, ...copy.lessons[id] })),
      other: en ? '../index.html' : 'en/index.html',
    });
    writeFileSync(root + edition + 'index.html', html);
  }
}
