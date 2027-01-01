import { createHash } from 'node:crypto';
import { nairobiTimestamp } from './timestamp';

export type MpesaType = 'paybill' | 'till';
export interface DarajaConfig {
  env: 'sandbox' | 'production';
  consumerKey: string;
  consumerSecret: string;
  passkey: string;
  type: MpesaType;
  shortcode: string;
  till?: string;
  callbackSecret: string;
  minAmount: number;
  maxAmount: number;
}

export function getDarajaConfig(env: Record<string, string | undefined> = process.env): DarajaConfig | null {
  const mpesaEnv = env.MPESA_ENV;
  const type = env.MPESA_TYPE;
  const minAmount = Number(env.MPESA_MIN_AMOUNT || 1);
  const maxAmount = Number(env.MPESA_MAX_AMOUNT || 250000);
  if (
    (mpesaEnv !== 'sandbox' && mpesaEnv !== 'production') ||
    (type !== 'paybill' && type !== 'till') ||
    !env.MPESA_CONSUMER_KEY || !env.MPESA_CONSUMER_SECRET || !env.MPESA_PASSKEY ||
    !env.MPESA_SHORTCODE || !env.MPESA_CALLBACK_SECRET ||
    (type === 'till' && !env.MPESA_TILL) ||
    !/^\d{5,7}$/.test(env.MPESA_SHORTCODE) ||
    (type === 'till' && !/^\d{5,7}$/.test(env.MPESA_TILL ?? '')) ||
    !Number.isSafeInteger(minAmount) || !Number.isSafeInteger(maxAmount) ||
    minAmount < 1 || maxAmount < minAmount ||
    !/^[A-Za-z0-9_-]{24,256}$/.test(env.MPESA_CALLBACK_SECRET)
  ) return null;

  return {
    env: mpesaEnv,
    consumerKey: env.MPESA_CONSUMER_KEY,
    consumerSecret: env.MPESA_CONSUMER_SECRET,
    passkey: env.MPESA_PASSKEY,
    type,
    shortcode: env.MPESA_SHORTCODE,
    till: type === 'till' ? env.MPESA_TILL : undefined,
    callbackSecret: env.MPESA_CALLBACK_SECRET,
    minAmount,
    maxAmount,
  };
}

export function darajaBaseUrl(config: DarajaConfig): string {
  return config.env === 'production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke';
}

export function stkPassword(shortcode: string, passkey: string, timestamp: string): string {
  return Buffer.from(`${shortcode}${passkey}${timestamp}`, 'utf8').toString('base64');
}

export function buildStkPayload(input: {
  config: DarajaConfig;
  phone: string;
  amount: number;
  callbackUrl: string;
  timestamp?: string;
}) {
  const { config } = input;
  const timestamp = input.timestamp ?? nairobiTimestamp();
  return {
    BusinessShortCode: config.shortcode,
    Password: stkPassword(config.shortcode, config.passkey, timestamp),
    Timestamp: timestamp,
    TransactionType: config.type === 'paybill' ? 'CustomerPayBillOnline' : 'CustomerBuyGoodsOnline',
    Amount: input.amount,
    PartyA: input.phone,
    PartyB: config.type === 'paybill' ? config.shortcode : config.till!,
    PhoneNumber: input.phone,
    CallBackURL: input.callbackUrl,
    AccountReference: 'Gospel Springs',
    TransactionDesc: 'Church giving',
  };
}

export function buildQueryPayload(config: DarajaConfig, checkoutRequestId: string, timestamp = nairobiTimestamp()) {
  return {
    BusinessShortCode: config.shortcode,
    Password: stkPassword(config.shortcode, config.passkey, timestamp),
    Timestamp: timestamp,
    CheckoutRequestID: checkoutRequestId,
  };
}

export type PaymentStatus = 'pending' | 'paid' | 'cancelled' | 'timeout' | 'failed' | 'not-confirmed';

export function mapDarajaResultCode(code: unknown): PaymentStatus {
  const normalized = typeof code === 'number' ? String(code) : typeof code === 'string' ? code.trim() : '';
  if (normalized === '0') return 'paid';
  if (normalized === '1032') return 'cancelled';
  if (normalized === '1037') return 'timeout';
  if (normalized === '4999') return 'pending';
  // Daraja query responses can be delayed or incomplete. Unknown result codes
  // are never evidence that a payment failed or succeeded.
  return 'not-confirmed';
}

// Long enough for a slow Daraja reply, short enough to finish inside a Vercel Function.
const DARAJA_TIMEOUT_MS = 10_000;

type TokenCache = { value: string; expiresAt: number; identity: string };
let tokenCache: TokenCache | undefined;

async function accessToken(config: DarajaConfig): Promise<string> {
  const identity = createHash('sha256').update(`${config.env}\0${config.consumerKey}\0${config.consumerSecret}`).digest('hex');
  if (tokenCache && tokenCache.identity === identity && tokenCache.expiresAt > Date.now() + 30_000) return tokenCache.value;
  const url = `${darajaBaseUrl(config)}/oauth/v1/generate?grant_type=client_credentials`;
  const auth = Buffer.from(`${config.consumerKey}:${config.consumerSecret}`, 'utf8').toString('base64');
  const response = await fetch(url, { headers: { Authorization: `Basic ${auth}` }, cache: 'no-store', signal: AbortSignal.timeout(DARAJA_TIMEOUT_MS) });
  if (!response.ok) throw new Error('Daraja authorization was not confirmed');
  const data = await response.json() as { access_token?: unknown; expires_in?: unknown };
  if (typeof data.access_token !== 'string' || !data.access_token) throw new Error('Daraja authorization was not confirmed');
  const expiresSeconds = Number(data.expires_in) || 3600;
  tokenCache = { value: data.access_token, expiresAt: Date.now() + expiresSeconds * 1000, identity };
  return tokenCache.value;
}

// Another server instance can request a token and make this one's cached token invalid.
async function tokenRejected(response: Response): Promise<boolean> {
  if (response.status === 401) return true;
  if (response.status !== 404) return false;
  const data = await response.clone().json().catch(() => null) as { errorCode?: unknown } | null;
  return data?.errorCode === '404.001.03';
}

async function postDaraja(config: DarajaConfig, path: string, body: unknown): Promise<Response> {
  const response = await postOnce(config, path, body);
  if (!(await tokenRejected(response))) return response;
  // A rejected token means nothing was processed, so one retry cannot send a second prompt.
  tokenCache = undefined;
  return postOnce(config, path, body);
}

async function postOnce(config: DarajaConfig, path: string, body: unknown): Promise<Response> {
  const token = await accessToken(config);
  return fetch(`${darajaBaseUrl(config)}${path}`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
    signal: AbortSignal.timeout(DARAJA_TIMEOUT_MS),
  });
}

export async function sendStkPush(config: DarajaConfig, payload: ReturnType<typeof buildStkPayload>) {
  return postDaraja(config, '/mpesa/stkpush/v1/processrequest', payload);
}

export async function queryStkPush(config: DarajaConfig, checkoutRequestId: string) {
  return postDaraja(config, '/mpesa/stkpushquery/v1/query', buildQueryPayload(config, checkoutRequestId));
}

// Exported for deterministic test isolation; this only clears in-process OAuth
// cache and never affects payment state.
export function clearDarajaTokenCacheForTests() {
  tokenCache = undefined;
}
