import { articles } from '@/lib/articles';
import { absolute, site, siteUrl } from '@/lib/seo';

function escape(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function GET() {
  const entries = articles
    .map(
      (article) => `    <item>
      <title>${escape(article.title)}</title>
      <link>${absolute('/academy/' + article.slug)}</link>
      <guid isPermaLink="true">${absolute('/academy/' + article.slug)}</guid>
      <description>${escape(article.description)}</description>
      <category>${escape(article.category)}</category>
      <pubDate>${new Date(article.publishedAt).toUTCString()}</pubDate>
    </item>`,
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(site.name)} | آکادمی</title>
    <link>${absolute('/academy')}</link>
    <description>${escape(site.description)}</description>
    <language>fa-IR</language>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml" />
${entries}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
