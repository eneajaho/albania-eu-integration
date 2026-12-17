// Renders public/og.png (1200x630), the image shown when a link to the site is shared.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
const icon = 'data:image/svg+xml;base64,' + Buffer.from(readFileSync('public/icon.svg')).toString('base64');
const font = 'data:font/woff2;base64,' + readFileSync('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2').toString('base64');
const html = `<html><head><style>
@font-face { font-family: Inter; src: url(${font}) format('woff2'); font-weight: 100 900; }
body { margin: 0; width: 1200px; height: 630px; font-family: Inter; background: #FAFAFA; color: #18181B; }
.wrap { box-sizing: border-box; height: 100%; padding: 80px 88px; display: flex; flex-direction: column; }
.brand { display: flex; align-items: center; gap: 24px; }
.brand img { width: 96px; height: 96px; }
.brand span { font-size: 64px; font-weight: 750; letter-spacing: -1.5px; }
h1 { margin: 56px 0 0; font-size: 60px; line-height: 1.12; font-weight: 700; letter-spacing: -1.2px; max-width: 960px; }
p { margin: auto 0 0; font-size: 30px; color: #52525B; }
.bar { position: absolute; left: 0; bottom: 0; height: 14px; width: 100%; background: #1D4ED8; }
</style></head><body><div class="wrap">
<div class="brand"><img src="${icon}"><span>Albania EU Integration</span></div>
<h1>Çfarë hapet për ty me ligjet e integrimit në BE</h1>
<p>Për kë, nga kur dhe cili ligj e sjell · shqip dhe English</p>
</div><div class="bar"></div></body></html>`;
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og.png' });
await browser.close();
console.log('public/og.png written');
