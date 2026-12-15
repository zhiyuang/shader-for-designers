import { buildHome } from './build-home.ts';
import { copyFileSync } from 'node:fs';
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

await build({
  entryPoints: ['src/home/book.ts'],
  outfile: outdir + '/book-3d.min.js',
  globalName: 'CourseBook',
  bundle: true,
  format: 'iife',
  minify: true,
  loader: { '.svg': 'dataurl' },
});

copyFileSync('node_modules/three/LICENSE', outdir + '/three-LICENSE.txt');

// Preserve shared @imports and resolve font and artwork URLs from assets/styles/.
await build({
  entryPoints: ['src/styles/*.css'],
  outdir: 'assets/styles',
  bundle: false,
  minify: true,
});

buildHome();
