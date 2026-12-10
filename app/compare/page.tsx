import Link from 'next/link';
import { categoryList, featured, items, offersInCategory } from '@/lib/store';
import { money, param, type Query } from '@/lib/format';
import { PageTitle } from '@/components/PageTitle';
import type { Category } from '@/lib/catalog/types';

export const metadata = {
  title: 'مقایسهٔ حافظه‌ها',
  description:
    'ظرفیت، رابط، سرعت و کاربرد دو یا سه حافظهٔ هم‌دسته را کنار هم بررسی کنید.',
};

const rowOrder = [
  'ظرفیت',
  'رابط',
  'فرم فاکتور',
  'سرعت خواندن',
  'سرعت نوشتن',
  'نوع حافظه',
  'سازگاری',
  'کاربرد',
  'گارانتی نمونه',
  'قیمت نمونه',
  'موجودی',
];

export default async function Compare({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const query = await searchParams;
  const requested = param(query, 'cat');
  const category: Category = categoryList.some((entry) => entry.key === requested)
    ? (requested as Category)
    : featured[0].item.category;

  const pool = offersInCategory(category);
  const first =
    pool.find((entry) => entry.offer.sku === param(query, 'a')) ||
    pool.find((entry) => entry.offer.sku === featured[0].offer.sku) ||
    pool[0];
  const alternatives = pool.filter((entry) => entry.item.slug !== first.item.slug);
  const second =
    alternatives.find((entry) => entry.offer.sku === param(query, 'b')) ||
    alternatives.find((entry) => entry.offer.sku === featured[1].offer.sku) ||
    alternatives[0];
  const third = pool.find(
    (entry) =>
      entry.offer.sku === param(query, 'c') &&
      entry.item.slug !== first.item.slug &&
      entry.item.slug !== second?.item.slug,
  );

  const chosen = [first, ...(second ? [second] : []), ...(third ? [third] : [])];

  const rows = chosen.map(({ item, offer }) => {
    const values: Record<string, string> = {
      'ظرفیت': offer.capacity,
      'رابط': item.interface,
      'فرم فاکتور': item.form,
      'سرعت خواندن': item.read,
      'سرعت نوشتن': item.write,
      'نوع حافظه': item.memory,
      'سازگاری': item.compatibility,
      'کاربرد': item.usage,
      'گارانتی نمونه': item.warranty,
      'قیمت نمونه': money(offer.price),
      'موجودی': offer.stock ? 'موجود' : 'ناموجود',
    };
    return values;
  });

  const sameVariant = (key: string) => new Set(rows.map((row) => row[key])).size === 1;
  const mismatched = rows.some(
    (row) => row['رابط'] !== rows[0]['رابط'] || row['ظرفیت'] !== rows[0]['ظرفیت'],
  );

  return (
    <section className="shell">
      <PageTitle
        title="مقایسهٔ حافظه‌ها"
        description="دو یا سه مدل هم‌دسته را انتخاب کن. ردیف‌های آبی تفاوت‌ها را نشان می‌دهند."
      />

      <nav className="catchips" aria-label="دستهٔ مقایسه">
        {categoryList.map((entry) => (
          <Link
            key={entry.key}
            href={'/compare?cat=' + entry.key}
            aria-current={category === entry.key ? 'page' : undefined}
          >
            {entry.label}
          </Link>
        ))}
      </nav>

      <form action="/compare" className="surface compareform" key={JSON.stringify(query)}>
        <input type="hidden" name="cat" value={category} />
        <div className="fields">
          {(['a', 'b', 'c'] as const).map((key, index) => (
            <label key={key} className="field">
              {['مدل اول', 'مدل دوم', 'مدل سوم (اختیاری)'][index]}
              <select name={key} defaultValue={chosen[index]?.offer.sku ?? ''}>
                {(index === 2 || !chosen[index]) && (
                  <option value="">انتخاب نشده</option>
                )}
                {pool.map(({ item, offer }) => (
                  <option key={offer.sku} value={offer.sku}>
                    {item.name} · {offer.capacity}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <div className="actions">
          <button className="primary">نمایش مقایسه</button>
          <span className="hint">حداکثر سه مدل؛ قیمت‌ها نمایشی‌اند.</span>
        </div>
      </form>

      {(!second || (param(query, 'b') && param(query, 'b') !== second.offer.sku) || (query.c && !third)) && (
        <p className="hint">
          برای هر ستون یک مدل متفاوت از همین دسته انتخاب کن. جدول گزینه‌های قابل
          مقایسه را نشان می‌دهد.
        </p>
      )}
      {mismatched && (
        <p className="notice">
          ظرفیت یا رابط ستون‌ها برابر نیست. تفاوت‌های زیر مربوط به همین انتخاب‌ها
          است.
        </p>
      )}

      <div className="tablebox">
        <table className="comparetable">
          <caption className="srlabel">مقایسهٔ مشخصات حافظه‌های انتخاب‌شده</caption>
          <thead>
            <tr>
              <th scope="col">مشخصه</th>
              {chosen.map(({ item, offer }) => (
                <th key={item.slug} scope="col">
                  <Link
                    className="linktext"
                    href={'/product/' + item.slug + '?sku=' + offer.sku}
                  >
                    {item.name}
                  </Link>
                  <br />
                  <small>{offer.capacity}</small>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowOrder.map((key) => (
              <tr key={key} className={sameVariant(key) ? '' : 'diff'}>
                <th scope="row">{key}</th>
                {rows.map((row, index) => (
                  <td key={index}>
                    <span className="compare-mobile-names">
                      {chosen[index].item.name}
                    </span>
                    <bdi>{row[key] || 'اعلام نشده'}</bdi>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="hint">
        سرعت‌ها بهترین حالت خواندن و نوشتن پیوستهٔ همان مدل در کاتالوگ نمایشی
        هستند. رفتار واقعی به دستگاه، فایل و دما بستگی دارد.
      </p>

      <div className="block">
        <h2>ادامهٔ بررسی</h2>
        <div className="actions">
          <Link className="secondary" href={'/shop?cat=' + category}>
            دیدن همهٔ گزینه‌های این دسته
          </Link>
          <Link className="secondary" href="/advisor">
            مشاور انتخاب حافظه
          </Link>
          <Link className="secondary" href={'/compare?cat=' + category + '&a=' + first.offer.sku}>
            شروع مقایسهٔ تازه
          </Link>
        </div>
      </div>

      <p className="hint">
        کاتالوگ {items.length} مدل دارد. برای بررسی مدل دیگر، دسته یا ستون را تغییر
        بده.
      </p>
    </section>
  );
}
