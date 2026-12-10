import { numeral } from './format.ts';
import type { Candidate } from './recommend.ts';
import { products } from './catalog/products.ts';
import { categories, type Category } from './catalog/types.ts';

export { needs, type Need } from './catalog/types.ts';

export const categoryNames: Record<Category, string> = categories;

export type Offer = Candidate;

export type Item = {
  slug: string;
  name: string;
  brand: string;
  model: string;
  category: Category;
  summary: string;
  usage: string;
  interface: string;
  compatibility: string;
  form: string;
  memory: string;
  warranty: string;
  read: string;
  write: string;
  faq: { q: string; a: string }[];
  aliases: string;
  image: string;
  specs: Record<string, string>;
  offers: Offer[];
};

function capacityLabel(gb: number) {
  if (gb === 0) return 'بدون حافظه';
  return gb >= 1000 ? numeral(gb / 1000) + ' ترابایت' : numeral(gb) + ' گیگابایت';
}

function skuFor(slug: string, gb: number) {
  return slug.toUpperCase() + '-' + (gb === 0 ? 'STD' : gb);
}

export const items: Item[] = products.map((p) => {
  const offers: Offer[] = p.variants.map(({ gb, price, stock }) => ({
    sku: skuFor(p.slug, gb),
    slug: p.slug,
    name: p.name,
    capacity: capacityLabel(gb),
    price,
    stock,
    gb,
    uses: p.uses,
    interface: p.interface,
    category: p.category,
    memory: p.memory,
    read: p.read,
    write: p.write,
  }));

  return {
    slug: p.slug,
    name: p.name,
    brand: p.brand,
    model: p.model,
    category: p.category,
    summary: p.summary,
    usage: p.usage,
    interface: p.interface,
    compatibility: p.compatibility,
    form: p.form,
    memory: p.memory,
    warranty: p.warranty,
    read: p.read,
    write: p.write,
    faq: p.faq,
    aliases: [p.model, p.brand, categoryNames[p.category]].join(' '),
    image: '/catalog/' + p.slug + '.webp',
    specs: {
      'فرم فاکتور': p.form,
      'رابط': p.interface,
      'سرعت خواندن': p.read,
      'سرعت نوشتن': p.write,
      'نوع حافظه': p.memory,
      'سازگاری': p.compatibility,
      'گارانتی نمونه': p.warranty,
    },
    offers,
  };
});

export const allOffers: Offer[] = items.flatMap((item) => item.offers);

export function getItem(slug: string) {
  return items.find((item) => item.slug === slug);
}

export function getOffer(sku: string) {
  return allOffers.find((offer) => offer.sku === sku);
}

export const featured = items.slice(0, 2).map((item) => ({
  item,
  offer: item.offers[0],
}));

export const sampleCompare =
  '/compare?cat=ssd&a=' + featured[0].offer.sku + '&b=' + featured[1].offer.sku;

export const categoryList = (Object.keys(categoryNames) as Category[])
  .map((key) => ({
    key,
    label: categoryNames[key],
    count: items.filter((item) => item.category === key).length,
  }))
  .filter((entry) => entry.count > 0);

export const priceRange = {
  min: Math.min(...allOffers.filter((o) => o.price > 0).map((o) => o.price)),
  max: Math.max(...allOffers.map((o) => o.price)),
};

export const capacities = [...new Set(allOffers.map((o) => o.gb))]
  .filter((gb) => gb > 0)
  .sort((a, b) => a - b);

export const interfaces = [...new Set(items.map((item) => item.interface))].sort(
  (a, b) => a.localeCompare(b, 'en'),
);

export function offersInCategory(category: Category) {
  return items
    .filter((item) => item.category === category)
    .flatMap((item) => item.offers.map((offer) => ({ item, offer })));
}

export function relatedProducts(slug: string, limit = 3) {
  const source = getItem(slug);
  if (!source) return [];
  const same = items.filter(
    (item) => item.slug !== slug && item.category === source.category,
  );
  const others = items.filter(
    (item) => item.slug !== slug && item.category !== source.category,
  );
  return [...same, ...others].slice(0, limit);
}
