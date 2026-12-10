import test from 'node:test';
import assert from 'node:assert/strict';
import {
  allOffers,
  capacities,
  categoryNames,
  getItem,
  items,
  offersInCategory,
  relatedProducts,
} from '../lib/store.ts';
import { filterCatalog, hasActiveFilters } from '../lib/catalog/query.ts';

const entries = items.flatMap((item) =>
  item.offers.map((offer) => ({ item, offer })),
);

test('catalog has unique slugs, SKUs and complete spec rows', () => {
  assert.equal(new Set(items.map((item) => item.slug)).size, items.length);
  assert.equal(new Set(allOffers.map((offer) => offer.sku)).size, allOffers.length);
  assert.ok(items.length >= 12);

  for (const item of items) {
    assert.ok(item.offers.length > 0, item.slug);
    assert.ok(item.faq.length > 0, item.slug);
    assert.ok(item.summary.length > 10, item.slug);
    for (const key of [
      'فرم فاکتور',
      'رابط',
      'سرعت خواندن',
      'سرعت نوشتن',
      'نوع حافظه',
      'سازگاری',
      'گارانتی نمونه',
    ]) {
      assert.ok(item.specs[key], item.slug + ' ' + key);
    }
    for (const offer of item.offers) {
      assert.ok(Number.isSafeInteger(offer.price) && offer.price > 0, offer.sku);
      assert.ok(Number.isSafeInteger(offer.stock) && offer.stock >= 0, offer.sku);
      assert.equal(offer.slug, item.slug);
    }
  }
});

test('every category has a product and an offer can reach its product', () => {
  for (const key of Object.keys(categoryNames)) {
    assert.ok(items.some((item) => item.category === key), key);
    assert.ok(offersInCategory(key).length > 0, key);
  }
  assert.ok(getItem('ridge-n4'));
  assert.equal(getItem('missing'), undefined);
});

test('search normalizes Persian and Arabic letters and digits', () => {
  const arabic = filterCatalog(entries, { q: 'ريج N۴' });
  assert.ok(arabic.some((entry) => entry.item.slug === 'ridge-n4'));
  const bySku = filterCatalog(entries, { q: 'ridge-n4-2000' });
  assert.equal(bySku.length, 1);
  assert.equal(bySku[0].offer.sku, 'RIDGE-N4-2000');
  const nothing = filterCatalog(entries, { q: 'missing-item' });
  assert.equal(nothing.length, 0);
});

test('filters combine category, interface, capacity and stock', () => {
  const sata = filterCatalog(entries, { iface: 'SATA III' });
  assert.ok(sata.length > 0);
  assert.ok(sata.every((entry) => entry.item.interface === 'SATA III'));

  const oneTb = filterCatalog(entries, { capacity: '1000' });
  assert.ok(oneTb.length > 0);
  assert.ok(oneTb.every((entry) => entry.offer.gb === 1000));

  const availableExternals = filterCatalog(entries, {
    category: 'external',
    stock: 'yes',
  });
  assert.ok(availableExternals.length > 0);
  assert.ok(
    availableExternals.every(
      (entry) => entry.item.category === 'external' && entry.offer.stock > 0,
    ),
  );

  assert.ok(hasActiveFilters({ q: 'x' }));
  assert.ok(!hasActiveFilters({}));
});

test('sorting is stable and predictable', () => {
  const ascending = filterCatalog(entries, { sort: 'low' }).map(
    (entry) => entry.offer.price,
  );
  assert.deepEqual(ascending, [...ascending].sort((a, b) => a - b));

  const descending = filterCatalog(entries, { sort: 'high' }).map(
    (entry) => entry.offer.price,
  );
  assert.deepEqual(descending, [...descending].sort((a, b) => b - a));

  const big = filterCatalog(entries, { sort: 'capacity' }).map(
    (entry) => entry.offer.gb,
  );
  assert.deepEqual(big, [...big].sort((a, b) => b - a));

  assert.ok(capacities.every((gb) => gb > 0));
});

test('accessory variants are catalogued without a fabricated capacity', () => {
  const accessory = getItem('link-case');
  assert.ok(accessory);
  assert.equal(accessory.offers[0].capacity, 'بدون حافظه');
  assert.equal(accessory.offers[0].sku, 'LINK-CASE-STD');
  assert.equal(accessory.specs['نوع حافظه'], 'بدون حافظه (محفظه)');
});

test('related products prefer the same category and never repeat the source', () => {
  const related = relatedProducts('ridge-n4', 3);
  assert.equal(related.length, 3);
  assert.ok(related.every((item) => item.slug !== 'ridge-n4'));
  assert.equal(related[0].category, 'ssd');
});
