import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import {
  getVideo,
  relatedVideos,
  videoCategories,
  videoLength,
  videos,
} from '../lib/videos.ts';

test('every video has a unique slug, a length and a file on disk', () => {
  assert.equal(new Set(videos.map((video) => video.slug)).size, videos.length);
  for (const video of videos) {
    assert.ok(video.seconds > 0, video.slug);
    assert.ok(video.topics.length >= 2, video.slug);
    assert.ok(video.title.length > 10, video.slug);
    for (const path of [video.src, video.poster]) {
      const file = 'public' + path;
      assert.ok(existsSync(file), file);
      assert.ok(statSync(file).size > 1000, file);
    }
  }
});

test('lengths read as m:ss with Persian digits', () => {
  assert.equal(videoLength(13), '۰:۱۳');
  assert.equal(videoLength(75), '۱:۱۵');
  assert.equal(videoLength(600), '۱۰:۰۰');
});

test('video lookup and categories stay inside the list', () => {
  assert.equal(getVideo('ssd-anatomy')?.title.startsWith('آناتومی'), true);
  assert.equal(getVideo('missing'), undefined);
  assert.deepEqual(videoCategories, ['سخت‌افزار', 'راهنمای انتخاب']);
  const anatomy = getVideo('ssd-anatomy');
  assert.ok(anatomy);
  const related = relatedVideos(anatomy);
  assert.ok(related.length > 0);
  assert.ok(related.every((video) => video.slug !== 'ssd-anatomy'));
});
