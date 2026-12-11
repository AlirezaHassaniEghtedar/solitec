import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { VideoCard } from '@/components/Videos';
import { getVideo, relatedVideos, videoLength, videos } from '@/lib/videos';
import { getItem } from '@/lib/store';

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return videos.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const video = getVideo(slug);
  if (!video)
    return { title: 'ویدیو پیدا نشد', robots: { index: false, follow: false } };
  return {
    title: video.title,
    description: video.description,
    alternates: { canonical: '/academy/videos/' + video.slug },
    openGraph: {
      type: 'video.other',
      title: video.title,
      description: video.description,
      images: [video.poster],
    },
  };
}

export default async function VideoPage({ params }: { params: Params }) {
  const { slug } = await params;
  const video = getVideo(slug);
  if (!video) notFound();

  const related = relatedVideos(video);
  const products = video.products
    .map((productSlug) => getItem(productSlug))
    .filter(Boolean);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description,
    thumbnailUrl: video.poster,
    uploadDate: video.recordedAt,
    duration: 'PT' + video.seconds + 'S',
    contentUrl: video.src,
    inLanguage: 'fa',
  };

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'خانه', item: '/' },
      { '@type': 'ListItem', position: 2, name: 'آکادمی', item: '/academy' },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'آکادمی ویدیویی',
        item: '/academy/videos',
      },
      {
        '@type': 'ListItem',
        position: 4,
        name: video.title,
        item: '/academy/videos/' + video.slug,
      },
    ],
  };

  return (
    <article className="shell reader videopage">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />

      <nav className="crumbs" aria-label="مسیر صفحه">
        <Link href="/academy">آکادمی سیلوتک</Link>
        <span aria-hidden="true">/</span>
        <Link href="/academy/videos">آکادمی ویدیویی</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{video.title}</span>
      </nav>

      <header className="articlehead">
        <span className="section-tag">{video.category}</span>
        <h1>{video.title}</h1>
        <p className="lede">{video.description}</p>
        <p className="articlefoot">
          <span>ضبط {new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long' }).format(new Date(video.recordedAt))}</span>
          <span>{videoLength(video.seconds)} دقیقه</span>
          <span>نمایش دمو</span>
        </p>
      </header>

      <figure className="videofigure">
        <video
          className="videoplayer"
          controls
          preload="metadata"
          playsInline
          poster={video.poster}
          width={1280}
          height={720}
        >
          <source src={video.src} type="video/mp4" />
          مرورگر شما پخش ویدیو را پشتیبانی نمی‌کند.{' '}
          <a href={video.src}>دریافت فایل ویدیو</a>
        </video>
        <figcaption className="hint">
          این ویدیو از خود همین سایت ضبط شده است. سرعت‌ها و مشخصات داخل ویدیو،
          دادهٔ نمایشی همین کاتالوگ‌اند.
        </figcaption>
      </figure>

      <div className="articlebody">
        <aside className="toc" aria-labelledby="video-topics">
          <h2 id="video-topics">در این ویدیو</h2>
          <ol>
            {video.topics.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ol>
        </aside>

        <div className="articlecontent">
          <section className="articlesection">
            <h2>آنچه در ویدیو می‌بینید</h2>
            <ul>
              {video.topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
            {products.length > 0 && (
              <aside className="productnote">
                <h2>محصول‌های مرتبط با این ویدیو</h2>
                <ul>
                  {products.map((product) =>
                    product ? (
                      <li key={product.slug}>
                        <Link href={'/product/' + product.slug}>{product.name}</Link>
                        <span>{product.summary}</span>
                      </li>
                    ) : null,
                  )}
                </ul>
              </aside>
            )}
          </section>
        </div>
      </div>

      {related.length > 0 && (
        <section className="block" aria-labelledby="related-videos">
          <div className="sectionhead spread">
            <h2 id="related-videos">ویدیوهای دیگر</h2>
            <Link className="linktext" href="/academy/videos">
              همهٔ ویدیوها
            </Link>
          </div>
          <div className="videogrid">
            {related.map((entry) => (
              <VideoCard key={entry.slug} video={entry} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
