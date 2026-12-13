import type { NextConfig } from 'next';
const backend = (process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000').replace(/\/$/, '');
const nextConfig: NextConfig = {
  output: 'standalone',
  experimental: {
    // Include multipart overhead for the API's 20 MB document limit.
    proxyClientMaxBodySize: '21mb',
    proxyTimeout: 90000,
  },
  allowedDevOrigins: (process.env.ALLOWED_DEV_ORIGINS ?? '').split(',').map(origin => origin.trim()).filter(Boolean),
  async rewrites() {
    return [
      { source: '/api/v1/:path*', destination: backend + '/api/v1/:path*' },
    ];
  },
};
export default nextConfig;
