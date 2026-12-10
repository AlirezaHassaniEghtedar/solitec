'use client';

import { useState } from 'react';
import { ArticleCard, type ArticleSummary } from './Articles';
import { normalize } from '@/lib/format';

export default function ArticleBrowser({
  items,
  categories,
}: {
  items: ArticleSummary[];
  categories: string[];
}) {
  const [term, setTerm] = useState('');
  const [category, setCategory] = useState('');

  const needle = normalize(term);
  const matches = items.filter((article) => {
    if (category && article.category !== category) return false;
    if (!needle) return true;
    return normalize(
      [article.title, article.description, article.category, ...article.tags].join(' '),
    ).includes(needle);
  });

  return (
    <div className="articlebrowser">
      <div className="surface filterbar">
        <label className="field">
          جست‌وجو در مقالات
          <input
            type="search"
            value={term}
            maxLength={100}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="موضوع، برچسب یا عبارت"
          />
        </label>
        <div className="catchips" role="group" aria-label="دستهٔ مقاله">
          <button
            type="button"
            aria-pressed={category === ''}
            onClick={() => setCategory('')}
          >
            همه
          </button>
          {categories.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={category === value}
              onClick={() => setCategory(value)}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <p className="resultcount" role="status">
        {matches.length} مقاله
      </p>

      {matches.length ? (
        <div className="articlegrid">
          {matches.map((article) => (
            <ArticleCard key={article.slug} article={article} />
          ))}
        </div>
      ) : (
        <div className="empty surface">
          <h2>مقاله‌ای با این عبارت پیدا نشد</h2>
          <p>عبارت کوتاه‌تری بزن یا دسته را عوض کن.</p>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              setTerm('');
              setCategory('');
            }}
          >
            پاک کردن جست‌وجو
          </button>
        </div>
      )}
    </div>
  );
}
