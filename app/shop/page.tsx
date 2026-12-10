import Link from 'next/link';
import {
  capacities,
  categoryList,
  interfaces,
  items,
} from '@/lib/store';
import { filterCatalog } from '@/lib/catalog/query';
import { numeral, param, type Query } from '@/lib/format';
import { ProductCard } from '@/components/ProductCard';
import { PageTitle } from '@/components/PageTitle';

export const metadata = {
  title: 'فروشگاه حافظه',
  description:
    'جست‌وجو و فیلتر حافظه‌های نمونه بر اساس دسته، ظرفیت، رابط و موجودی.',
};

const sortOptions = [
  ['', 'پیشنهاد کاتالوگ'],
  ['low', 'ارزان‌ترین'],
  ['high', 'گران‌ترین'],
  ['name', 'نام محصول'],
  ['capacity', 'بیشترین ظرفیت'],
];

function hrefFor(current: Query, remove: string) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(current)) {
    if (key === remove || typeof value !== 'string' || !value) continue;
    search.set(key, value);
  }
  const text = search.toString();
  return '/shop' + (text ? '?' + text : '');
}

export default async function Shop({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const query = await searchParams;
  const q = param(query, 'q');
  const cat = param(query, 'cat');
  const gb = param(query, 'gb');
  const iface = param(query, 'iface');
  const stock = param(query, 'stock');
  const sort = param(query, 'sort');

  const entries = items.flatMap((item) =>
    item.offers.map((offer) => ({ item, offer })),
  );
  const filtered = filterCatalog(entries, {
    q,
    category: cat,
    capacity: gb,
    iface,
    stock,
    sort,
  });

  const seen = new Set<string>();
  const cards = filtered.filter((entry) => {
    if (seen.has(entry.item.slug)) return false;
    seen.add(entry.item.slug);
    return true;
  });

  const chips: [string, string][] = [];
  if (q) chips.push(['q', 'جست‌وجو: ' + q]);
  if (cat) {
    const label = categoryList.find((entry) => entry.key === cat)?.label;
    if (label) chips.push(['cat', label]);
  }
  if (iface) chips.push(['iface', 'رابط: ' + iface]);
  if (gb) chips.push(['gb', 'ظرفیت: ' + numeral(Number(gb)) + ' گیگابایت']);
  if (stock === 'yes') chips.push(['stock', 'فقط موجود']);

  return (
    <section className="shell">
      <PageTitle
        title="فروشگاه حافظه"
        description="از مشخصات دستگاهت شروع کن. ظرفیت، رابط و قیمت گزینه‌های نمونه را اینجا ببین."
      />

      <nav className="catchips" aria-label="دسته‌بندی محصولات">
        <Link href="/shop" aria-current={!cat ? 'page' : undefined}>
          همه
        </Link>
        {categoryList.map((entry) => (
          <Link
            key={entry.key}
            href={'/shop?cat=' + entry.key}
            aria-current={cat === entry.key ? 'page' : undefined}
          >
            {entry.label}
            <span>{numeral(entry.count)}</span>
          </Link>
        ))}
      </nav>

      <form action="/shop" className="surface filterbar" key={JSON.stringify(query)}>
        <div className="fields">
          <label className="field wide-mobile">
            جست‌وجو
            <input
              type="search"
              name="q"
              maxLength={120}
              defaultValue={q}
              placeholder="نام، مدل یا کد کالا"
            />
          </label>
          <label className="field">
            دسته
            <select name="cat" defaultValue={cat}>
              <option value="">همهٔ دسته‌ها</option>
              {categoryList.map((entry) => (
                <option key={entry.key} value={entry.key}>
                  {entry.label}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            رابط
            <select name="iface" defaultValue={iface}>
              <option value="">همهٔ رابط‌ها</option>
              {interfaces.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            ظرفیت
            <select name="gb" defaultValue={gb}>
              <option value="">همهٔ ظرفیت‌ها</option>
              {capacities.map((value) => (
                <option key={value} value={value}>
                  {numeral(value)} گیگابایت
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            موجودی
            <select name="stock" defaultValue={stock}>
              <option value="">همه</option>
              <option value="yes">فقط موجودها</option>
            </select>
          </label>
          <label className="field">
            مرتب‌سازی
            <select name="sort" defaultValue={sort}>
              {sortOptions.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="actions">
          <button className="primary">اعمال فیلترها</button>
          <Link className="secondary" href="/shop">
            پاک کردن فیلترها
          </Link>
        </div>
      </form>

      <div className="shophead">
        <p className="resultcount" role="status">
          {numeral(cards.length)} محصول از {numeral(items.length)} مدل
        </p>
        {chips.length > 0 && (
          <ul className="activefilters" aria-label="فیلترهای فعال">
            {chips.map(([key, label]) => (
              <li key={key}>
                <Link href={hrefFor(query, key)} title={'حذف ' + label}>
                  {label}
                  <span aria-hidden="true">×</span>
                  <span className="srlabel">حذف فیلتر</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {cards.length ? (
        <div className="cataloggrid">
          {cards.map(({ item, offer }) => (
            <ProductCard key={item.slug} item={item} offer={offer} />
          ))}
        </div>
      ) : (
        <div className="empty surface">
          <h2>نتیجه‌ای پیدا نشد</h2>
          <p>نام کوتاه‌تری وارد کن یا فیلترهای انتخاب‌شده را پاک کن.</p>
          <Link className="secondary" href="/shop">
            نمایش همهٔ محصولات
          </Link>
        </div>
      )}
    </section>
  );
}
