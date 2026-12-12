import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import {
  allOffers,
  categoryNames,
  getItem,
  items,
  relatedProducts,
} from '@/lib/store';
import { Art, ProductCard } from '@/components/ProductCard';
import ProductDiagram from '@/components/ProductDiagram';
import { AddItem } from '@/components/Cart';
import { money, numeral, param, type Query } from '@/lib/format';

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return items.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = getItem(slug);
  return {
    title: product?.name ?? 'محصول پیدا نشد',
    description: product?.summary,
    alternates: { canonical: '/product/' + slug },
  };
}

export default async function Product({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<Query>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const product = getItem(slug);
  if (!product) notFound();

  const sku = param(query, 'sku');
  const offer = product.offers.find((variant) => variant.sku === sku) ?? product.offers[0];
  const related = relatedProducts(slug);

  const specs: [string, string][] = [
    ['ظرفیت', offer.capacity],
    ['کاربرد', product.usage],
    ...Object.entries(product.specs),
  ];

  return (
    <section className="shell">
      <nav className="crumbs" aria-label="مسیر صفحه">
        <Link href="/shop">فروشگاه</Link>
        <span aria-hidden="true">/</span>
        <Link href={'/shop?cat=' + product.category}>
          {categoryNames[product.category]}
        </Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="productlayout">
        <div className="productvisual">
          <Art item={product} priority />
          <ProductDiagram category={product.category} form={product.form} />
          <ul className="artnotes">
            <li>
              <span>رابط</span>
              <bdi>{product.interface}</bdi>
            </li>
            <li>
              <span>فرم فاکتور</span>
              <bdi>{product.form}</bdi>
            </li>
            <li>
              <span>نوع حافظه</span>
              <bdi>{product.memory}</bdi>
            </li>
          </ul>
        </div>

        <div className="productinfo">
          <p className="kicker">
            <i />
            {product.brand} · <bdi lang="en">{product.model}</bdi>
          </p>
          <h1>{product.name}</h1>
          <p>{product.summary}</p>

          <h2 className="inline-title">ظرفیت</h2>
          <div className="variantlist">
            {product.offers.map((variant) => (
              <Link
                aria-current={offer.sku === variant.sku ? 'true' : undefined}
                key={variant.sku}
                href={'/product/' + slug + '?sku=' + variant.sku}
                scroll={false}
              >
                {variant.capacity}
              </Link>
            ))}
          </div>

          <p className="stockline">
            <bdi data-testid="sku">{offer.sku}</bdi>
            <span>·</span>
            {offer.stock
              ? numeral(offer.stock) + ' عدد موجود در دمو'
              : 'ناموجود در دمو'}
          </p>

          <b className="buyprice">{money(offer.price)}</b>
          <AddItem key={offer.sku} offer={offer} offers={allOffers} />

          <h2 className="inline-title">مشخصات</h2>
          <dl className="specs">
            {specs.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <bdi>{value}</bdi>
                </dd>
              </div>
            ))}
          </dl>

          <div className="actions">
            <Link
              href={'/compare?cat=' + product.category + '&a=' + offer.sku}
              className="linktext"
            >
              مقایسه با حافظه‌های هم‌دسته
            </Link>
            <Link href="/advisor" className="linktext">
              بررسی سازگاری با دستگاه
            </Link>
          </div>

          <p className="hint">
            قیمت، موجودی و مشخصات این صفحه دادهٔ نمایشی است. پیش از خرید واقعی،
            برگهٔ فنی سازنده و سازگاری دستگاه را بررسی کنید.
          </p>
        </div>
      </div>

      <section className="block" aria-labelledby="faq-title">
        <div className="sectionhead">
          <h2 id="faq-title">پرسش‌های متداول</h2>
        </div>
        <div className="faqlist">
          {product.faq.map((entry) => (
            <details key={entry.q}>
              <summary>{entry.q}</summary>
              <p>{entry.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="block" aria-labelledby="related-title">
        <div className="sectionhead spread">
          <h2 id="related-title">گزینه‌های مرتبط</h2>
          <Link className="linktext" href={'/shop?cat=' + product.category}>
            همهٔ {categoryNames[product.category]}
          </Link>
        </div>
        <div className="cataloggrid">
          {related.map((item) => (
            <ProductCard key={item.slug} item={item} offer={item.offers[0]} />
          ))}
        </div>
      </section>
    </section>
  );
}
