import { SITE } from '../site';
import { getRedisConfig, type RedisConfig } from '../redis';
import { getDarajaConfig, type DarajaConfig } from './daraja';

export const CALLBACK_PATH = '/api/giving/callback';

export interface GivingBackend {
  config: DarajaConfig;
  redis: RedisConfig;
  callbackUrl: string;
}

// Daraja is widely reported to reject callback URLs containing these words, in any case.
// A random secret can contain a short one by chance, so the finished URL is checked.
const BLOCKED_WORDS = /m-?pesa|safaricom|exec?|cmd|sql|query/i;

export function buildCallbackUrl(siteUrl: string, secret: string): string | null {
  const url = `${siteUrl.replace(/\/+$/, '')}${CALLBACK_PATH}/${secret}`;
  return url.startsWith('https://') && !BLOCKED_WORDS.test(url) ? url : null;
}

// Null unless Daraja, the durable store and the callback URL are all usable.
export function getGivingBackend(env: Record<string, string | undefined> = process.env, siteUrl: string = SITE.url): GivingBackend | null {
  const config = getDarajaConfig(env);
  const redis = getRedisConfig(env);
  const callbackUrl = config && buildCallbackUrl(siteUrl, config.callbackSecret);
  return config && redis && callbackUrl ? { config, redis, callbackUrl } : null;
}
