import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/espace', '/api', '/auth'] },
    sitemap: 'https://www.acesoirr.com/sitemap.xml',
  };
}
