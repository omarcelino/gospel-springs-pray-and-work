import { GIVING_READY } from '@/lib/giving';
import { getGivingBackend } from '@/lib/mpesa/backend';
import { handleStk } from '@/lib/mpesa/handlers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export function POST(request: Request) {
  return handleStk(request, { ready: GIVING_READY, backend: getGivingBackend() });
}
