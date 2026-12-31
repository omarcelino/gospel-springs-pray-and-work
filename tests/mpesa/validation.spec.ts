import { test, expect } from '@playwright/test';
import { normalizePhone } from '../../lib/mpesa/phone';
import { parseAmount } from '../../lib/mpesa/amount';
import { nairobiTimestamp } from '../../lib/mpesa/timestamp';
import { availableManualMethods, GIVING_READY, GIVING } from '../../lib/giving';
import { callbackSecretMatches } from '../../lib/mpesa/callback-auth';
import { buildQueryPayload, buildStkPayload, clearDarajaTokenCacheForTests, getDarajaConfig, mapDarajaResultCode, queryStkPush, sendStkPush } from '../../lib/mpesa/daraja';
import { readJsonLimited, sameOrigin } from '../../lib/mpesa/http';

test.describe('phone numbers', () => {
  test('accepts Kenyan mobile formats and normalises to 254', () => {
    expect(normalizePhone('0712345678')).toBe('254712345678');
    expect(normalizePhone('0112345678')).toBe('254112345678');
    expect(normalizePhone('+254712345678')).toBe('254712345678');
    expect(normalizePhone('254712345678')).toBe('254712345678');
    expect(normalizePhone('0712 345 678')).toBe('254712345678');
    expect(normalizePhone('0712-345-678')).toBe('254712345678');
    expect(normalizePhone('712345678')).toBeNull(); // bare 9-digit numbers are not an accepted format
  });

  test('rejects malformed or non-mobile numbers', () => {
    for (const bad of ['', '0812345678', '071234567', '07123456789', '+25471234567', '+2547123456789', '12345', 'abc', '0712345678x']) {
      expect(normalizePhone(bad), bad).toBeNull();
    }
  });
});

test.describe('amounts', () => {
  test('accepts whole shillings within bounds', () => {
    expect(parseAmount('100', 10, 70000)).toBe(100);
    expect(parseAmount(' 500 ', 10, 70000)).toBe(500);
    expect(parseAmount('10', 10, 70000)).toBe(10);
    expect(parseAmount('70000', 10, 70000)).toBe(70000);
  });

  test('rejects decimals, signs, text and out-of-range values', () => {
    for (const bad of ['', '0', '9', '70001', '100.5', '-100', '1e3', '1,000', 'abc', '1234567890']) {
      expect(parseAmount(bad, 10, 70000), bad).toBeNull();
    }
  });
});

test.describe('Nairobi timestamp', () => {
  test('uses Africa/Nairobi time, not UTC', () => {
    // 2027-01-03 06:00:00 UTC is 09:00:00 in Nairobi (UTC+3).
    expect(nairobiTimestamp(new Date('2027-01-03T06:00:00Z'))).toBe('20270103090000');
    // Just before Nairobi midnight rolls over: 2026-12-31 21:30 UTC is 2027-01-01 00:30 Nairobi.
    expect(nairobiTimestamp(new Date('2026-12-31T21:30:00Z'))).toBe('20270101003000');
  });
});

test.describe('giving details', () => {
  test('giving is switched off and no details are invented', () => {
    expect(GIVING_READY).toBe(false);
    expect(GIVING.till).toBeNull();
    expect(GIVING.paybill).toBeNull();
    expect(GIVING.sendMoneyPhone).toBeNull();
    expect(availableManualMethods()).toEqual([]);
  });

  test('a method shows only when its number and registered name are both set', () => {
    expect(availableManualMethods({ ...GIVING, till: '000000', tillName: null })).toEqual([]);
    expect(availableManualMethods({ ...GIVING, till: '000000', tillName: 'Test Name' })).toHaveLength(1);
  });
});

test.describe('Daraja request payloads', () => {
  const baseEnv = {
    MPESA_ENV: 'sandbox',
    MPESA_CONSUMER_KEY: 'mock-key',
    MPESA_CONSUMER_SECRET: 'mock-secret',
    MPESA_PASSKEY: 'mock-passkey',
    MPESA_SHORTCODE: '174379',
    MPESA_CALLBACK_SECRET: 'mock-callback-secret-value-123456789',
    MPESA_RATE_LIMIT_READY: 'true',
  };

  test('Paybill uses CustomerPayBillOnline and Paybill as BusinessShortCode and PartyB', () => {
    const config = getDarajaConfig({ ...baseEnv, MPESA_TYPE: 'paybill' });
    expect(config).not.toBeNull();
    const payload = buildStkPayload({ config: config!, phone: '254712345678', amount: 100, callbackUrl: 'https://church.example/api/mpesa/callback/secret', timestamp: '20270103090000' });
    expect(payload.TransactionType).toBe('CustomerPayBillOnline');
    expect(payload.BusinessShortCode).toBe('174379');
    expect(payload.PartyB).toBe('174379');
    expect(payload.PartyA).toBe('254712345678');
    expect(payload.PhoneNumber).toBe('254712345678');
    expect(payload.Password).toBe(Buffer.from('174379mock-passkey20270103090000').toString('base64'));
  });

  test('Till uses CustomerBuyGoodsOnline with the HO shortcode and Till as PartyB', () => {
    const config = getDarajaConfig({ ...baseEnv, MPESA_TYPE: 'till', MPESA_TILL: '998877' });
    expect(config).not.toBeNull();
    const payload = buildStkPayload({ config: config!, phone: '254112345678', amount: 250, callbackUrl: 'https://church.example/api/mpesa/callback/secret', timestamp: '20270103090000' });
    expect(payload.TransactionType).toBe('CustomerBuyGoodsOnline');
    expect(payload.BusinessShortCode).toBe('174379');
    expect(payload.PartyB).toBe('998877');
  });

  test('query payload includes the Nairobi timestamp and STK password', () => {
    const config = getDarajaConfig({ ...baseEnv, MPESA_TYPE: 'paybill' });
    const payload = buildQueryPayload(config!, 'ws_CO_1234567890', '20270103090000');
    expect(payload).toEqual({ BusinessShortCode: '174379', Password: Buffer.from('174379mock-passkey20270103090000').toString('base64'), Timestamp: '20270103090000', CheckoutRequestID: 'ws_CO_1234567890' });
  });
});

test.describe('Daraja payment status mapping', () => {
  test('maps all authoritative and pending codes', () => {
    expect(mapDarajaResultCode(0)).toBe('paid');
    expect(mapDarajaResultCode('1032')).toBe('cancelled');
    expect(mapDarajaResultCode(1037)).toBe('timeout');
    expect(mapDarajaResultCode(4999)).toBe('pending');
  });

  test('unknown and delayed codes remain not confirmed', () => {
    expect(mapDarajaResultCode('500.001.1001')).toBe('not-confirmed');
    expect(mapDarajaResultCode(4001)).toBe('not-confirmed');
    expect(mapDarajaResultCode(undefined)).toBe('not-confirmed');
  });
});

test('callback secret comparison rejects a wrong secret and accepts the exact secret', () => {
  expect(callbackSecretMatches('correct-secret', 'correct-secret')).toBe(true);
  expect(callbackSecretMatches('wrong-secret', 'correct-secret')).toBe(false);
});

test('request helpers require same-origin and cap API body size', async () => {
  expect(sameOrigin(new Request('https://church.example/api/mpesa/stk', { method: 'POST', headers: { Origin: 'https://church.example' } }))).toBe(true);
  expect(sameOrigin(new Request('https://church.example/api/mpesa/stk', { method: 'POST', headers: { Origin: 'https://attacker.example' } }))).toBe(false);
  expect(sameOrigin(new Request('https://church.example/api/mpesa/stk', { method: 'POST' }))).toBe(false);
  const valid = new Request('https://church.example/api/mpesa/stk', { method: 'POST', body: JSON.stringify({ phone: '0712345678' }) });
  expect(await readJsonLimited(valid)).toEqual({ phone: '0712345678' });
  const oversized = new Request('https://church.example/api/mpesa/stk', { method: 'POST', body: JSON.stringify({ value: 'x'.repeat(5000) }) });
  expect(await readJsonLimited(oversized)).toBeNull();
});

test('Daraja fetches are mocked and use OAuth then the expected endpoints', async () => {
  const originalFetch = globalThis.fetch;
  clearDarajaTokenCacheForTests();
  const calls: { url: string; init?: RequestInit }[] = [];
  globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, init });
    if (url.includes('/oauth/')) return new Response(JSON.stringify({ access_token: 'mock-token', expires_in: 3600 }), { status: 200 });
    return new Response(JSON.stringify({ ResponseCode: '0', CheckoutRequestID: 'ws_CO_1234567890' }), { status: 200 });
  }) as typeof fetch;

  try {
    const config = getDarajaConfig({
      MPESA_ENV: 'sandbox', MPESA_TYPE: 'paybill', MPESA_SHORTCODE: '174379', MPESA_PASSKEY: 'mock-passkey',
      MPESA_CONSUMER_KEY: 'mock-key', MPESA_CONSUMER_SECRET: 'mock-secret', MPESA_CALLBACK_SECRET: 'mock-callback-secret-value-123456789',
      MPESA_RATE_LIMIT_READY: 'true',
    })!;
    const pushResponse = await sendStkPush(config, buildStkPayload({ config, phone: '254712345678', amount: 100, callbackUrl: 'https://church.example/callback', timestamp: '20270103090000' }));
    expect(pushResponse.ok).toBe(true);
    await queryStkPush(config, 'ws_CO_1234567890');
    expect(calls.map(call => call.url)).toEqual([
      'https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials',
      'https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest',
      'https://sandbox.safaricom.co.ke/mpesa/stkpushquery/v1/query',
    ]);
    expect(calls[1].init?.method).toBe('POST');
    expect(JSON.parse(String(calls[1].init?.body)).PartyB).toBe('174379');
  } finally {
    globalThis.fetch = originalFetch;
    clearDarajaTokenCacheForTests();
  }
});

test('incomplete Daraja environment is not configured', () => {
  expect(getDarajaConfig({ MPESA_ENV: 'sandbox', MPESA_TYPE: 'till' })).toBeNull();
  expect(getDarajaConfig({ MPESA_ENV: 'sandbox', MPESA_TYPE: 'till', MPESA_TILL: '998877' })).toBeNull();
});
