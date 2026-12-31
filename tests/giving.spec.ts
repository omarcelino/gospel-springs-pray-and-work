import { test, expect } from '@playwright/test';
import { NAV } from '../lib/site';

test('giving page shows the placeholder while giving is switched off', async ({ page }) => {
  await page.goto('/giving');
  await expect(page.getByRole('heading', { level: 1, name: 'Give / Get Involved' })).toBeVisible();
  await expect(page.getByText('Content in preparation')).toBeVisible();
});

test('the menu links to the giving page, which stays a placeholder', async ({ page, isMobile }) => {
  expect(NAV.some(item => item.href === '/giving')).toBe(true);
  await page.goto('/');
  if (isMobile) {
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await expect(page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: /Give/ })).toBeVisible();
  } else {
    await page.setViewportSize({ width: 1600, height: 900 });
    await expect(page.getByRole('navigation', { name: 'Main navigation' }).getByRole('link', { name: /Give/ })).toBeVisible();
  }
});

test('home page hides the giving call to action while giving is switched off', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('main').getByRole('link', { name: 'Give / get involved' })).toHaveCount(0);
});

test('giving API routes return 404 while giving is switched off', async ({ request }) => {
  expect((await request.post('/api/mpesa/stk', { data: { phone: '0712345678', amount: '100' } })).status()).toBe(404);
  expect((await request.post('/api/mpesa/status', { data: { checkoutRequestId: 'ws_CO_1234567890' } })).status()).toBe(404);
  expect((await request.post('/api/mpesa/callback/wrong-secret', { data: {} })).status()).toBe(404);
});
