import { expect, test, type Page } from '@playwright/test';

const PAGES = ['/', '/?per=farmers&status=draft', '/change/late-payments-law-81-2026', '/clusters', '/cluster/2', '/timeline', '/timeline?pamja=updates', '/dates', '/saved', '/about'];

async function fresh(page: Page) {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Tani mund të…' })).toBeVisible();
}

test('every page renders without overflow, console errors or requests to other sites', async ({ page, baseURL }) => {
  const errors: string[] = [];
  const offSite: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    const u = r.url();
    if (!u.startsWith(baseURL!) && !u.startsWith('data:')) offSite.push(u);
  });
  await fresh(page);
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.locator('main h1, main h2').first()).toBeVisible();
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(wide, `${path} is wider than the screen`).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
  expect(offSite).toEqual([]);
});

test('search finds a law by its number, without diacritics', async ({ page }) => {
  await fresh(page);
  await page.getByLabel('Kërko').fill('81/2026');
  await expect(page).toHaveURL(/q=81/);
  await expect(page.getByRole('link', { name: /Pagesa brenda 30 ditëve/ })).toBeVisible();
  await page.getByLabel('Kërko').fill('pagesa te menjehershme');
  await expect(page.locator('#now').getByRole('link', { name: /Pagesa të menjëhershme/ })).toBeVisible();
});

test('the who-benefits filter is kept in the URL and narrows the list', async ({ page, isMobile }) => {
  await fresh(page);
  const before = Number(await page.getByRole('button', { name: /në fuqi/ }).locator('span').first().textContent());
  if (isMobile) await page.getByRole('button', { name: 'Fermerë', exact: true }).click();
  else await page.getByLabel(/Fermerë/).check();
  await expect(page).toHaveURL(/per=farmers/);
  const after = Number(await page.getByRole('button', { name: /në fuqi/ }).locator('span').first().textContent());
  expect(after).toBeGreaterThan(0);
  expect(after).toBeLessThan(before);
  await page.reload();
  await expect(page).toHaveURL(/per=farmers/);
});

test('a change can be saved and shows up under Saved', async ({ page }) => {
  await fresh(page);
  await page.goto('/change/late-payments-law-81-2026');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pagesa brenda 30 ditëve');
  await page.getByRole('button', { name: 'Ruaj' }).click();
  await expect(page.getByRole('button', { name: 'Ruajtur' })).toBeVisible();
  await page.goto('/saved');
  await expect(page.getByRole('link', { name: /Pagesa brenda 30 ditëve/ })).toBeVisible();
});

test('switching to English translates the interface and the data', async ({ page }) => {
  await fresh(page);
  await page.getByRole('button', { name: 'Kalo në anglisht' }).click();
  await expect(page.getByRole('heading', { name: 'You can now…' })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await page.goto('/change/late-payments-law-81-2026');
  await expect(page.getByRole('heading', { name: 'What it makes possible' })).toBeVisible();
  await page.getByRole('button', { name: 'Switch to Albanian' }).click();
  await expect(page.getByRole('heading', { name: 'Çfarë mundëson' })).toBeVisible();
});

test('an unknown change says so instead of a blank page', async ({ page }) => {
  await fresh(page);
  await page.goto('/change/does-not-exist');
  await expect(page.getByText('Ky ndryshim nuk u gjet.')).toBeVisible();
});

test('Koha: the slider moves through months and the month is kept in the URL', async ({ page }) => {
  await page.goto('/timeline?muaji=2026-12');
  await expect(page.getByRole('heading', { name: 'Dhjetor 2026' })).toBeVisible();
  await expect(page.getByText('Mbyllen kapitujt 7 dhe 13')).toBeVisible();
  const slider = page.getByRole('slider', { name: 'Zgjidh muajin' });
  await slider.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL(/muaji=2026-11/);
  await expect(page.getByRole('heading', { name: 'Nëntor 2026' })).toBeVisible();
  await page.getByRole('button', { name: 'Para 2023' }).click();
  await expect(page).toHaveURL(/muaji=para/);
});

test('Koha: each site update lists what it added and changed', async ({ page }) => {
  await page.goto('/timeline?pamja=updates&hapi=2026-12-14-1');
  await expect(page.getByRole('heading', { name: /Kërkimi fillestar/ })).toBeVisible();
  await expect(page.getByText(/188 të reja/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Përditësimi tjetër' }).click();
  await expect(page).toHaveURL(/hapi=2026-12-14-2/);
  await expect(page.getByRole('heading', { name: /Verifikim nga një AI tjetër/ })).toBeVisible();
});

test('a change shows when it was added to the site', async ({ page }) => {
  await page.goto('/change/deposit-insurance-law-2026-draft');
  await expect(page.getByRole('heading', { name: 'Historia në këtë faqe' })).toBeVisible();
  await page.getByRole('link', { name: /Shtuar/ }).click();
  await expect(page).toHaveURL(/timeline\?pamja=updates&hapi=/);
});

test('Kapitujt: clusters show closed chapters and lead to each chapter\'s changes', async ({ page }) => {
  await page.goto('/clusters');
  await expect(page.getByRole('heading', { name: 'Grupkapitujt' })).toBeVisible();
  await expect(page.getByRole('img', { name: /Kapitulli 7, .*: i mbyllur/ }).first()).toBeVisible();
  await page.getByRole('link', { name: /Tregu i brendshëm/ }).click();
  await expect(page).toHaveURL(/\/cluster\/2$/);
  await expect(page.getByRole('heading', { name: 'Grupkapitulli 2: Tregu i brendshëm' })).toBeVisible();
  const ch7 = page.locator('#ch-7');
  await expect(ch7.getByText(/Mbyllur përkohësisht më 15 dhjetor 2026/)).toBeVisible();
  await expect(ch7.getByRole('listitem').first()).toBeVisible();
});
