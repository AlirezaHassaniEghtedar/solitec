import Link from 'next/link';
import { PageTitle } from '@/components/PageTitle';
import { ArticleCard, toSummary } from '@/components/Articles';
import ArticleBrowser from '@/components/ArticleBrowser';
import { VideoCard } from '@/components/Videos';
import { videos } from '@/lib/videos';
import {
  articleCategories,
  articles,
  featuredArticle,
  formatDate,
} from '@/lib/articles';

export const metadata = {
  title: 'آکادمی سیلوتک',
  description:
    'مقاله‌های فارسی برای شناخت، انتخاب و نگهداری حافظه: SSD، کارت حافظه، فلش و پشتیبان‌گیری.',
  alternates: { canonical: '/academy' },
};

export default function Academy() {
  const featured = toSummary(featuredArticle);

  return (
    <section className="shell">
      <PageTitle
        title="آکادمی سیلوتک"
        description="از شکل کانکتور تا سلامت تراشه، پیش از انتخاب دربارهٔ حافظه بخوان."
      />

      <div className="featuredarticle">
        <div className="featuredcopy">
          <span className="section-tag">مقالهٔ منتخب</span>
          <h2>
            <Link href={'/academy/' + featured.slug}>{featured.title}</Link>
          </h2>
          <p>{featured.description}</p>
          <p className="articlefoot">
            <span>{featured.author}</span>
            <span>{formatDate(featured.publishedAt)}</span>
            <span>{featured.readingTime} دقیقه مطالعه</span>
          </p>
          <Link className="primary" href={'/academy/' + featured.slug}>
            خواندن مقاله
          </Link>
        </div>
        <div className="featuredart" aria-hidden="true">
          <span>{String(articles.length).padStart(2, '0')}</span>
          <p>مقاله‌های فارسی دربارهٔ حافظه</p>
        </div>
      </div>

      <ArticleBrowser
        items={articles.map(toSummary)}
        categories={articleCategories}
      />

      <div className="block" id="videos">
        <div className="sectionhead spread">
          <div>
            <div className="section-tag">ویدیو</div>
            <h2>آکادمی ویدیویی</h2>
            <p>
              ضبط‌های کوتاه از همین نسخهٔ نمایشی: آناتومی SSD و یک دور کامل با
              مشاور.
            </p>
          </div>
          <Link className="linktext" href="/academy/videos">
            همهٔ {videos.length} ویدیو
          </Link>
        </div>
        <div className="videogrid">
          {videos.map((video) => (
            <VideoCard key={video.slug} video={video} />
          ))}
        </div>
      </div>

      <div className="block">
        <h2>موضوع‌های پیشنهادی</h2>
        <div className="cataloggrid">
          {articles.slice(0, 3).map((article) => (
            <ArticleCard key={article.slug} article={toSummary(article)} />
          ))}
        </div>
      </div>
    </section>
  );
}
