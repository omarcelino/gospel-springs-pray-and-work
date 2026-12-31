// This adapter is intentionally fail-closed until a durable provider is
// configured. Vercel Functions do not share in-memory state between requests.
// The provider is wired after the project owner approves its pricing.
export async function checkStkRateLimits(_ipKey: string, _phoneKey: string): Promise<boolean> {
  return false;
}

export async function checkStatusRateLimit(_ipKey: string): Promise<boolean> {
  return false;
}
