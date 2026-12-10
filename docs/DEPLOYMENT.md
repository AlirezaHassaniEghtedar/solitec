# استقرار

## پیش‌نیاز

- Node.js 24 (آزمایش‌شده با 24.19.0)
- npm 11
- حدود ۵۰۰ مگابایت فضای دیسک برای `node_modules` و بیلد

## نصب و بیلد

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
npm start -- --hostname 127.0.0.1 --port 3141
```

`npm run build` با `--webpack` اجرا می‌شود و ۴۰ مسیر را می‌سازد. صفحه‌های `/shop`، `/compare`، `/product/[slug]`، `/invoice/[id]` و `/rss.xml` در زمان درخواست رندر می‌شوند.

## متغیرهای محیط

| نام | الزامی | نمونه |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | برای تولید | `https://silotec.example` |
| `NEXT_PUBLIC_ALLOW_INDEX` | خیر | `1` برای ایندکس |

متغیرها را در `.env.local` یا محیط سرویس بگذارید. هیچ کلید محرمانه‌ای در مخزن نیست و در این نسخه کلیدی لازم نیست.

## پروکسی معکوس

Nginx یا Caddy باید HTTPS را تمام کند و درخواست را به پورت داخلی بفرستد:

```nginx
server {
  listen 443 ssl http2;
  server_name silotec.example;

  location / {
    proxy_pass http://127.0.0.1:3141;
    proxy_set_header Host $host;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
  }
}
```

سرور را روی `127.0.0.1` نگه دارید، نه `0.0.0.0`.

## کش

- فایل‌های `/_next/static/*` هش دارند و می‌توانند `immutable` کش شوند.
- `/sitemap.xml` و `/rss.xml` در حالت فعلی هر بار ساخته می‌شوند؛ می‌توان با `Cache-Control` کوتاه کش کرد.
- صفحه‌های فروشگاه و مقایسه وابسته به query هستند و نباید cache مشترک بگیرند.

## Docker (اختیاری)

فایل Docker در مخزن نیست. اگر لازم شد، یک مرحلهٔ `npm ci && npm run build` و یک مرحلهٔ 실행 با `next start` کافی است. تصویر پایه را `node:24-slim` بگذارید و `NEXT_PUBLIC_SITE_URL` را در زمان build تنظیم کنید.

## پشتیبان و بازگشت

- تصویر یا بیلد قبلی را نگه دارید تا بازگشت سریع باشد.
- دادهٔ کاربران در این نسخه سمت مرورگر است و روی سرور پشتیبان ندارد.
- در فاز سرور: پشتیبان روزانهٔ پایگاه داده، آزمون بازگردانی ماهانه و نگهداری کلید رمزگذاری.

## چک‌لیست انتشار

1. `NEXT_PUBLIC_SITE_URL` درست است.
2. `NEXT_PUBLIC_ALLOW_INDEX` فقط در صورت تأیید محتوا `1` است.
3. `npm run build` بدون خطا تمام شده است.
4. صفحهٔ خانه، فروشگاه و یک مقاله باز می‌شوند.
5. `robots.txt` و `sitemap.xml` پاسخ ۲۰۰ می‌دهند.
6. پیام «نسخهٔ نمایشی» و دادهٔ ساختگی هنوز در سایت هست یا آگاهانه برداشته شده است.
