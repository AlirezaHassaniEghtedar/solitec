export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'http://127.0.0.1:3141'
).replace(/\/$/, '');

/** The demo stays out of search indexes unless the operator opts in. */
export const allowIndex = process.env.NEXT_PUBLIC_ALLOW_INDEX === '1';

export const site = {
  name: 'سیلوتک',
  latinName: 'Silotec',
  description:
    'تأمین حافظه و تجهیزات ذخیره‌سازی؛ همراه با مقایسه، مشاور انتخاب و آکادمی فارسی حافظه.',
  locale: 'fa_IR',
};

export function absolute(path: string) {
  return siteUrl + (path.startsWith('/') ? path : '/' + path);
}

export const socialLinks = [
  { label: 'اینستاگرام', href: 'https://www.instagram.com/silotec.ir/' },
  { label: 'تلگرام', href: 'https://t.me/silotec' },
];
