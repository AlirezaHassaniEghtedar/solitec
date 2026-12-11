/**
 * Video academy data. Every clip here is a real recording of this demo,
 * produced by `node scripts/videos.mjs`; nothing is borrowed or invented.
 */
export type Video = {
  slug: string;
  title: string;
  description: string;
  category: string;
  /** Length of the encoded file in seconds. */
  seconds: number;
  recordedAt: string;
  poster: string;
  src: string;
  topics: string[];
  /** Product slugs that the clip shows. */
  products: string[];
};

export const videos: Video[] = [
  {
    slug: 'ssd-anatomy',
    title: 'آناتومی SSD: از هیت‌سینک تا کانکتور',
    description:
      'همان مدل سه‌بعدی صفحهٔ خانه را در یک ویدیوی کوتاه ببینید: پیچ‌ها و هیت‌سینک جدا می‌شوند، پد حرارتی برداشته می‌شود و در پایان مدل با حرکت ماوس می‌چرخد. طول واقعی M.2 2280 در این مدل ۸۰ در ۲۲ میلی‌متر است.',
    category: 'سخت‌افزار',
    seconds: 32,
    recordedAt: '2026-12-11',
    poster: '/video/ssd-anatomy.jpg',
    src: '/video/ssd-anatomy.mp4',
    topics: [
      'ترتیب لایه‌ها: هیت‌سینک، پد حرارتی، کنترلر، NAND و PCB',
      'کنترلر چه کاری انجام می‌دهد و چرا گرم می‌شود',
      'فین‌های هیت‌سینک و محل پیچ‌ها در فرم فاکتور M.2 2280',
    ],
    products: ['ridge-n4', 'line-s2'],
  },
  {
    slug: 'advisor-tour',
    title: 'یک دور کامل با مشاور انتخاب حافظه',
    description:
      'مسیر هفت‌مرحله‌ای مشاور را در عمل ببینید: دستگاه، رابط، کاربرد، ظرفیت، بودجه و اولویت. در پایان، پیشنهادها با دلیل و محدودیت از همین کاتالوگ نمایشی ساخته می‌شوند.',
    category: 'راهنمای انتخاب',
    seconds: 13,
    recordedAt: '2026-12-11',
    poster: '/video/advisor-tour.jpg',
    src: '/video/advisor-tour.mp4',
    topics: [
      'ترتیب پرسش‌ها و دلیل هر پرسش',
      'نقش رابط و سوکت در فهرست پیشنهاد',
      'خواندن دلیل پیشنهاد و محدودیت کنار هر گزینه',
    ],
    products: ['ridge-n4'],
  },
];

export const videoCategories = Array.from(new Set(videos.map((video) => video.category)));

const faDigits = (value: string) =>
  value.replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);

/** Reads as m:ss in Persian digits. */
export function videoLength(seconds: number) {
  return faDigits(Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'));
}

export function getVideo(slug: string) {
  return videos.find((video) => video.slug === slug);
}

export function relatedVideos(video: Video, limit = 2) {
  const sameCategory = videos.filter(
    (entry) => entry.slug !== video.slug && entry.category === video.category,
  );
  const rest = videos.filter(
    (entry) => entry.slug !== video.slug && entry.category !== video.category,
  );
  return [...sameCategory, ...rest].slice(0, limit);
}
