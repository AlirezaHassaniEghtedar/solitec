import type { Metadata } from 'next';
import Link from 'next/link';
import '@fontsource-variable/vazirmatn';
import './globals.css';
import './commerce.css';
import './design.css';
import Header, { Brand } from '@/components/Header';
import { allowIndex, site, siteUrl, socialLinks } from '@/lib/seo';
import { categoryList } from '@/lib/store';
import { articles } from '@/lib/articles';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'سیلوتک | کشف دنیای حافظه',
    template: '%s | سیلوتک',
  },
  description:
    'از کالبدشکافی یک SSD تا مقایسه و انتخاب حافظه برای دستگاه شما.',
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  robots: allowIndex
    ? { index: true, follow: true }
    : { index: false, follow: false },
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: site.locale,
    siteName: site.name,
    title: 'سیلوتک | کشف دنیای حافظه',
    description: site.description,
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'سیلوتک | کشف دنیای حافظه',
    description: site.description,
  },
  formatDetection: { telephone: false },
};

const footerArticles = articles.slice(0, 3);

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <body>
        <a className="skip" href="#main">
          رفتن به محتوا
        </a>
        <Header />
        <main id="main">{children}</main>
        <footer className="footer">
          <div className="footerinner">
            <div className="footergrid">
              <div className="footerbrand">
                <Brand />
                <p>
                  آموزش، مقایسه و راهنمای انتخاب حافظه. این نسخه نمایشی است و
                  قیمت‌ها، موجودی و ثبت درخواست در آن واقعی نیستند.
                </p>
              </div>

              <nav aria-labelledby="footer-shop">
                <h2 id="footer-shop">فروشگاه</h2>
                <ul>
                  {categoryList.map((entry) => (
                    <li key={entry.key}>
                      <Link href={'/shop?cat=' + entry.key}>{entry.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <nav aria-labelledby="footer-learn">
                <h2 id="footer-learn">آکادمی</h2>
                <ul>
                  {footerArticles.map((article) => (
                    <li key={article.slug}>
                      <Link href={'/academy/' + article.slug}>{article.title}</Link>
                    </li>
                  ))}
                  <li>
                    <Link href="/academy">همهٔ مقاله‌ها</Link>
                  </li>
                </ul>
              </nav>

              <nav aria-labelledby="footer-brand">
                <h2 id="footer-brand">سیلوتک</h2>
                <ul>
                  <li>
                    <Link href="/account">حساب کاربری</Link>
                  </li>
                  <li>
                    <Link href="/about">درباره ما</Link>
                  </li>
                  <li>
                    <Link href="/advisor">مشاور انتخاب</Link>
                  </li>
                  <li>
                    <Link href="/compare">مقایسهٔ حافظه</Link>
                  </li>
                  <li>
                    <Link href="/business">خرید سازمانی</Link>
                  </li>
                  {socialLinks.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} rel="noreferrer noopener" target="_blank">
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div className="footernote">
              <span>سیلوتک · نسخهٔ نمایشی ۲۰۲۶</span>
              <span>
                داده‌های کاتالوگ نمایشی‌اند. برای خرید واقعی، مشخصات سازنده را
                بررسی کنید.
              </span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
