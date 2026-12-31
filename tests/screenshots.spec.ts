import { test } from '@playwright/test';

// Review pack: one full-page screenshot per page, desktop and mobile.
// Output: docs/review/screenshots/<page>-<project>.png
const pages = [
  { name: 'home', path: '/' },
  { name: 'event', path: '/events/pray-and-work' },
  { name: 'media', path: '/media' },
  { name: 'giving', path: '/giving' },
  { name: 'about', path: '/about' },
  { name: 'about-history', path: '/about/history' },
  { name: 'about-leadership', path: '/about/leadership' },
  { name: 'about-beliefs', path: '/about/beliefs' },
  { name: 'ministries', path: '/ministries' },
  { name: 'stories', path: '/stories' },
  { name: 'resources', path: '/resources' },
  { name: 'contact', path: '/contact' },
  { name: 'faq', path: '/faq' },
  { name: 'privacy', path: '/privacy' },
  { name: 'terms', path: '/terms' },
];

for (const p of pages) {
  test(`screenshot ${p.name}`, async ({ page }, testInfo) => {
    await page.goto(p.path);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: `docs/review/screenshots/${p.name}-${testInfo.project.name}.png`, fullPage: true });
  });
}
