import { redisCommand, type RedisConfig } from '../redis';

export interface Limit {
  key: string;
  max: number;
  windowSeconds: number;
}

export type RateLimitResult =
  | { outcome: 'allowed' }
  | { outcome: 'limited'; retryAfterSeconds: number }
  | { outcome: 'unavailable' };

const MINUTES = 60;
const HOURS = 60 * MINUTES;

// Many givers can share one IP address (church Wi-Fi, mobile networks), so the IP limit is
// generous. The phone limit is what stops someone being spammed with prompts.
export function stkLimits(ipHash: string, phoneHash: string): Limit[] {
  return [
    { key: `stk:phone:${phoneHash}`, max: 3, windowSeconds: 10 * MINUTES },
    { key: `stk:phone-day:${phoneHash}`, max: 10, windowSeconds: 24 * HOURS },
    { key: `stk:ip:${ipHash}`, max: 30, windowSeconds: 10 * MINUTES },
    { key: 'stk:all', max: 300, windowSeconds: 1 * HOURS },
  ];
}

// The form polls every 3 seconds for up to 3 minutes: about 60 checks for each payment.
export function statusLimits(ipHash: string, requestHash: string): Limit[] {
  return [
    { key: `status:request:${requestHash}`, max: 90, windowSeconds: 10 * MINUTES },
    { key: `status:ip:${ipHash}`, max: 1800, windowSeconds: 10 * MINUTES },
  ];
}

// Runs atomically in Redis. A request counts only when every limit has room, so blocked
// attempts do not extend a block. Returns 0 when allowed, otherwise the wait in ms.
export const LIMIT_SCRIPT = `
local wait = 0
for i = 1, #KEYS do
  local used = tonumber(redis.call('GET', KEYS[i]) or '0')
  if used >= tonumber(ARGV[i * 2 - 1]) then
    local ttl = redis.call('PTTL', KEYS[i])
    if ttl < 0 then
      redis.call('EXPIRE', KEYS[i], ARGV[i * 2])
      ttl = tonumber(ARGV[i * 2]) * 1000
    end
    wait = math.max(wait, ttl, 1)
  end
end
if wait > 0 then return wait end
for i = 1, #KEYS do
  if redis.call('INCR', KEYS[i]) == 1 then redis.call('EXPIRE', KEYS[i], ARGV[i * 2]) end
end
return 0
`;

// Fails closed: if the store cannot answer, the caller must refuse the request.
export async function checkLimits(redis: RedisConfig, scope: string, limits: Limit[]): Promise<RateLimitResult> {
  try {
    const wait = await redisCommand(redis, [
      'EVAL', LIMIT_SCRIPT, limits.length,
      ...limits.map(limit => `giving:${scope}:${limit.key}`),
      ...limits.flatMap(limit => [limit.max, limit.windowSeconds]),
    ]);
    if (typeof wait !== 'number' || !Number.isFinite(wait) || wait < 0) return { outcome: 'unavailable' };
    return wait === 0 ? { outcome: 'allowed' } : { outcome: 'limited', retryAfterSeconds: Math.ceil(wait / 1000) };
  } catch {
    return { outcome: 'unavailable' };
  }
}
