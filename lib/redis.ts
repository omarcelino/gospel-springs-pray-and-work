// Minimal Redis-over-HTTPS client (Upstash REST format). Used for rate limits and
// short-lived payment request state, because Vercel Functions share no memory.

export interface RedisConfig {
  url: string;
  token: string;
}

export function getRedisConfig(env: Record<string, string | undefined> = process.env): RedisConfig | null {
  // The Vercel Marketplace integration sets the KV_ names; Upstash's own console uses UPSTASH_.
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token || !url.startsWith('https://')) return null;
  return { url, token };
}

// Throws on any failure, so callers must decide what happens when the store is down.
export async function redisCommand(config: RedisConfig, command: (string | number)[]): Promise<unknown> {
  const response = await fetch(config.url, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(command),
    cache: 'no-store',
    signal: AbortSignal.timeout(2_000),
  });
  const data = await response.json() as { result?: unknown; error?: unknown };
  if (!response.ok || data.error !== undefined || !('result' in data)) throw new Error('Redis command failed');
  return data.result;
}
