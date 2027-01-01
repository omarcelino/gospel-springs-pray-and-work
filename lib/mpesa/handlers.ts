import { createHmac } from 'node:crypto';
import { parseAmount } from './amount';
import type { GivingBackend } from './backend';
import { callbackSecretMatches } from './callback-auth';
import { buildStkPayload, mapDarajaResultCode, queryStkPush, sendStkPush, type PaymentStatus } from './daraja';
import { clientIp, readJsonLimited, sameOrigin } from './http';
import { normalizePhone } from './phone';
import { checkLimits, stkLimits, statusLimits, type RateLimitResult } from './rate-limit';
import { finishRequest, isFinal, readRequest, rememberRequest, requestHash } from './requests';

// The route files only pass in the switch and settings, so tests can run these directly.
export interface HandlerDeps {
  ready: boolean;
  backend: GivingBackend | null;
}

const CHECKOUT_ID = /^ws_CO_[A-Za-z0-9_-]{8,100}$/;

function reply(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

const notFound = () => reply({ error: 'Not found' }, 404);

// Keyed, so phone numbers and IP addresses cannot be recovered from the store by guessing.
function keyedHash(backend: GivingBackend, kind: 'ip' | 'phone', value: string): string {
  return createHmac('sha256', backend.config.consumerSecret).update(`${kind}:${value}`).digest('hex');
}

function refuse(result: Exclude<RateLimitResult, { outcome: 'allowed' }>, limitedMessage: string): Response {
  return result.outcome === 'limited'
    ? reply({ error: limitedMessage }, 429, { 'Retry-After': String(result.retryAfterSeconds) })
    : reply({ error: 'Giving is temporarily unavailable. Please try again later.' }, 503);
}

async function confirmWithDaraja(backend: GivingBackend, id: string): Promise<PaymentStatus> {
  try {
    const response = await queryStkPush(backend.config, id);
    if (!response.ok) return 'not-confirmed';
    const result = await response.json() as { ResultCode?: unknown };
    return mapDarajaResultCode(result.ResultCode);
  } catch {
    return 'not-confirmed';
  }
}

export async function handleStk(request: Request, { ready, backend }: HandlerDeps): Promise<Response> {
  if (!ready) return notFound();
  if (!sameOrigin(request)) return reply({ error: 'Request rejected' }, 403);
  if (!backend) return reply({ error: 'Giving is not configured' }, 503);
  const { config, redis, callbackUrl } = backend;

  const body = await readJsonLimited(request);
  const phone = typeof body?.phone === 'string' ? normalizePhone(body.phone) : null;
  const amount = typeof body?.amount === 'string' || typeof body?.amount === 'number'
    ? parseAmount(String(body.amount), config.minAmount, config.maxAmount)
    : null;
  if (!phone || amount === null) return reply({ error: 'Enter a valid phone number and whole-shilling amount.' }, 400);

  const ip = clientIp(request);
  if (!ip) return reply({ error: 'Request could not be verified.' }, 503);
  const limit = await checkLimits(redis, config.env, stkLimits(keyedHash(backend, 'ip', ip), keyedHash(backend, 'phone', phone)));
  if (limit.outcome !== 'allowed') return refuse(limit, 'Too many requests. Check your M-Pesa messages, then try again later.');

  try {
    const response = await sendStkPush(config, buildStkPayload({ config, phone, amount, callbackUrl }));
    const data = response.ok ? await response.json() as { ResponseCode?: unknown; CheckoutRequestID?: unknown } : null;
    const id = data?.CheckoutRequestID;
    if (String(data?.ResponseCode) !== '0' || typeof id !== 'string' || !CHECKOUT_ID.test(id)) {
      return reply({ error: 'The request was not confirmed. Check your M-Pesa messages before trying again.' }, 502);
    }
    // The prompt is already on its way, so a store failure here must not look like a failed request.
    await rememberRequest(redis, config.env, id).catch(() => console.error('giving: could not remember a sent prompt'));
    return reply({ checkoutRequestId: id });
  } catch {
    return reply({ error: 'The request was not confirmed. Check your M-Pesa messages before trying again.' }, 502);
  }
}

export async function handleStatus(request: Request, { ready, backend }: HandlerDeps): Promise<Response> {
  if (!ready) return notFound();
  if (!sameOrigin(request)) return reply({ error: 'Request rejected' }, 403);
  if (!backend) return reply({ error: 'Giving is not configured' }, 503);
  const { config, redis } = backend;

  const body = await readJsonLimited(request);
  const id = typeof body?.checkoutRequestId === 'string' ? body.checkoutRequestId : '';
  if (!CHECKOUT_ID.test(id)) return reply({ error: 'Invalid checkout request.' }, 400);
  const ip = clientIp(request);
  if (!ip) return reply({ error: 'Request could not be verified.' }, 503);
  const limit = await checkLimits(redis, config.env, statusLimits(keyedHash(backend, 'ip', ip), requestHash(id)));
  if (limit.outcome !== 'allowed') return refuse(limit, 'Too many status checks. Please wait a moment.');

  try {
    const stored = await readRequest(redis, config.env, id);
    if (!stored) return reply({ error: 'Unknown checkout request.' }, 404);
    if (stored === 'paid') return reply({ status: stored });
    const status = await confirmWithDaraja(backend, id);
    if (isFinal(status)) await finishRequest(redis, config.env, id, status).catch(() => undefined);
    return reply({ status });
  } catch {
    return reply({ status: 'not-confirmed' satisfies PaymentStatus });
  }
}

// Safaricom posts here when a prompt ends. The body is never trusted: it only makes the
// server ask Daraja for the result. `defer` runs that work after the quick acknowledgement.
export async function handleCallback(
  request: Request,
  token: string,
  { ready, backend, defer }: HandlerDeps & { defer: (work: () => Promise<void>) => void },
): Promise<Response> {
  // A wrong token looks exactly like a missing page.
  if (!ready || !backend || !callbackSecretMatches(token, backend.config.callbackSecret)) return notFound();
  const body = await readJsonLimited(request);
  const callback = (body?.Body as { stkCallback?: { CheckoutRequestID?: unknown; ResultCode?: unknown } } | undefined)?.stkCallback;
  const id = callback?.CheckoutRequestID;

  if (typeof id === 'string' && CHECKOUT_ID.test(id)) {
    const claimsPaid = mapDarajaResultCode(callback?.ResultCode) === 'paid';
    defer(async () => {
      try {
        const stored = await readRequest(backend.redis, backend.config.env, id);
        if (!stored || stored === 'paid') return;
        const status = await confirmWithDaraja(backend, id);
        if (isFinal(status)) await finishRequest(backend.redis, backend.config.env, id, status);
        if (claimsPaid && status !== 'paid') console.warn(`giving: callback said paid, Daraja said ${status}`);
      } catch {
        console.error('giving: a callback could not be confirmed');
      }
    });
  } else {
    console.warn('giving: callback with an unexpected body');
  }
  return reply({ ResultCode: 0, ResultDesc: 'Accepted' });
}
