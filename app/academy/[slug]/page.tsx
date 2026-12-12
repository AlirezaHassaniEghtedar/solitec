import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArticleCard, toSummary } from '@/components/Articles';
import ReadingProgress from '@/components/ReadingProgress';
import ShareButton from '@/components/ShareButton';
import {
  articles,
  formatDate,
  getArticle,
  relatedArticles,
} from '@/lib/articles';
import { getItem } from '@/lib/store';

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article)
    return { title: 'مقاله پیدا نشد', robots: { index: false, follow: false } };
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: '/academy/' + article.slug },
    openGraph: {
      type: 'article',
      title: article.title,
      description: article.description,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      authors: [article.author],
      tags: article.tags,
      images: [{ url: article.cover, width: 960, height: 640 }],
    },
  };
}

export default async function Article({ params }: { params: Params }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const related = relatedArticles(article);
  const products = article.products
    .map((productSlug) => getItem(productSlug))
    .filter(Boolean);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    inLanguage: 'fa',
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { '@type': 'Organization', name: article.author },
    publisher: { '@type': 'Organization', name: 'سیلوتک' },
    articleSection: article.category,
    keywords: article.tags.join(', '),
    mainEntityOfPage: '/academy/' + article.slug,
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
        name: article.title,
        item: '/academy/' + article.slug,
      },
    ],
  };

  return (
    <article className="shell reader">
      <ReadingProgress />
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
        <span aria-current="page">{article.title}</span>
      </nav>

      <header className="articlehead">
        <span className="section-tag">{article.category}</span>
        <h1>{article.title}</h1>
        <p className="lede">{article.description}</p>
        <p className="articlefoot">
          <span>{article.author}</span>
          <span>انتشار {formatDate(article.publishedAt)}</span>
          <span>به‌روزرسانی {formatDate(article.updatedAt)}</span>
          <span>{article.readingTime} دقیقه مطالعه</span>
        </p>
      </header>

      <figure className="articlecover">
        <Image
          src={article.cover}
          alt=""
          width={960}
          height={640}
          priority
          sizes="(max-width: 900px) 90vw, 1100px"
        />
      </figure>

      <div className="articletools">
        <ShareButton title={article.title} />
      </div>

      <div className="articlebody">
        <aside className="toc" aria-labelledby="toc-title">
          <h2 id="toc-title">فهرست مطالب</h2>
          <ol>
            {article.sections.map((section, index) => (
              <li key={section.heading}>
                <a href={'#s-' + (index + 1)}>{section.heading}</a>
              </li>
            ))}
          </ol>
          <p className="hint">
            {article.wordCount.toLocaleString('fa-IR')} واژه ·{' '}
            {article.readingTime} دقیقه
          </p>
        </aside>

        <div className="articlecontent">
          {article.sections.map((section, index) => (
            <section
              key={section.heading}
              id={'s-' + (index + 1)}
              className="articlesection"
            >
              <h2>{section.heading}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph.slice(0, 32)}>{paragraph}</p>
              ))}
              {section.bullets && (
                <ul>
                  {section.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
              {section.table && (
                <div className="tablebox">
                  <table>
                    <thead>
                      <tr>
                        {section.table.head.map((cell) => (
                          <th key={cell} scope="col">
                            {cell}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row) => (
                        <tr key={row.join('|')}>
                          {row.map((cell, cellIndex) =>
                            cellIndex === 0 ? (
                              <th key={cell} scope="row">
                                {cell}
                              </th>
                            ) : (
                              <td key={cell}>{cell}</td>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {section.callout && (
                <aside className="callout">
                  <strong>{section.callout.title}</strong>
                  <p>{section.callout.text}</p>
                </aside>
              )}
            </section>
          ))}

          {products.length > 0 && (
            <aside className="productnote">
              <h2>محصول‌های مرتبط با این مقاله</h2>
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
        </div>
      </div>

      {related.length > 0 && (
        <section className="block" aria-labelledby="related-articles">
          <div className="sectionhead spread">
            <h2 id="related-articles">مقاله‌های مرتبط</h2>
            <Link className="linktext" href="/academy">
              همهٔ مقاله‌ها
            </Link>
          </div>
          <div className="articlegrid">
            {related.map((item) => (
              <ArticleCard key={item.slug} article={toSummary(item)} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
