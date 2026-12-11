'use client';

import { useState } from 'react';
import { VideoCard } from './Videos';
import { numeral } from '@/lib/format';
import type { Video } from '@/lib/videos';

export default function VideoBrowser({
  items,
  categories,
}: {
  items: Video[];
  categories: string[];
}) {
  const [category, setCategory] = useState('');
  const matches = category
    ? items.filter((video) => video.category === category)
    : items;

  return (
    <div className="articlebrowser">
      <div className="surface filterbar videofilter">
        <div className="catchips" role="group" aria-label="دستهٔ ویدیو">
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
        {numeral(matches.length)} ویدیو
      </p>

      <div className="videogrid">
        {matches.map((video) => (
          <VideoCard key={video.slug} video={video} />
        ))}
      </div>
    </div>
  );
}
