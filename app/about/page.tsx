import Link from 'next/link';
import { PageTitle } from '@/components/PageTitle';
import { categoryList } from '@/lib/store';

export const metadata = {
  title: 'درباره سیلوتک',
  description:
    'سیلوتک؛ تأمین حافظه و تجهیزات ذخیره‌سازی اطلاعات با تمرکز بر مشخصات، سازگاری و آموزش.',
  alternates: { canonical: '/about' },
};

const values = [
  ['مهندسی و دقت', 'هر کالا در کاتالوگ مشخصات مقایسه‌پذیر دارد و منبع داده مشخص است.'],
  ['شفافیت', 'دادهٔ ناقص با «اعلام نشده» نمایش داده می‌شود، نه با عدد ساختگی.'],
  ['آموزش', 'آکادمی مستقل از فروشگاه نوشته می‌شود و محصول را با کاربرد توضیح می‌دهد.'],
  ['دسترسی', 'صفحه‌ها با کیبورد کار می‌کنند و برای کاهش حرکت، نمای جایگزین دارند.'],
];

export default function About() {
  return (
    <section className="shell">
      <PageTitle
        title="درباره سیلوتک"
        description="سیلوتک برای تأمین و فروش حافظه‌های دیجیتال و تجهیزات مرتبط با ذخیره‌سازی اطلاعات ساخته می‌شود."
      />

      <div className="aboutgrid">
        <div>
          <h2>حوزهٔ تخصص</h2>
          <p>
            تمرکز سیلوتک روی حافظه است: SSDهای SATA و NVMe، حافظه‌های اکسترنال،
            فلش، کارت حافظه، هارددیسک و تجهیزات جانبی مانند محفظه و مبدل.
          </p>
          <ul className="taglist">
            {categoryList.map((entry) => (
              <li key={entry.key}>
                <Link href={'/shop?cat=' + entry.key}>{entry.label}</Link>
              </li>
            ))}
          </ul>

          <h2>چرا انتخاب حافظه اهمیت دارد؟</h2>
          <p>
            دو حافظه با ظرفیت یکسان می‌توانند رابط، نوع تراشه و رفتار حرارتی
            متفاوتی داشته باشند. انتخاب نادرست می‌تواند به نصب نشدن قطعه، سرعت
            کمتر از انتظار یا از دست رفتن فایل منجر شود.
          </p>
          <p>
            به همین دلیل کنار هر محصول، مشخصات، سازگاری، مقایسه و مقالهٔ آموزشی
            قرار می‌گیرد.
          </p>

          <h2>رویکرد آموزشی</h2>
          <p>
            مقاله‌های آکادمی مستقل از متن فروش نوشته می‌شوند. هدف این است که کاربر
            معیار انتخاب را بفهمد و بتواند همان معیار را روی کالای دیگر هم به کار
            ببرد.
          </p>

          <h2>خدمات فروش و سازمانی</h2>
          <p>
            در این نسخهٔ نمایشی، سبد خرید و پیش‌فاکتور روی مرورگر دستگاه کار
            می‌کنند. درخواست سازمانی فرم دارد و شناسهٔ پیگیری صادر می‌کند، اما به
            سرور متصل نیست.
          </p>
          <div className="actions">
            <Link className="primary" href="/business">
              خرید سازمانی
            </Link>
            <Link className="secondary" href="/advisor">
              مشاور انتخاب
            </Link>
          </div>
        </div>

        <aside className="surface aboutside">
          <h2>ارزش‌های کاری</h2>
          <dl className="valuelist">
            {values.map(([title, text]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
          <p className="hint">
            این صفحه نسخهٔ نمایشی است. ادعای نمایندگی رسمی، تولید یا سابقهٔ
            تاریخی در آن مطرح نشده و اطلاعات رسمی برند باید از کارفرما تأیید شود.
          </p>
          <h2>راه‌های تماس</h2>
          <ul className="contactlist">
            <li>
              <a href="https://www.instagram.com/silotec.ir/">اینستاگرام</a>
            </li>
            <li>
              <a href="https://t.me/silotec">تلگرام</a>
            </li>
          </ul>
          <p className="hint">
            شمارهٔ تماس و نشانی در این نسخه ثبت نشده است. برای انتشار، مقدار
            تأییدشده را در تنظیمات سایت قرار دهید.
          </p>
        </aside>
      </div>
    </section>
  );
}
