import { readFileSync } from 'node:fs';
import path from 'node:path';

// Made-up settings for tests only: no real credential or address. Nothing listens at the
// store address, so the real test server must refuse rather than send a prompt.
export const TEST_ENV: Record<string, string> = JSON.parse(readFileSync(path.join(__dirname, 'giving-env.json'), 'utf8'));
export const TEST_TOKEN = TEST_ENV.MPESA_CALLBACK_SECRET;
