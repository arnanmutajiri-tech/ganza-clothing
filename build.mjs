import { build } from 'esbuild';
import { readFileSync as rd, writeFileSync as wr, copyFileSync, mkdirSync } from 'fs';
import { createHash } from 'crypto';
await build({ entryPoints: ['src/app.js'], bundle: true, minify: true, format: 'iife', target: 'es2020', outfile: 'site/js/app.js', legalComments: 'none' });
mkdirSync('site/css', { recursive: true }); copyFileSync('src/style.css', 'site/css/style.css');
const mark = rd('src/a-mark.svg', 'utf8').replace(/^[\s\S]*?<g /, '<g ').replace(/<\/svg>\s*$/, '');
let h = rd('src/index.html', 'utf8').replace(/\{\{mark:(.*?)\}\}/g, (_, c) => `<svg class="${c}" viewBox="0 0 1000 1000" aria-hidden="true">${mark}</svg>`);
for (const f of ['js/app.js', 'css/style.css']) h = h.replace(f, `${f}?v=${createHash('sha1').update(rd('site/' + f)).digest('hex').slice(0, 8)}`);
wr('site/index.html', h); console.log('built');
