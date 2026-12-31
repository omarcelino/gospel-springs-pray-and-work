import { NextResponse } from 'next/server';
import { GIVING_READY } from '@/lib/giving';
import { getDarajaConfig, mapDarajaResultCode, queryStkPush, type PaymentStatus } from '@/lib/mpesa/daraja';
import { clientIp, readJsonLimited, sameOrigin } from '@/lib/mpesa/http';
import { checkStatusRateLimit } from '@/lib/mpesa/rate-limit';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!GIVING_READY) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected' }, { status: 403 });
  const config = getDarajaConfig();
  if (!config) return NextResponse.json({ error: 'Giving is not configured' }, { status: 503 });
  const body = await readJsonLimited(request);
  const checkoutRequestId = typeof body?.checkoutRequestId === 'string' ? body.checkoutRequestId : '';
  if (!/^ws_CO_[A-Za-z0-9_-]{8,100}$/.test(checkoutRequestId)) {
    return NextResponse.json({ error: 'Invalid checkout request.' }, { status: 400 });
  }
  const ip = clientIp(request);
  if (!ip) return NextResponse.json({ error: 'Request could not be verified.' }, { status: 503 });
  try {
    if (!(await checkStatusRateLimit(ip))) {
      return NextResponse.json({ error: 'Status checks are temporarily unavailable.' }, { status: 503 });
    }
  } catch {
    return NextResponse.json({ error: 'Status checks are temporarily unavailable.' }, { status: 503 });
  }

  try {
    const response = await queryStkPush(config, checkoutRequestId);
    if (!response.ok) return NextResponse.json({ status: 'not-confirmed' satisfies PaymentStatus }, { headers: { 'Cache-Control': 'no-store' } });
    const result = await response.json() as { ResultCode?: unknown };
    const status = mapDarajaResultCode(result.ResultCode);
    return NextResponse.json({ status }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ status: 'not-confirmed' satisfies PaymentStatus }, { headers: { 'Cache-Control': 'no-store' } });
  }
}
