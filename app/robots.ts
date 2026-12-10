import type { MetadataRoute } from 'next';
import { allowIndex, siteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  if (!allowIndex) {
    return {
      rules: { userAgent: '*', disallow: '/' },
    };
  }

  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: siteUrl + '/sitemap.xml',
    host: siteUrl,
  };
}
