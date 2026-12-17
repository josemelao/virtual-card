import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/config/brand';

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/cartoes', '/cartoes/', '/conta', '/api/', '/render/', '/render-sample/', '/auth/'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
