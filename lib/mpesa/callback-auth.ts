import { timingSafeEqual } from 'node:crypto';

export function callbackSecretMatches(provided: string, expected: string): boolean {
  const width = 256;
  const a = Buffer.alloc(width);
  const b = Buffer.alloc(width);
  const providedBytes = Buffer.from(provided, 'utf8');
  const expectedBytes = Buffer.from(expected, 'utf8');
  if (providedBytes.length > width || expectedBytes.length > width) return false;
  providedBytes.copy(a);
  expectedBytes.copy(b);
  const equal = timingSafeEqual(a, b);
  return equal && providedBytes.length === expectedBytes.length;
}
