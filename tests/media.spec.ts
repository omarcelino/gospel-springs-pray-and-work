import { test, expect } from '@playwright/test';
import { YOUTUBE_CHANNEL } from '../lib/youtube';
import { CHURCH_SITE_READY } from '../lib/site';

test('sermons and media page shows the channel links', async ({ page }) => {
  await page.goto('/media');
  await expect(page.getByRole('heading', { level: 1, name: /Watch and be/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Subscribe to .* on YouTube/ })).toHaveAttribute('href', YOUTUBE_CHANNEL.url);
  await expect(page.getByRole('link', { name: 'Watch on YouTube' }).first()).toHaveAttribute('href', YOUTUBE_CHANNEL.videosUrl);
});

test('sermons and media page does not invent videos while the list is empty', async ({ page }) => {
  await page.goto('/media');
  await expect(page.getByText('Videos are being confirmed')).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
});

test('home page links to the channel from the featured section', async ({ page }) => {
  test.skip(!CHURCH_SITE_READY, 'home redirects to the event page');
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Featured/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /Subscribe to .* on YouTube/ })).toHaveAttribute('href', YOUTUBE_CHANNEL.url);
});
