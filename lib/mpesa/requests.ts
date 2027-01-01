import { createHash } from 'node:crypto';
import { redisCommand, type RedisConfig } from '../redis';
import type { PaymentStatus } from './daraja';

// Remembers which prompts this site sent, so the status and callback endpoints ignore
// any other ID. Holds a hashed ID and a status only: no phone number, name or amount.
export type FinalStatus = Extract<PaymentStatus, 'paid' | 'cancelled' | 'timeout'>;
export type StoredStatus = 'pending' | FinalStatus;

const TTL_SECONDS = 24 * 60 * 60;
const STORED: readonly string[] = ['pending', 'paid', 'cancelled', 'timeout'];

export function requestHash(checkoutRequestId: string): string {
  return createHash('sha256').update(checkoutRequestId).digest('hex');
}

const keyFor = (scope: string, id: string) => `giving:${scope}:request:${requestHash(id)}`;

export function isFinal(status: PaymentStatus): status is FinalStatus {
  return status === 'paid' || status === 'cancelled' || status === 'timeout';
}

export async function rememberRequest(redis: RedisConfig, scope: string, id: string): Promise<void> {
  await redisCommand(redis, ['SET', keyFor(scope, id), 'pending', 'EX', TTL_SECONDS, 'NX']);
}

export async function readRequest(redis: RedisConfig, scope: string, id: string): Promise<StoredStatus | null> {
  const value = await redisCommand(redis, ['GET', keyFor(scope, id)]);
  return typeof value === 'string' && STORED.includes(value) ? value as StoredStatus : null;
}

export async function finishRequest(redis: RedisConfig, scope: string, id: string, status: FinalStatus): Promise<void> {
  await redisCommand(redis, ['SET', keyFor(scope, id), status, 'EX', TTL_SECONDS, 'XX']);
}
