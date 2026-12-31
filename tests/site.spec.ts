import { test, expect } from '@playwright/test';
import { CHURCH_SITE_READY, EVENT_PATH, NAV, PLACEHOLDER_ROUTES } from '../lib/site';

test('home redirects to the event page until the church content is ready', async ({ request }) => {
  test.skip(CHURCH_SITE_READY, 'the full home page is live');
  const res = await request.get('/', { maxRedirects: 0 });
  expect(res.status()).toBe(307);
  expect(res.headers().location).toBe(EVENT_PATH);
});

test('event page has no unfinished content and loads without errors', async ({ page }) => {
  test.skip(CHURCH_SITE_READY, 'placeholders are hidden only before the full site is live');
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(EVENT_PATH);
  await expect(page.getByRole('timer').getByText('--')).toHaveCount(0);
  await expect(page.getByText(/to be confirmed|not connected yet/i)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('countdown stays on one row on small phones', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto(EVENT_PATH);
  const rows = await page.getByRole('timer').evaluate(el => new Set([...el.children].map(c => (c as HTMLElement).offsetTop)).size);
  expect(rows).toBe(1);
});

test('home page renders the church identity and announcement', async ({ page }) => {
  test.skip(!CHURCH_SITE_READY, 'home redirects to the event page');
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: /Gospel Springs/ })).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Announcement' })).toContainText('Pray & Work!');
});

test('every top-level navigation link resolves', async ({ request }) => {
  for (const item of NAV) {
    const res = await request.get(item.href);
    expect(res.status(), item.href).toBe(200);
  }
});

test('every dropdown child link resolves', async ({ request }) => {
  for (const item of NAV.flatMap(i => i.children ?? [])) {
    const res = await request.get(item.href);
    expect(res.status(), item.href).toBe(200);
  }
});

test('placeholder routes exist and unknown routes are 404', async ({ request }) => {
  for (const route of PLACEHOLDER_ROUTES) {
    expect((await request.get('/' + route.slug.join('/'))).status()).toBe(200);
  }
  expect((await request.get('/does-not-exist')).status()).toBe(404);
});

test('event page keeps the Pray & Work! details and metadata', async ({ page }) => {
  await page.goto('/events/pray-and-work');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Pray');
  await expect(page.getByText('Sunday, 3 January 2027', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /Get directions/ })).toHaveAttribute('href', /query=1\.074918,34\.996868/);
  await expect(page).toHaveTitle('Pray & Work! | Gospel Springs Kitale');
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /event-poster\.png$/);
});

test('countdown shows numbers after hydration', async ({ page }) => {
  await page.goto('/events/pray-and-work');
  const timer = page.getByRole('timer', { name: 'Time remaining' });
  await expect(timer).toBeVisible();
  // Before 3 January 2027 the countdown shows values, not the "--" placeholders.
  await expect(timer.getByText('--')).toHaveCount(0);
});

test('add to calendar downloads a valid .ics file', async ({ page }) => {
  await page.goto('/events/pray-and-work');
  // The countdown only shows numbers after hydration, so wait for it before clicking.
  await expect(page.getByRole('timer', { name: 'Time remaining' }).getByText('--')).toHaveCount(0);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Add event to calendar' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('pray-and-work-gospel-springs-kitale.ics');
  const path = await download.path();
  const fs = await import('node:fs/promises');
  const ics = await fs.readFile(path!, 'utf8');
  expect(ics).toContain('DTSTART:20270103T060000Z');
  expect(ics).toContain('DTEND:20270103T100000Z');
  expect(ics).toContain('LOCATION:Gospel Springs Kitale\\, Kitale\\, Kenya');
});

test('mobile navigation drawer opens and lists the sections', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'drawer is used on small screens only');
  await page.goto(EVENT_PATH);
  await page.getByRole('button', { name: 'Open navigation menu' }).click();
  const nav = page.getByRole('navigation', { name: 'Mobile navigation' });
  await expect(nav).toBeVisible();
  await expect(nav.getByText(NAV[NAV.length - 1].label)).toBeVisible();
});

test('desktop dropdown opens and offers the About children', async ({ page, isMobile }) => {
  test.skip(isMobile || !CHURCH_SITE_READY, 'dropdowns are used on desktop, on the full site only');
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto('/');
  await page.getByRole('button', { name: 'About' }).click();
  await expect(page.getByRole('menuitem', { name: 'Our History' })).toBeVisible();
});

test('no horizontal overflow on the home and event pages', async ({ page }) => {
  for (const path of ['/', '/events/pray-and-work']) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(1);
  }
});
