import { defineConfig, devices } from '@playwright/test';

const siteOnly = { testIgnore: [/mpesa\/.*/, /giving-enabled\/.*/] };

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://localhost:3000' },
  webServer: [
    {
      command: 'npm run build && npm run start',
      url: 'http://localhost:3000',
      reuseExistingServer: true,
      timeout: 180_000,
    },
    {
      // A throwaway copy of the site with giving switched on, for the form and endpoint tests.
      command: 'node tests/support/serve-giving-enabled.mjs',
      url: 'http://localhost:3100/giving',
      reuseExistingServer: true,
      timeout: 240_000,
    },
  ],
  projects: [
    { name: 'unit', testMatch: /mpesa\/.*\.spec\.ts/ },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] }, ...siteOnly },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, ...siteOnly },
    { name: 'giving-enabled', testMatch: /giving-enabled\/.*\.spec\.ts/, use: { ...devices['Pixel 7'], baseURL: 'http://localhost:3100' } },
  ],
});
