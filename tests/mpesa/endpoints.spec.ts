import { test, expect } from '@playwright/test';
import { buildCallbackUrl, getGivingBackend } from '../../lib/mpesa/backend';
import { handleCallback, handleStatus, handleStk } from '../../lib/mpesa/handlers';
import { readRequest } from '../../lib/mpesa/requests';
import { backend, CHECKOUT_ID, deps, FakeBackend, post, SITE_URL } from '../support/fake-backend';
import { TEST_ENV, TEST_TOKEN } from '../support/giving-env';

const gift = { phone: '0712345678', amount: '100' };
let fake: FakeBackend;

test.beforeEach(() => {
  fake = new FakeBackend();
  fake.install();
});
test.afterEach(() => fake.restore());

const stk = (body: unknown = gift, headers = {}) => handleStk(post('/api/mpesa/stk', body, headers), deps);
const status = (id = CHECKOUT_ID, headers = {}) => handleStatus(post('/api/mpesa/status', { checkoutRequestId: id }, headers), deps);

async function callback(body: unknown, token: string = TEST_TOKEN, overrides = {}) {
  const work: (() => Promise<void>)[] = [];
  const response = await handleCallback(post('/api/giving/callback/x', body, { Origin: '' }), token, { ...deps, ...overrides, defer: job => work.push(job) });
  const queriesBeforeWork = fake.queries;
  for (const job of work) await job();
  return { response, jobs: work.length, queriesBeforeWork };
}
const callbackBody = (ResultCode: number, CheckoutRequestID: unknown = CHECKOUT_ID) => ({ Body: { stkCallback: { CheckoutRequestID, ResultCode } } });

test.describe('sending a prompt', () => {
  test('sends one prompt with the normalised number and the callback address', async () => {
    const response = await stk();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ checkoutRequestId: CHECKOUT_ID });
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(fake.prompts).toHaveLength(1);
    expect(fake.prompts[0]).toMatchObject({ PhoneNumber: '254712345678', Amount: 100, CallBackURL: `${SITE_URL}/api/giving/callback/${TEST_TOKEN}` });
  });

  test('refuses bad input, other sites and unknown visitors without sending anything', async () => {
    for (const body of [{}, { phone: '12345', amount: '100' }, { ...gift, amount: '9' }, { ...gift, amount: '5001' }, { ...gift, amount: '10.5' }, '{not json', '[]', JSON.stringify({ ...gift, pad: 'x'.repeat(5000) })]) {
      expect((await stk(body)).status, JSON.stringify(body).slice(0, 60)).toBe(400);
    }
    expect((await stk(gift, { Origin: 'https://attacker.example' })).status).toBe(403);
    expect((await stk(gift, { 'x-real-ip': '' })).status).toBe(503);
    expect(fake.prompts).toHaveLength(0);
  });

  test('is a 404 while giving is off and a 503 while it is not configured', async () => {
    expect((await handleStk(post('/', gift), { ready: false, backend })).status).toBe(404);
    expect((await handleStk(post('/', gift), { ready: true, backend: null })).status).toBe(503);
    expect(fake.prompts).toHaveLength(0);
  });

  test('limits prompts to one phone, even from different addresses and number formats', async () => {
    const formats = ['0712345678', '+254712345678', '254 712 345 678', '0712-345-678'];
    const codes = [];
    for (const [i, phone] of formats.entries()) codes.push((await stk({ ...gift, phone }, { 'x-real-ip': `203.0.113.${i}` })).status);
    expect(codes).toEqual([200, 200, 200, 429]);
    expect(fake.prompts).toHaveLength(3);
    const blocked = await stk();
    expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThan(0);
    // Another giver on the same network is not affected.
    expect((await stk({ ...gift, phone: '0722000000' })).status).toBe(200);
  });

  test('limits prompts from one address across many phones', async () => {
    const codes = [];
    for (let i = 0; i < 31; i++) codes.push((await stk({ ...gift, phone: `07${String(10000000 + i)}` })).status);
    expect(codes.filter(code => code === 200)).toHaveLength(30);
    expect(codes[30]).toBe(429);
  });

  test('sends nothing when the limit store is down', async () => {
    fake.storeDown = true;
    expect((await stk()).status).toBe(503);
    expect(fake.prompts).toHaveLength(0);
  });

  test('never stores a phone number or address', async () => {
    await stk();
    const stored = JSON.stringify([...fake.store]);
    expect(stored).not.toContain('712345678');
    expect(stored).not.toContain('203.0.113.7');
    expect(stored).not.toContain(CHECKOUT_ID);
  });

  test('reports a refused or unreadable Daraja reply as not confirmed', async () => {
    for (const reply of [{ status: 500, body: {} }, { body: { ResponseCode: '1' } }, { body: { ResponseCode: '0' } }, { body: { ResponseCode: '0', CheckoutRequestID: '<script>' } }]) {
      fake.push = () => reply;
      fake.store.clear();
      expect((await stk()).status).toBe(502);
    }
  });

  test('retries once with a new token when Daraja rejects the cached one', async () => {
    let first = true;
    fake.push = () => {
      if (!first) return { body: { ResponseCode: '0', CheckoutRequestID: CHECKOUT_ID } };
      first = false;
      return { status: 404, body: { errorCode: '404.001.03', errorMessage: 'Invalid Access Token' } };
    };
    expect((await stk()).status).toBe(200);
    expect(fake.tokens).toBe(2);
    // A persistent rejection stops after the single retry.
    fake.prompts = [];
    fake.push = () => ({ status: 401, body: {} });
    expect((await stk()).status).toBe(502);
    expect(fake.prompts).toHaveLength(2);
  });
});

test.describe('checking a payment', () => {
  test('reports each Daraja result without guessing', async () => {
    for (const [code, expected] of [['0', 'paid'], ['1032', 'cancelled'], ['1037', 'timeout'], ['4999', 'pending'], ['9999', 'not-confirmed']]) {
      fake.store.clear();
      await stk();
      fake.query = () => ({ body: { ResultCode: code } });
      expect(await (await status()).json(), code).toEqual({ status: expected });
    }
    fake.query = () => ({ status: 500, body: { errorCode: '500.001.1001' } });
    expect(await (await status()).json()).toEqual({ status: 'not-confirmed' });
  });

  test('ignores IDs this site did not issue, without asking Daraja', async () => {
    expect((await status()).status).toBe(404);
    expect((await status('not-an-id')).status).toBe(400);
    expect((await status(CHECKOUT_ID, { Origin: 'https://attacker.example' })).status).toBe(403);
    expect(fake.queries).toBe(0);
  });

  test('remembers a paid result', async () => {
    await stk();
    fake.query = () => ({ body: { ResultCode: '0' } });
    await status();
    fake.query = () => ({ status: 500, body: {} });
    expect(await (await status()).json()).toEqual({ status: 'paid' });
    expect(fake.queries).toBe(1);
  });

  test('limits checks for one payment', async () => {
    await stk();
    const codes = [];
    for (let i = 0; i < 91; i++) codes.push((await status()).status);
    expect(codes.slice(0, 90).every(code => code === 200)).toBe(true);
    expect(codes[90]).toBe(429);
  });
});

test.describe('callback from Safaricom', () => {
  test('acknowledges first, then confirms with Daraja', async () => {
    await stk();
    fake.query = () => ({ body: { ResultCode: '0' } });
    const { response, queriesBeforeWork } = await callback(callbackBody(0));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ResultCode: 0, ResultDesc: 'Accepted' });
    expect(queriesBeforeWork).toBe(0);
    expect(await readRequest(backend.redis, 'sandbox', CHECKOUT_ID)).toBe('paid');
  });

  test('a callback that claims "paid" is not believed on its own', async () => {
    await stk();
    fake.query = () => ({ body: { ResultCode: '1032' } });
    await callback(callbackBody(0));
    expect(await readRequest(backend.redis, 'sandbox', CHECKOUT_ID)).toBe('cancelled');
  });

  test('a repeated or late callback cannot undo a paid result', async () => {
    await stk();
    fake.query = () => ({ body: { ResultCode: '0' } });
    await callback(callbackBody(0));
    fake.query = () => ({ body: { ResultCode: '1032' } });
    await callback(callbackBody(1032));
    expect(await readRequest(backend.redis, 'sandbox', CHECKOUT_ID)).toBe('paid');
    expect(fake.queries).toBe(1);
  });

  test('a wrong token, or giving switched off, looks like a missing page', async () => {
    for (const token of ['', 'wrong', `${TEST_TOKEN}x`, TEST_TOKEN.slice(0, -1)]) {
      const { response, jobs } = await callback(callbackBody(0), token);
      expect(response.status).toBe(404);
      expect(jobs).toBe(0);
    }
    expect((await callback(callbackBody(0), TEST_TOKEN, { ready: false })).response.status).toBe(404);
    expect((await callback(callbackBody(0), TEST_TOKEN, { backend: null })).response.status).toBe(404);
  });

  test('unknown payments and broken bodies are acknowledged and ignored', async () => {
    await callback(callbackBody(0));
    for (const body of ['not json', '[]', {}, { Body: null }, { Body: 'x' }, callbackBody(0, 42), callbackBody(0, '../../etc')]) {
      const { response, jobs } = await callback(body);
      expect(response.status).toBe(200);
      expect(jobs).toBe(0);
    }
    expect(fake.queries).toBe(0);
    expect(fake.store.size).toBe(0);
  });
});

test.describe('settings', () => {
  test('the callback address avoids words Daraja rejects, and must be HTTPS', () => {
    expect(buildCallbackUrl('https://church.example/', 'abc')).toBe('https://church.example/api/giving/callback/abc');
    for (const word of ['mpesa', 'M-Pesa', 'SAFARICOM', 'xSqLx', 'aCmdb', 'query', 'exe']) expect(buildCallbackUrl(SITE_URL, `aaa${word}aaa`), word).toBeNull();
    expect(buildCallbackUrl('http://church.example', 'abc')).toBeNull();
    expect(buildCallbackUrl('https://mpesa.church.example', 'abc')).toBeNull();
  });

  test('the phone prompt stays off until every setting is present', () => {
    expect(getGivingBackend(TEST_ENV, SITE_URL)).not.toBeNull();
    for (const name of Object.keys(TEST_ENV).filter(key => !/_(MIN|MAX)_AMOUNT$/.test(key))) {
      expect(getGivingBackend({ ...TEST_ENV, [name]: '' }, SITE_URL), name).toBeNull();
    }
    expect(getGivingBackend({ ...TEST_ENV, KV_REST_API_URL: 'http://store.example' }, SITE_URL)).toBeNull();
  });
});
