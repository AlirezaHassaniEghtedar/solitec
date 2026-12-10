import { normalize } from '../format.ts';
import type { Category } from './types.ts';
import type { Item, Offer } from '../store.ts';

export type Entry = { item: Item; offer: Offer };

export type CatalogQuery = {
  q?: string;
  category?: string;
  capacity?: string;
  iface?: string;
  stock?: string;
  sort?: string;
};

export function searchText(entry: Entry) {
  const { item, offer } = entry;
  return normalize(
    [
      item.name,
      item.model,
      item.brand,
      item.slug,
      item.aliases,
      item.category,
      item.interface,
      item.summary,
      item.usage,
      item.memory,
      offer.sku,
      offer.capacity,
      offer.gb,
    ].join(' '),
  );
}

/**
 * Filters a flattened catalog. Returns every matching variant, one entry per
 * SKU, in catalog order unless a sort is given. Pure and independent of React.
 */
export function filterCatalog(entries: Entry[], query: CatalogQuery): Entry[] {
  const term = normalize(query.q ?? '');
  const category = query.category ?? '';
  const capacity = Number(query.capacity ?? '');
  const iface = query.iface ?? '';
  const inStock = query.stock === 'yes';

  const matches = entries.filter((entry) => {
    const { item, offer } = entry;
    if (category && item.category !== (category as Category)) return false;
    if (iface && item.interface !== iface) return false;
    if (Number.isSafeInteger(capacity) && capacity > 0 && offer.gb !== capacity)
      return false;
    if (inStock && offer.stock <= 0) return false;
    if (term && !searchText(entry).includes(term)) return false;
    return true;
  });

  switch (query.sort) {
    case 'low':
      return matches.sort((a, b) => a.offer.price - b.offer.price);
    case 'high':
      return matches.sort((a, b) => b.offer.price - a.offer.price);
    case 'name':
      return matches.sort((a, b) =>
        a.item.name.localeCompare(b.item.name, 'fa'),
      );
    case 'capacity':
      return matches.sort((a, b) => b.offer.gb - a.offer.gb);
    default:
      return matches;
  }
}

export function hasActiveFilters(query: CatalogQuery) {
  return Boolean(
    query.q || query.category || query.capacity || query.iface || query.stock,
  );
}
