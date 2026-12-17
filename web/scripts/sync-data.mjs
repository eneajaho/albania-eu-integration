// Copies the researched data (../data, written by scripts/merge.py) into public/data,
// so the app serves it as static JSON. Runs before `ng serve` and `ng build`.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const from = join(root, '..', 'data');
const to = join(root, 'public', 'data');
mkdirSync(to, { recursive: true });
for (const f of ['changes.json', 'timeline.json', 'progress.json', 'history.json']) copyFileSync(join(from, f), join(to, f));

// sitemap.xml: every page and every change, so search engines can find them.
const SITE = 'https://albania-eu-integration.netlify.app';
const changes = JSON.parse(readFileSync(join(from, 'changes.json'), 'utf8'));
const { as_of } = JSON.parse(readFileSync(join(from, 'progress.json'), 'utf8'));
const paths = ['/', '/clusters', ...[1, 2, 3, 4, 5, 6].map((n) => `/cluster/${n}`), '/timeline', '/dates', '/about', ...changes.map((c) => `/change/${c.id}`)];
const urls = paths.map((p) => `  <url><loc>${SITE}${p}</loc><lastmod>${as_of}</lastmod></url>`).join('\n');
writeFileSync(join(root, 'public', 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
console.log(`data synced to public/data, sitemap with ${paths.length} pages`);
