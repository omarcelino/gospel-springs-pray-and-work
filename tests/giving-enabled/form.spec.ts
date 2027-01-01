import { test, expect, type Page } from '@playwright/test';
import { TEST_TOKEN } from '../support/giving-env';

// Runs against the copy with giving switched on. Replies are mocked in the browser.
const ID = 'ws_CO_030120270900001234567';

async function mock(page: Page, stk: { status?: number; json?: object }, statuses: string[] = []) {
  const sent: unknown[] = [];
  await page.route('**/api/mpesa/stk', async route => {
    sent.push(route.request().postDataJSON());
    await route.fulfill({ status: stk.status ?? 200, json: stk.json ?? { checkoutRequestId: ID } });
  });
  await page.route('**/api/mpesa/status', route => route.fulfill({ json: { status: statuses.length > 1 ? statuses.shift() : statuses[0] } }));
  return sent;
}

async function give(page: Page, phone = '0712345678', amount = '100') {
  await page.getByLabel(/M-Pesa phone number/).fill(phone);
  await page.getByLabel(/Amount in KSh/).fill(amount);
  await page.getByRole('button', { name: 'Send M-Pesa prompt' }).click();
}

const notice = (page: Page) => page.getByRole('status');

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  await page.goto('/giving');
});

test('a gift goes from prompt to confirmed', async ({ page }) => {
  const sent = await mock(page, {}, ['pending', 'not-confirmed', 'paid']);
  await give(page);
  await expect(notice(page)).toContainText('Check your phone');
  await expect(page.getByRole('button', { name: 'Waiting for confirmation…' })).toBeDisabled();
  await expect(page.getByLabel(/Amount in KSh/)).toBeDisabled();
  await page.clock.runFor(3_100);
  await page.clock.runFor(3_100);
  await page.clock.runFor(3_100);
  await expect(notice(page)).toContainText('Payment confirmed');
  expect(sent).toEqual([{ phone: '0712345678', amount: '100' }]);
});

for (const [status, text] of [['cancelled', 'was cancelled'], ['timeout', 'could not reach your phone']]) {
  test(`shows the ${status} result and lets the giver try again`, async ({ page }) => {
    await mock(page, {}, [status]);
    await give(page);
    await expect(notice(page)).toContainText('Check your phone');
    await page.clock.runFor(3_100);
    await expect(notice(page)).toContainText(text);
    await expect(page.getByRole('button', { name: 'Send M-Pesa prompt' })).toBeEnabled();
  });
}

test('says why when a request is refused', async ({ page }) => {
  await mock(page, { status: 429, json: { error: 'Too many requests. Check your M-Pesa messages, then try again later.' } });
  await give(page);
  await expect(notice(page)).toContainText('Too many requests');
});

test('does not claim failure when the outcome is unknown', async ({ page }) => {
  await mock(page, { status: 502, json: { error: 'x' } });
  await give(page);
  await expect(notice(page)).toContainText("couldn't confirm this yet");
});

test('the browser blocks empty and out-of-range amounts', async ({ page }) => {
  const sent = await mock(page, {}, ['pending']);
  await page.getByRole('button', { name: 'Send M-Pesa prompt' }).click();
  for (const amount of ['9', '5001', '10.5']) await give(page, '0712345678', amount);
  await expect(notice(page)).toHaveCount(0);
  expect(sent).toEqual([]);
});

test('never asks for a PIN', async ({ page }) => {
  await expect(page.getByLabel(/PIN/)).toHaveCount(0);
  await expect(page.locator('input[type=password]')).toHaveCount(0);
  await expect(page.getByText('Your M-Pesa PIN stays private')).toBeVisible();
});

test('the running server refuses a prompt when its limit store cannot be reached', async ({ request, baseURL }) => {
  const response = await request.post('/api/mpesa/stk', { data: { phone: '0712345678', amount: '100' }, headers: { Origin: baseURL!, 'x-real-ip': '203.0.113.7' } });
  expect(response.status()).toBe(503);
});

test('the callback endpoint exists and answers only the right token', async ({ request }) => {
  const data = { Body: { stkCallback: { CheckoutRequestID: ID, ResultCode: 0 } } };
  const accepted = await request.post(`/api/giving/callback/${TEST_TOKEN}`, { data });
  expect(accepted.status()).toBe(200);
  expect(await accepted.json()).toEqual({ ResultCode: 0, ResultDesc: 'Accepted' });
  expect((await request.post('/api/giving/callback/wrong-token', { data })).status()).toBe(404);
  expect((await request.get(`/api/giving/callback/${TEST_TOKEN}`)).status()).toBe(405);
});
