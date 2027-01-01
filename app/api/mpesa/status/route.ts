import { GIVING_READY } from '@/lib/giving';
import { getGivingBackend } from '@/lib/mpesa/backend';
import { handleStatus } from '@/lib/mpesa/handlers';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export function POST(request: Request) {
  return handleStatus(request, { ready: GIVING_READY, backend: getGivingBackend() });
}
