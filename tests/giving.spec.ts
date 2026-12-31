import { test, expect } from '@playwright/test';
import { NAV } from '../lib/site';

test('giving page shows the placeholder while giving is switched off', async ({ page }) => {
  await page.goto('/giving');
  await expect(page.getByRole('heading', { level: 1, name: 'Give / Get Involved' })).toBeVisible();
  await expect(page.getByText('Content in preparation')).toBeVisible();
});

test('no menu item links to giving while it is switched off', async () => {
  expect(NAV.some(item => item.href === '/giving')).toBe(false);
});

test('home page hides the giving call to action while it is switched off', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: 'Give / get involved' })).toHaveCount(0);
});

test('giving API routes return 404 while giving is switched off', async ({ request }) => {
  expect((await request.post('/api/mpesa/stk', { data: { phone: '0712345678', amount: '100' } })).status()).toBe(404);
  expect((await request.post('/api/mpesa/status', { data: { checkoutRequestId: 'ws_CO_1234567890' } })).status()).toBe(404);
  expect((await request.post('/api/mpesa/callback/wrong-secret', { data: {} })).status()).toBe(404);
});
