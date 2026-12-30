import { buildBookArticle } from './build-book-article.ts';
import { buildMotionDownloads } from './build-motion.ts';
import { buildHome } from './build-home.ts';
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

// Classic scripts keep local file previews working. The hero lazy-loads Three.js.
const outdir = 'assets/scripts';
await build({
  entryPoints: {
    'course-analytics': 'src/analytics.ts',
    'course-language': 'src/language.ts',
    motion: 'src/motion.ts',
    topbar: 'src/topbar.ts',
    'home-hero': 'src/home/hero.ts',
  },
  outdir,
  bundle: true,
  format: 'iife',
  banner: { js: '// Generated from src by npm run pages.' },
});

// A data URL keeps WebGL texture uploads working on file:// previews too.
const tiger = readFileSync('slides/09-image-grayscale/src/tiger.jpeg', 'base64');
writeFileSync(outdir + '/tiger.js', `const tigerImage = "data:image/jpeg;base64,${tiger}";`);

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

// Keep the original MiSans unicode ranges so browsers fetch only matching slices.
await build({
  entryPoints: ['src/fonts.css'],
  outdir: 'assets/styles',
  assetNames: 'fonts/[name]-[hash]',
  bundle: true,
  minify: true,
  loader: { '.woff2': 'file' },
});
for (const family of ['plus-jakarta-sans', 'jetbrains-mono']) {
  copyFileSync(`node_modules/@fontsource-variable/${family}/LICENSE`, `assets/styles/fonts/${family}-LICENSE.txt`);
}
copyFileSync('node_modules/@luzixu/mi-sans/LICENSE.pdf', 'assets/styles/fonts/MiSans-LICENSE.pdf');

// Preserve shared @imports and resolve font and artwork URLs from assets/styles/.
await build({
  entryPoints: ['src/styles/*.css'],
  outdir: 'assets/styles',
  bundle: false,
  minify: true,
});

buildHome();
await buildMotionDownloads(localArt);
buildBookArticle();
