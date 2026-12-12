import Image from 'next/image';
import Link from 'next/link';
import { articles, formatDate, type Article } from '@/lib/articles';

export type ArticleSummary = Pick<
  Article,
  | 'slug'
  | 'title'
  | 'description'
  | 'category'
  | 'tags'
  | 'readingTime'
  | 'publishedAt'
  | 'author'
  | 'cover'
>;

export function toSummary(article: Article): ArticleSummary {
  return {
    slug: article.slug,
    title: article.title,
    description: article.description,
    category: article.category,
    tags: article.tags,
    readingTime: article.readingTime,
    publishedAt: article.publishedAt,
    author: article.author,
    cover: article.cover,
  };
}

export function ArticleCard({
  article,
  featured = false,
}: {
  article: ArticleSummary;
  featured?: boolean;
}) {
  return (
    <article className={featured ? 'articlecard featured' : 'articlecard'}>
      <Link href={'/academy/' + article.slug}>
        <span className="articleart">
          <Image
            src={article.cover}
            alt=""
            width={960}
            height={640}
            unoptimized
            loading="lazy"
          />
        </span>
        <span className="section-tag">{article.category}</span>
        <h3>{article.title}</h3>
        <p>{article.description}</p>
        <span className="articlefoot">
          <span>{formatDate(article.publishedAt)}</span>
          <span>{article.readingTime} دقیقه مطالعه</span>
        </span>
      </Link>
    </article>
  );
}

export function ArticleList({ limit = 3 }: { limit?: number }) {
  return (
    <div className="articlegrid">
      {articles.slice(0, limit).map((article) => (
        <ArticleCard key={article.slug} article={toSummary(article)} />
      ))}
    </div>
  );
}
