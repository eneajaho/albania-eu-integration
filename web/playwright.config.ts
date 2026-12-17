import { defineConfig } from '@playwright/test';

// End-to-end checks at phone (390x844) and desktop (1440x900) size, in the installed Chrome.
// Reuses a dev server already running on 4320, otherwise starts one.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4320', channel: 'chrome', trace: 'retain-on-failure' },
  projects: [
    { name: 'phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: { command: 'pnpm ng serve --port 4320', url: 'http://localhost:4320', reuseExistingServer: true, timeout: 120_000 },
});
