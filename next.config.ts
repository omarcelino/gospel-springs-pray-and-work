import type { NextConfig } from 'next';
import { contentSecurityPolicy, SECURITY_HEADERS } from './lib/security';

const dev = process.env.NODE_ENV === 'development';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY_HEADERS },
      // Everything except /giving, which gets its policy from middleware.ts.
      { source: '/((?!giving$).*)', headers: [{ key: 'Content-Security-Policy', value: contentSecurityPolicy({ dev }) }] },
    ];
  },
};

export default nextConfig;
