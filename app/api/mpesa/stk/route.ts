import { createHmac } from 'node:crypto';
import { NextResponse } from 'next/server';
import { SITE } from '@/lib/site';
import { GIVING_READY } from '@/lib/giving';
import { getDarajaConfig, buildStkPayload, sendStkPush } from '@/lib/mpesa/daraja';
import { normalizePhone } from '@/lib/mpesa/phone';
import { parseAmount } from '@/lib/mpesa/amount';
import { clientIp, readJsonLimited, sameOrigin } from '@/lib/mpesa/http';
import { checkStkRateLimits } from '@/lib/mpesa/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!GIVING_READY) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected' }, { status: 403 });
  const config = getDarajaConfig();
  if (!config) return NextResponse.json({ error: 'Giving is not configured' }, { status: 503 });

  const body = await readJsonLimited(request);
  const phone = typeof body?.phone === 'string' ? normalizePhone(body.phone) : null;
  const amount = typeof body?.amount === 'string' || typeof body?.amount === 'number'
    ? parseAmount(String(body.amount), config.minAmount, config.maxAmount)
    : null;
  if (!phone || amount === null) return NextResponse.json({ error: 'Enter a valid phone number and whole-shilling amount.' }, { status: 400 });

  const ip = clientIp(request);
  if (!ip) return NextResponse.json({ error: 'Request could not be verified.' }, { status: 503 });
  const phoneKey = createHmac('sha256', config.callbackSecret).update(phone).digest('hex');
  let allowed = false;
  try {
    allowed = await checkStkRateLimits(ip, phoneKey);
  } catch {
    allowed = false;
  }
  if (!allowed) return NextResponse.json({ error: 'Giving is temporarily unavailable. Please try again later.' }, { status: 503 });

  const callbackUrl = `${SITE.url.replace(/\/$/, '')}/api/mpesa/callback/${encodeURIComponent(config.callbackSecret)}`;
  const payload = buildStkPayload({ config, phone, amount, callbackUrl });
  try {
    const response = await sendStkPush(config, payload);
    if (!response.ok) return NextResponse.json({ error: 'The request was not confirmed. Please try again later.' }, { status: 502 });
    const data = await response.json() as { ResponseCode?: unknown; CheckoutRequestID?: unknown };
    if (String(data.ResponseCode) !== '0' || typeof data.CheckoutRequestID !== 'string' || !data.CheckoutRequestID) {
      return NextResponse.json({ error: 'The request was not accepted. Please check your details and try again.' }, { status: 502 });
    }
    return NextResponse.json({ checkoutRequestId: data.CheckoutRequestID }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'The request was not confirmed. Check your M-Pesa messages before trying again.' }, { status: 502 });
  }
}
