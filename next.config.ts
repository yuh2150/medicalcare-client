import type { NextConfig } from 'next';
const backend = (process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000').replace(/\/$/, '');
const assistant = (process.env.ASSISTANT_INTERNAL_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const nextConfig: NextConfig = {
  output: 'standalone',
  allowedDevOrigins: (process.env.ALLOWED_DEV_ORIGINS ?? '').split(',').map(origin => origin.trim()).filter(Boolean),
  async rewrites() {
    return [
      { source: '/api/v1/:path*', destination: backend + '/api/v1/:path*' },
      ...['chat', 'upload', 'transcribe', 'generate-speech', 'validate'].map(route => ({ source: '/' + route, destination: assistant + '/' + route })),
      { source: '/uploads/:path*', destination: assistant + '/uploads/:path*' },
    ];
  },
};
export default nextConfig;
