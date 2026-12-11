import Link from 'next/link';
import {
  categoryList,
  featured,
  items,
  sampleCompare,
} from '@/lib/store';
import { ProductCard } from './ProductCard';
import { ArticleList } from './Articles';
import { VideoCard } from './Videos';
import { videos } from '@/lib/videos';
import { Icon } from './Icons';

const featuredProducts = items.slice(0, 4);

export default function Landing() {
  return (
    <>
      <section className="shell homesection" id="selection" tabIndex={-1}>
        <div className="sectionhead">
          <div className="section-tag">۰۱ / مقایسهٔ عملی</div>
          <h2>دو حافظهٔ یک‌ترابایتی، برای دو کار متفاوت</h2>
          <p>
            ریج N4 به سوکت <bdi>PCIe</bdi> نیاز دارد و برای فضای کار تدوین
            پیشنهاد شده است. لاین S2 از <bdi>SATA</bdi> استفاده می‌کند و برای
            ارتقای سیستم روزمره طراحی شده است. این دو مثال از کاتالوگ نمایشی‌اند.
          </p>
        </div>
        <div className="homepair">
          {featured.map(({ item, offer }) => (
            <ProductCard key={item.slug} item={item} offer={offer} />
          ))}
        </div>
        <div className="actions">
          <Link className="primary" href={sampleCompare}>
            <Icon name="compare" />
            مقایسهٔ کامل دو حافظه
          </Link>
        </div>
      </section>

      <section className="shell homesection" id="categories">
        <div className="sectionhead">
          <div className="section-tag">۰۲ / دسته‌بندی</div>
          <h2>از کدام نوع حافظه شروع می‌کنی؟</h2>
          <p>
            هر دسته مسیر بررسی خودش را دارد. پیش از انتخاب، رابط و کاربرد را
            مشخص کن.
          </p>
        </div>
        <ol className="catindex">
          {categoryList.map((entry, index) => (
            <li key={entry.key}>
              <Link href={'/shop?cat=' + entry.key}>
                <span className="catnum">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <strong>{entry.label}</strong>
                <span className="catcount">{entry.count} مدل</span>
                <Icon name="arrow" size={18} />
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="shell homesection">
        <div className="advisorband">
          <div>
            <div className="section-tag">۰۳ / مشاور انتخاب</div>
            <h2>برای دستگاه من کدام مناسب است؟</h2>
            <p>
              با نوع دستگاه، رابط، کاربرد، ظرفیت و بودجه شروع کن. پاسخ‌ها از همین
              کاتالوگ ساخته می‌شوند و محدودیت‌ها را هم می‌گویند.
            </p>
          </div>
          <Link className="secondary" href="/advisor">
            <Icon name="sliders" />
            شروع مشاور
          </Link>
        </div>
      </section>

      <section className="shell homesection" id="products">
        <div className="sectionhead spread">
          <div>
            <div className="section-tag">۰۴ / کاتالوگ</div>
            <h2>حافظه‌های نمونه</h2>
          </div>
          <Link className="linktext" href="/shop">
            همهٔ {items.length} مدل
          </Link>
        </div>
        <div className="cataloggrid">
          {featuredProducts.map((item) => (
            <ProductCard key={item.slug} item={item} offer={item.offers[0]} />
          ))}
        </div>
      </section>

      <section className="shell homesection" id="academy">
        <div className="sectionhead spread">
          <div>
            <div className="section-tag">۰۵ / آکادمی</div>
            <h2>آکادمی سیلوتک</h2>
            <p>مقاله‌های فارسی برای شناخت فناوری، انتخاب و نگهداری حافظه.</p>
          </div>
          <Link className="linktext" href="/academy">
            همهٔ مقاله‌ها
          </Link>
        </div>
        <ArticleList limit={3} />
      </section>

      <section className="shell homesection" id="videos">
        <div className="sectionhead spread">
          <div>
            <div className="section-tag">۰۶ / ویدیو</div>
            <h2>حافظه را در حرکت ببین</h2>
            <p>دو ضبط کوتاه از همین سایت: آناتومی SSD و یک دور کامل با مشاور.</p>
          </div>
          <Link className="linktext" href="/academy/videos">
            آکادمی ویدیویی
          </Link>
        </div>
        <div className="videogrid">
          {videos.map((video) => (
            <VideoCard key={video.slug} video={video} />
          ))}
        </div>
      </section>

      <section className="shell homesection" id="business">
        <div className="businessband">
          <div>
            <div className="section-tag">۰۷ / سازمانی</div>
            <h2>برای یک تیم حافظه تهیه می‌کنید؟</h2>
            <p>
              مدل، ظرفیت و تعداد موردنیاز را برای درخواست سازمانی ثبت کنید. رسید
              درخواست در همین مرورگر صادر می‌شود.
            </p>
          </div>
          <div className="actions">
            <Link className="primary" href="/business">
              فرم خرید سازمانی
            </Link>
            <Link className="secondary" href="/about">
              درباره سیلوتک
            </Link>
          </div>
        </div>
      </section>

      <section className="shell homesection" id="brand">
        <div className="brandband">
          <div className="brandband-copy">
            <div className="section-tag">۰۸ / سیلوتک</div>
            <h2>انتخاب درست، پیش از خرید</h2>
            <p>
              سیلوتک یک فروشگاه عمومی نیست. تمرکز ما روی حافظه، تجهیزات
              ذخیره‌سازی و اطلاعاتی است که به انتخاب درست کمک می‌کند: مشخصات،
              سازگاری، مقایسه و آموزش.
            </p>
            <Link className="linktext" href="/about">
              رویکرد و حوزهٔ تخصص
            </Link>
          </div>
          <dl className="brandvalues">
            <div>
              <dt>مهندسی</dt>
              <dd>مشخصات فنی در لایهٔ داده و قابل مقایسه</dd>
            </div>
            <div>
              <dt>شفافیت</dt>
              <dd>دادهٔ ناموجود «اعلام نشده» نمایش داده می‌شود</dd>
            </div>
            <div>
              <dt>آموزش</dt>
              <dd>آکادمی مستقل از صفحهٔ فروش</dd>
            </div>
            <div>
              <dt>دسترسی</dt>
              <dd>ناوبری با کیبورد و fallback برای هیروی سه‌بعدی</dd>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
