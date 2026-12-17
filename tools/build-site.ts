// Keep translations beside their sources and publish them under /en/.
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { addSeo, origin, sitemap } from './seo.ts';

const paths = new Set<string>();
process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const output = 'site-dist';

// Give browsers a fresh icon URL whenever the artwork changes.
function iconLink(file: string) {
  const version = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 12);
  return `<link rel="icon" type="image/svg+xml" href="/${file}?v=${version}">`;
}
const siteIcon = iconLink('assets/brand/favicon.svg');
const readerIcon = iconLink('assets/brand/reader.svg');

// Keep descriptive source folders and stable, numbered public URLs.
const experimentIds: Record<string, string> = { 'ink-wash': '01', 'book-motion': '02' };
function publicPath(path: string) {
  return path
    .replace(/^\/slides\/(\d\d-[^/]+)\/(en\/)?(?:dist\/)?/, '/$2lessons/$1/slides/')
    .replace(/^\/((?:lessons|experiments)\/[^/]+)\/en\//, '/en/$1/')
    .replace(/^\/(en\/)?lessons\/playground\//, '/$1playground/')
    .replace(/^\/(en\/)?lessons\/(\d\d)-[^/]+\//, '/$1lessons/$2/')
    .replace(/^\/(en\/)?experiments\/([^/]+)\//, (_, lang = '', folder) => {
      const id = experimentIds[folder];
      if (!id) throw new Error('Missing experiment number for ' + folder);
      return '/' + lang + 'experiments/' + id + '/';
    });
}

function publishHtml(file: string) {
  const base = new URL(file, origin);
  const html = readFileSync(file, 'utf8');
  // Resolve links against their original location before moving the document.
  const rewritten = html.replace(/\b(href|src|srcset|poster)="([^"]+)"/g, (attribute, name: string, value: string) => {
    if (/^(?:#|\?|\/\/|[a-z]+:)/i.test(value)) return attribute;
    const url = new URL(value, base);
    const path = publicPath(url.pathname).replace(/\/index\.html$/, '/');
    return name + '="' + path + url.search + url.hash + '"';
  });
  const path = publicPath(base.pathname).replace(/\/index\.html$/, '/');
  paths.add(path);
  const withIcon = rewritten.includes('<link rel="icon"')
    ? rewritten.replace(/<link rel="icon"[^>]*>/, tag => tag.includes('/reader.svg') ? readerIcon : siteIcon)
    : rewritten.replace('<head>', '<head>\n  ' + siteIcon);
  // Run after the language redirect check. Standalone downloads bypass publishHtml.
  const analytics = '<script defer src="/assets/scripts/course-analytics.js"></script>';
  return addSeo(withIcon, path).replace(/<\/head>/i, analytics + '\n</head>');
}

function publish(file: string) {
  const destination = output + publicPath('/' + file);
  mkdirSync(dirname(destination), { recursive: true });
  if (file.endsWith('.html') && !file.startsWith('assets/downloads/')) writeFileSync(destination, publishHtml(file));
  else copyFileSync(file, destination);
}

function publishDirectory(directory: string) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = directory + '/' + entry.name;
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || path === 'assets/brand/concepts') continue;
    if (path.startsWith('slides/') && path.endsWith('/src/index.html')) continue;
    // Older decks keep a local dist/index.html redirect beside the actual deck.
    if (directory.startsWith('slides/') && entry.name === 'dist' && existsSync(directory + '/index.html')) continue;
    if (entry.isDirectory()) publishDirectory(path);
    else if (entry.isFile() && /\.(html|css|js|svg|png|jpe?g|webp|gif|ico|woff2?|vtt|frag|txt)$/i.test(path)) publish(path);
  }
}

rmSync(output, { recursive: true, force: true });
publish('index.html');
copyFileSync('assets/brand/favicon.ico', output + '/favicon.ico');
publish('assets/styles/fonts/MiSans-LICENSE.pdf');
for (const directory of ['assets', 'en', 'motion', 'lessons', 'slides', 'experiments']) publishDirectory(directory);

writeFileSync(output + '/sitemap.xml', sitemap(paths));
writeFileSync(output + '/robots.txt', `User-agent: *
Allow: /
Sitemap: ${origin}/sitemap.xml
`);
