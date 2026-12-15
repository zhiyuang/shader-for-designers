import { buildHome } from './build-home.ts';
import { copyFileSync, readdirSync, readFileSync } from 'node:fs';
import { build } from 'esbuild';

// Classic scripts keep local file previews working. The hero lazy-loads Three.js.
const outdir = 'assets/scripts';
await build({
  entryPoints: {
    'course-analytics': 'src/analytics.ts',
    'course-language': 'src/language.ts',
    topbar: 'src/topbar.ts',
    'home-hero': 'src/home/hero.ts',
  },
  outdir,
  bundle: true,
  format: 'iife',
  banner: { js: '// Generated from src by npm run pages.' },
});

// Only the local preview needs inline textures. Hidden files stay out of site-dist.
const localArt = Object.fromEntries(
  readdirSync('assets/books').filter(name => name.endsWith('.webp')).map(name => [
    name, 'data:image/webp;base64,' + readFileSync('assets/books/' + name, 'base64'),
  ]),
);
for (const local of [false, true]) {
  await build({
    entryPoints: ['src/home/book.ts'],
    outfile: outdir + (local ? '/.book-3d.local.js' : '/book-3d.min.js'),
    globalName: 'CourseBook',
    bundle: true,
    format: 'iife',
    minify: true,
    define: { localArt: local ? JSON.stringify(localArt) : 'null' },
  });
}

copyFileSync('node_modules/three/LICENSE', outdir + '/three-LICENSE.txt');

// Preserve shared @imports and resolve font and artwork URLs from assets/styles/.
await build({
  entryPoints: ['src/styles/*.css'],
  outdir: 'assets/styles',
  bundle: false,
  minify: true,
});

buildHome();
