import { test, expect } from '@playwright/test';
import { CALENDAR_FILE_NAME, CALENDAR_PATH } from '../lib/event';
import { CHURCH_SITE_READY, DIRECTIONS, EVENT_PATH, NAV, PLACEHOLDER_ROUTES } from '../lib/site';

test('home page is served directly, without a redirect', async ({ request }) => {
  const res = await request.get('/', { maxRedirects: 0 });
  expect(res.status()).toBe(200);
  expect(res.headers().location).toBeUndefined();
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

test('add to calendar opens a valid .ics file', async ({ page, request }) => {
  await page.goto(EVENT_PATH);
  const link = page.getByRole('link', { name: 'Add event to calendar' });
  const [download] = await Promise.all([page.waitForEvent('download'), link.click()]);
  expect(download.suggestedFilename()).toBe(CALENDAR_FILE_NAME);

  const response = await request.get((await link.getAttribute('href'))!);
  expect(response.headers()['content-type']).toBe('text/calendar; charset=utf-8');
  const ics = await response.text();
  expect(ics.split('\r\n').every(line => Buffer.byteLength(line) <= 75)).toBe(true);
  expect(ics).not.toMatch(/[^\r]\n/);
  const unfolded = ics.replace(/\r\n /g, '');
  expect(unfolded).toContain('DTSTART:20270103T060000Z');
  expect(unfolded).toContain('DTEND:20270103T100000Z');
  expect(unfolded).toContain('SEQUENCE:1');
  expect(unfolded).toContain('LOCATION:Gospel Springs Kitale\\, Kitale\\, Kenya');
  expect(unfolded).toContain('DESCRIPTION:Sunday gathering with Pastor Mebo Praise. Theme scripture: Deuteronomy 28:12.');
});

test('the calendar links work without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto(EVENT_PATH);
  await expect(page.getByRole('link', { name: 'Add event to calendar' })).toHaveAttribute('href', CALENDAR_PATH);
  const google = new URL((await page.getByRole('link', { name: 'Add to Google Calendar' }).getAttribute('href'))!);
  expect(google.searchParams.get('dates')).toBe('20270103T060000Z/20270103T100000Z');
  await context.close();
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

test('directions from the school are on the event and home pages', async ({ page }) => {
  for (const path of [EVENT_PATH, '/']) {
    await page.goto(path);
    await expect(page.getByRole('list', { name: 'Directions to the church' }).getByRole('listitem'), path).toHaveText([...DIRECTIONS.steps]);
    await expect(page.getByRole('contentinfo'), path).toContainText(DIRECTIONS.summary);
  }
});
