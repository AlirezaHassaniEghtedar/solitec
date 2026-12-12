import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {
  articleCategories,
  articles,
  featuredArticle,
  formatDate,
  getArticle,
  relatedArticles,
  searchArticles,
} from '../lib/articles.ts';
import { getItem } from '../lib/store.ts';

test('studio has ten or more complete articles with unique slugs', () => {
  assert.ok(articles.length >= 10);
  assert.equal(new Set(articles.map((article) => article.slug)).size, articles.length);

  for (const article of articles) {
    assert.ok(article.title.length > 10, article.slug);
    assert.ok(article.description.length > 20, article.slug);
    assert.ok(article.category.length > 2, article.slug);
    assert.ok(article.tags.length >= 2, article.slug);
    assert.ok(article.author.length > 2, article.slug);
    assert.match(article.publishedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.match(article.updatedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(article.sections.length >= 3, article.slug);
    assert.ok(article.wordCount > 300, article.slug);
    assert.equal(article.readingTime, Math.max(1, Math.round(article.wordCount / 180)), article.slug);
    assert.match(article.cover, /^\/academy\/[a-z]+\.jpg$/);
    assert.ok(existsSync('public' + article.cover), article.cover);
    for (const section of article.sections) {
      assert.ok(section.heading.length > 3, article.slug);
      assert.ok(section.body.length > 0, article.slug);
    }
  }
});

test('related articles and product links always resolve', () => {
  for (const article of articles) {
    assert.ok(article.related.length > 0, article.slug);
    assert.ok(!article.related.includes(article.slug), article.slug);
    assert.equal(relatedArticles(article).length, article.related.length, article.slug);
    for (const slug of article.related) assert.ok(getArticle(slug), article.slug + ' -> ' + slug);
    assert.ok(article.products.length > 0, article.slug);
    for (const slug of article.products) assert.ok(getItem(slug), article.slug + ' -> ' + slug);
  }

  const article = getArticle('same-capacity');
  assert.ok(article);
  assert.deepEqual(
    relatedArticles(article).map((item) => item.slug),
    article.related,
  );
});

test('featured article and categories come from the same collection', () => {
  assert.ok(articles.includes(featuredArticle));
  assert.ok(featuredArticle.featured);
  assert.ok(articleCategories.length >= 3);
  assert.equal(new Set(articleCategories).size, articleCategories.length);
  for (const category of articleCategories) {
    assert.ok(articles.some((article) => article.category === category), category);
  }
});

test('article search normalizes Arabic letters and Persian digits', () => {
  const arabic = searchArticles('پشتيبان‌گيري');
  assert.ok(arabic.some((article) => article.slug === 'backup-321'));

  const digits = searchArticles('3-2-1');
  assert.ok(digits.some((article) => article.slug === 'backup-321'));

  assert.equal(searchArticles('').length, articles.length);
  assert.equal(searchArticles('missing-topic').length, 0);
});

test('category filtering narrows the list without breaking search', () => {
  const category = 'شناخت رابط‌ها';
  const filtered = searchArticles('', category);
  assert.ok(filtered.length > 0);
  assert.ok(filtered.every((article) => article.category === category));

  const combined = searchArticles('SATA', category);
  assert.ok(combined.length > 0);
  assert.ok(combined.every((article) => article.category === category));
  assert.ok(combined.every((article) => article.tags.includes('SATA')));

  assert.equal(searchArticles('SATA', 'راهنمای انتخاب').some((a) => a.slug === 'sata-vs-nvme'), false);
});

test('dates are formatted in Persian', () => {
  const text = formatDate('2026-11-04');
  assert.ok(text.length > 3);
  assert.match(text, /[۰-۹]/);
});
