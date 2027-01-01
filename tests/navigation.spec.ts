import { test, expect } from '@playwright/test';
import { EVENT_PATH, NAV } from '../lib/site';

test('every internal link on the site works, and in-page links have a target', async ({ page, request }) => {
  const queue = ['/'];
  const seen = new Set(queue);
  while (queue.length) {
    const path = queue.shift()!;
    await page.goto(path);
    const links = await page.locator('a[href]').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')!));
    for (const href of links) {
      if (href.startsWith('#')) {
        expect(await page.locator(`[id="${href.slice(1)}"]`).count(), `${path} ${href}`).toBe(1);
        continue;
      }
      if (!href.startsWith('/') || seen.has(href)) continue;
      seen.add(href);
      const response = await request.get(href);
      expect(response.status(), `${path} links to ${href}`).toBe(200);
      if (response.headers()['content-type'].includes('text/html')) queue.push(href);
    }
  }
  expect(seen.size).toBeGreaterThan(10);
});

test('links that open a new tab cannot reach back to this site', async ({ page }) => {
  for (const path of ['/', EVENT_PATH, '/media']) {
    await page.goto(path);
    for (const rel of await page.locator('a[target="_blank"]').evaluateAll(nodes => nodes.map(node => node.getAttribute('rel') ?? ''))) expect(rel, path).toContain('noopener');
  }
});

test('the skip link is the first stop for keyboard users', async ({ page }) => {
  await page.goto(EVENT_PATH);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('the mobile menu navigates, closes, and returns focus on Escape', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'the drawer is used on small screens only');
  await page.goto(EVENT_PATH);
  const open = page.getByRole('button', { name: 'Open navigation menu' });
  const menu = page.getByRole('navigation', { name: 'Mobile navigation' });
  await open.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
  await expect(open).toBeFocused();
  await open.click();
  await menu.getByRole('button', { name: 'About' }).click();
  await menu.getByRole('link', { name: 'Our History' }).click();
  await expect(page).toHaveURL(/\/about\/history$/);
  await expect(menu).toBeHidden();
});

test('a desktop dropdown takes the visitor to the chosen page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'dropdowns are used on desktop only');
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  const withChildren = NAV.find(item => item.label === 'Events')!;
  await page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: withChildren.label }).click();
  await page.getByRole('menuitem', { name: withChildren.children![0].label }).click();
  await expect(page).toHaveURL(new RegExp(`${EVENT_PATH}$`));
});

test('the newsletter form stays disabled until a service is connected', async ({ page }) => {
  await page.goto('/');
  const form = page.getByRole('form', { name: /Newsletter/ });
  await expect(form.getByLabel('Email address')).toBeDisabled();
  await expect(form.getByRole('button', { name: 'Subscribe' })).toBeDisabled();
});
