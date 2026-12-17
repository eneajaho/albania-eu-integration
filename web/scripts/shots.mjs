// Dev helper: screenshots of every screen at phone and desktop size, light and dark,
// plus console errors and pages wider than the screen.
// Usage: node scripts/shots.mjs [baseUrl] [outDir] [pages=all|/,/dates]
import { chromium } from '@playwright/test';
import { mkdirSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:4320';
const out = process.argv[3] ?? 'shots';
const only = process.argv[4] && process.argv[4] !== 'all' ? process.argv[4].split(',') : null;
const pages = only ?? ['/', '/?per=businesses', '/change/late-payments-law-81-2026', '/timeline', '/timeline?pamja=updates', '/dates', '/saved', '/about'];
const sizes = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'phone', width: 390, height: 844 },
];
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const problems = [];
for (const scheme of ['light', 'dark']) {
  for (const size of sizes) {
    const ctx = await browser.newContext({ viewport: { width: size.width, height: size.height }, colorScheme: scheme, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    page.on('console', (m) => m.type() === 'error' && problems.push(`${scheme}/${size.name} ${page.url()}: ${m.text()}`));
    page.on('pageerror', (e) => problems.push(`${scheme}/${size.name} ${page.url()}: ${e.message}`));
    for (const p of pages) {
      await page.goto(base + p);
      await page.locator('main h1, main h2').first().waitFor({ timeout: 10000 }).catch(() => problems.push(`${p}: no heading`));
      await page.waitForTimeout(400);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (wide > 0) problems.push(`${scheme}/${size.name} ${p}: ${wide}px wider than the screen`);
      const name = p === '/' ? 'explore' : p.slice(1).replace(/[/?=&,]/g, '_');
      await page.screenshot({ path: `${out}/${scheme}-${size.name}-${name}.png`, fullPage: true });
    }
    await ctx.close();
  }
}
await browser.close();
console.log(problems.length ? problems.join('\n') : 'no console errors, nothing wider than the screen');
