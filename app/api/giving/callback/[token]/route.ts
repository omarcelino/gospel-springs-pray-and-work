import { after } from 'next/server';
import { GIVING_READY } from '@/lib/giving';
import { getGivingBackend } from '@/lib/mpesa/backend';
import { handleCallback } from '@/lib/mpesa/handlers';

// Keep "mpesa" out of this path: Daraja is reported to reject callback URLs containing it.
// Keep "secret" out of the folder name: .gitignore skips *secret*, so it would never be committed.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return handleCallback(request, token, { ready: GIVING_READY, backend: getGivingBackend(), defer: after });
}
