import { test } from '@playwright/test';

// Captures review screenshots into docs/screenshots (desktop and mobile projects).
const pages = [
  { name: 'home', path: '/' },
  { name: 'event', path: '/events/pray-and-work' },
];

for (const p of pages) {
  test(`screenshot ${p.name}`, async ({ page }, testInfo) => {
    await page.goto(p.path);
    await page.waitForLoadState('networkidle');
    await page.screenshot({
      path: `docs/screenshots/${p.name}-${testInfo.project.name}.png`,
      fullPage: true,
    });
  });
}
