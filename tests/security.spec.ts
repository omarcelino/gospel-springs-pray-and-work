import { test, expect } from '@playwright/test';
import { NAV, PLACEHOLDER_ROUTES } from '../lib/site';

const PAGES = ['/', '/events/pray-and-work', '/media', '/giving', ...PLACEHOLDER_ROUTES.map(r => '/' + r.slug.join('/'))];

test('every kind of response carries the security headers', async ({ request }) => {
  for (const path of ['/', '/giving', '/does-not-exist', '/assets/event-poster.png', '/events/pray-and-work/calendar.ics', '/api/mpesa/stk']) {
    const headers = (await request.get(path)).headers();
    expect(headers['strict-transport-security'], path).toContain('max-age=');
    expect(headers['x-content-type-options'], path).toBe('nosniff');
    expect(headers['x-frame-options'], path).toBe('DENY');
    expect(headers['referrer-policy'], path).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy'], path).toContain('camera=()');
    expect(headers['content-security-policy'], path).toContain("frame-ancestors 'none'");
    expect(headers['x-powered-by'], path).toBeUndefined();
  }
});

test('the giving page allows only scripts with a fresh nonce', async ({ request }) => {
  const nonces = new Set<string>();
  for (let i = 0; i < 2; i++) {
    const response = await request.get('/giving');
    const policy = response.headers()['content-security-policy'];
    const scripts = /script-src ([^;]+)/.exec(policy)![1];
    expect(scripts).not.toContain('unsafe-inline');
    const nonce = /'nonce-([^']+)'/.exec(scripts)![1];
    nonces.add(nonce);
    for (const [tag] of (await response.text()).matchAll(/<script[^>]*>/g)) expect(tag).toContain(`nonce="${nonce}"`);
  }
  expect(nonces.size).toBe(2);
});

test('no page breaks its own policy or throws an error', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', error => problems.push(`${page.url()} ${error.message}`));
  page.on('console', message => {
    if (/Content Security Policy/i.test(message.text())) problems.push(`${page.url()} ${message.text()}`);
  });
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
  expect(problems).toEqual([]);
});

test('links to giving load the page afresh so its strict policy applies', async ({ page }) => {
  expect(NAV.some(item => item.href === '/giving')).toBe(true);
  await page.goto('/');
  const [response] = await Promise.all([
    page.waitForResponse(r => new URL(r.url()).pathname === '/giving' && r.request().isNavigationRequest()),
    page.getByRole('navigation', { name: 'Footer navigation' }).getByRole('link', { name: /Give/ }).click(),
  ]);
  expect(response.headers()['content-security-policy']).toContain("'strict-dynamic'");
});
