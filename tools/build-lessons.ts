import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderPage } from './lesson-page.ts';

const root = join(import.meta.dirname, '../lessons');
const folders = readdirSync(root, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && /^\d\d-/.test(entry.name))
  .map(entry => entry.name).sort();
const selected = new Set(process.argv.slice(2));
const ids = folders.map(name => name.slice(0, 2));
for (const id of selected) {
  if (!ids.includes(id)) throw new Error(`Unknown lesson "${id}". Available: ${ids.join(', ')}`);
}

for (const en of [false, true]) {
  // Navigation needs all titles even for a selective build.
  const course = folders.map(folder => {
    const directory = join(root, folder, en ? 'en' : '');
    const source = readFileSync(join(directory, 'README.md'), 'utf8').trim().replaceAll('\r\n', '\n');
    const [heading, metadata, ...blocks] = source.split('\n\n');
    return { folder, directory, id: folder.slice(0, 2), title: heading.slice(2), metadata, blocks };
  });
  for (const lesson of course) {
    if (selected.size && !selected.has(lesson.id)) continue;
    writeFileSync(join(lesson.directory, 'index.html'), renderPage(lesson, course, en));
    console.log(`Built ${lesson.id} (${en ? 'en' : 'zh'})`);
  }
}
