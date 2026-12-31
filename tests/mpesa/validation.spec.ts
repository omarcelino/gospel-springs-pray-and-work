import { test, expect } from '@playwright/test';
import { normalizePhone } from '../../lib/mpesa/phone';
import { parseAmount } from '../../lib/mpesa/amount';
import { nairobiTimestamp } from '../../lib/mpesa/timestamp';
import { availableManualMethods, GIVING_READY, GIVING } from '../../lib/giving';

test.describe('phone numbers', () => {
  test('accepts Kenyan mobile formats and normalises to 254', () => {
    expect(normalizePhone('0712345678')).toBe('254712345678');
    expect(normalizePhone('0112345678')).toBe('254112345678');
    expect(normalizePhone('+254712345678')).toBe('254712345678');
    expect(normalizePhone('254712345678')).toBe('254712345678');
    expect(normalizePhone('0712 345 678')).toBe('254712345678');
    expect(normalizePhone('0712-345-678')).toBe('254712345678');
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
