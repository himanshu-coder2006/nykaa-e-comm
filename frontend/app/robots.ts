import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/cart', '/checkout', '/account', '/order-success', '/wishlist'],
    },
    sitemap: 'https://reflect.example/sitemap.xml',
  };
}