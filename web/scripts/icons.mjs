// Renders the PNG app icons from public/icon.svg with local Chrome (no ImageMagick needed).
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
const svg = (f) => 'data:image/svg+xml;base64,' + Buffer.from(readFileSync(f)).toString('base64');
const jobs = [
  ['public/icon.svg', 'public/icon-192.png', 192, false],
  ['public/icon.svg', 'public/icon-512.png', 512, false],
  ['public/icon-maskable.svg', 'public/icon-maskable-512.png', 512, false],
  ['public/icon-maskable.svg', 'public/apple-touch-icon.png', 180, false],
];
const browser = await chromium.launch({ channel: 'chrome' });
for (const [src, out, size] of jobs) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<html><body style="margin:0;background:transparent"><img src="${svg(src)}" width="${size}" height="${size}" style="display:block"></body></html>`);
  await page.screenshot({ path: out, omitBackground: out.includes('icon-192') || out.includes('icon-512.png') });
  await page.close();
}
await browser.close();
console.log('icons written');
