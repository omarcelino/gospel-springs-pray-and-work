import { clearDarajaTokenCacheForTests } from '../../lib/mpesa/daraja';
import { getGivingBackend } from '../../lib/mpesa/backend';
import { TEST_ENV } from './giving-env';

export const SITE_URL = 'https://church.example';
export const CHECKOUT_ID = 'ws_CO_030120270900001234567';
const STORE_URL = 'https://store.example';

export const backend = getGivingBackend({ ...TEST_ENV, KV_REST_API_URL: STORE_URL }, SITE_URL)!;
export const deps = { ready: true, backend };

type Reply = { status?: number; body: unknown };

// Stands in for Daraja and Redis by replacing fetch. Any other address fails the test.
export class FakeBackend {
  store = new Map<string, string>();
  storeDown = false;
  prompts: Record<string, unknown>[] = [];
  queries = 0;
  tokens = 0;
  push: () => Reply = () => ({ body: { ResponseCode: '0', CheckoutRequestID: CHECKOUT_ID } });
  query: () => Reply = () => ({ body: { ResultCode: '4999' } });
  private original = globalThis.fetch;

  install() {
    clearDarajaTokenCacheForTests();
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const reply = this.route(url, init?.body ? JSON.parse(String(init.body)) : undefined);
      return new Response(JSON.stringify(reply.body), { status: reply.status ?? 200 });
    }) as typeof fetch;
  }

  restore() {
    globalThis.fetch = this.original;
    clearDarajaTokenCacheForTests();
  }

  private route(url: string, body: unknown): Reply {
    if (url === STORE_URL) {
      if (this.storeDown) throw new Error('store down');
      return { body: { result: this.redis(body as (string | number)[]) } };
    }
    if (!url.startsWith('https://sandbox.safaricom.co.ke/')) throw new Error(`Unexpected request to ${url}`);
    if (url.includes('/oauth/')) {
      this.tokens += 1;
      return { body: { access_token: `mock-token-${this.tokens}`, expires_in: '3599' } };
    }
    if (url.endsWith('/stkpush/v1/processrequest')) {
      this.prompts.push(body as Record<string, unknown>);
      return this.push();
    }
    this.queries += 1;
    return this.query();
  }

  private redis([command, ...args]: (string | number)[]): unknown {
    if (command === 'EVAL') {
      const count = Number(args[1]);
      const keys = args.slice(2, 2 + count).map(String);
      const rules = args.slice(2 + count).map(Number);
      const used = (key: string) => Number(this.store.get(key) ?? 0);
      const waits = keys.map((key, i) => used(key) >= rules[i * 2] ? rules[i * 2 + 1] * 1000 : 0);
      if (Math.max(...waits) > 0) return Math.max(...waits);
      keys.forEach(key => this.store.set(key, String(used(key) + 1)));
      return 0;
    }
    const key = String(args[0]);
    if (command === 'GET') return this.store.get(key) ?? null;
    if (command === 'SET') {
      if (args.includes('NX') && this.store.has(key)) return null;
      if (args.includes('XX') && !this.store.has(key)) return null;
      this.store.set(key, String(args[1]));
      return 'OK';
    }
    throw new Error(`Unexpected Redis command ${command}`);
  }
}

export function post(path: string, body: unknown, headers: Record<string, string> = {}): Request {
  return new Request(`${SITE_URL}${path}`, {
    method: 'POST',
    headers: { Origin: SITE_URL, 'Content-Type': 'application/json', 'x-real-ip': '203.0.113.7', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}
