import Image from 'next/image';
import Link from 'next/link';
import { money } from '@/lib/format';
import type { Offer } from '@/lib/orders';
import { categoryNames } from '@/lib/store';
import type { Category } from '@/lib/catalog/types';

export type CardItem = {
  slug: string;
  name: string;
  model: string;
  summary: string;
  image: string;
  interface: string;
  category: Category;
};

export function Art({
  item,
  priority = false,
}: {
  item: { image: string; name: string };
  priority?: boolean;
}) {
  return (
    <div className="productart">
      <Image
        alt={'تصویر آموزشی ' + item.name}
        src={item.image}
        width={640}
        height={325}
        unoptimized
        loading={priority ? 'eager' : 'lazy'}
      />
    </div>
  );
}

export function ProductCard({
  item,
  offer,
}: {
  item: CardItem;
  offer: Offer;
}) {
  return (
    <article className="productcard">
      <Link
        className="productcard-link"
        href={'/product/' + item.slug + '?sku=' + encodeURIComponent(offer.sku)}
      >
        <Art item={item} />
        <div className="cardcopy">
          <span className="card-cat">{categoryNames[item.category]}</span>
          <h3>{item.name}</h3>
          <p>{item.summary}</p>
          <dl className="cardfacts">
            <div>
              <dt>رابط</dt>
              <dd>
                <bdi>{item.interface}</bdi>
              </dd>
            </div>
            <div>
              <dt>ظرفیت</dt>
              <dd>{offer.capacity}</dd>
            </div>
          </dl>
          <div className="cardmeta">
            <strong>{offer.stock ? money(offer.price) : 'ناموجود'}</strong>
            <small>
              <bdi>{offer.sku}</bdi>
            </small>
          </div>
        </div>
      </Link>
    </article>
  );
}
