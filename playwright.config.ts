import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  use: { baseURL: 'http://localhost:3000' },
  webServer: {
    command: 'npm run build && npm run start',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 180_000,
  },
  projects: [
    { name: 'unit', testMatch: /mpesa\/.*\.spec\.ts/ },
    { name: 'desktop', use: { ...devices['Desktop Chrome'] }, testIgnore: /mpesa\/.*/ },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testIgnore: /mpesa\/.*/ },
  ],
});
