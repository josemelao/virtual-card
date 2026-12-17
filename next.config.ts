import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  devIndicators: false,
  serverExternalPackages: ['@sparticuz/chromium', 'playwright-core', 'sharp'],
  outputFileTracingIncludes: {
    '/api/cards/**': ['./node_modules/@sparticuz/chromium/bin/**'],
  },
};

export default nextConfig;
