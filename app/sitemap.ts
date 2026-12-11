import type { MetadataRoute } from 'next';
import { articles } from '@/lib/articles';
import { items } from '@/lib/store';
import { videos } from '@/lib/videos';
import { siteUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date('2026-12-10');
  const staticPages: MetadataRoute.Sitemap = [
    { url: siteUrl + '/', lastModified: updated, changeFrequency: 'weekly', priority: 1 },
    { url: siteUrl + '/shop', lastModified: updated, changeFrequency: 'weekly', priority: 0.9 },
    { url: siteUrl + '/compare', lastModified: updated, changeFrequency: 'monthly', priority: 0.7 },
    { url: siteUrl + '/advisor', lastModified: updated, changeFrequency: 'monthly', priority: 0.8 },
    { url: siteUrl + '/academy', lastModified: updated, changeFrequency: 'weekly', priority: 0.8 },
    { url: siteUrl + '/about', lastModified: updated, changeFrequency: 'yearly', priority: 0.6 },
    { url: siteUrl + '/business', lastModified: updated, changeFrequency: 'yearly', priority: 0.6 },
  ];

  const products: MetadataRoute.Sitemap = items.map((item) => ({
    url: siteUrl + '/product/' + item.slug,
    changeFrequency: 'monthly',
    priority: 0.7,
    lastModified: updated,
  }));

  const clips: MetadataRoute.Sitemap = videos.map((video) => ({
    url: siteUrl + '/academy/videos/' + video.slug,
    changeFrequency: 'yearly',
    priority: 0.5,
    lastModified: new Date(video.recordedAt),
  }));

  const posts: MetadataRoute.Sitemap = articles.map((article) => ({
    url: siteUrl + '/academy/' + article.slug,
    changeFrequency: 'yearly',
    priority: 0.6,
    lastModified: new Date(article.updatedAt),
  }));

  return [...staticPages, ...products, ...posts, ...clips];
}
