import test from 'node:test';
import assert from 'node:assert/strict';
import { advise, speedOf } from '../lib/recommend.ts';
import { allOffers } from '../lib/store.ts';

const base = {
  device: 'laptop-m2',
  interface: 'SATA III',
  use: 'home',
  minGb: 512,
  budget: 10000000,
  priority: 'price',
};

test('advisor refuses to guess without a known interface', () => {
  assert.deepEqual(advise(allOffers, { ...base, interface: '' }), []);
  assert.deepEqual(advise(allOffers, { ...base, budget: 0 }), []);
  assert.deepEqual(advise(allOffers, { ...base, budget: Number.NaN }), []);
});

test('advice respects interface, budget, capacity and use', () => {
  const results = advise(allOffers, base);
  assert.ok(results.length > 0);
  for (const { candidate } of results) {
    assert.equal(candidate.interface, 'SATA III');
    assert.ok(candidate.price <= base.budget);
    assert.ok(candidate.gb >= base.minGb);
    assert.ok(candidate.uses.includes('home'));
    assert.ok(candidate.stock > 0);
  }
});

test('every advice explains itself and names its limits', () => {
  const [first] = advise(allOffers, base);
  assert.ok(first.reasons.length >= 3);
  assert.ok(first.reasons.some((reason) => reason.includes('رابط')));
  assert.ok(Array.isArray(first.limitations));

  const creator = advise(allOffers, { ...base, use: 'creator', priority: 'speed' });
  assert.ok(creator.length > 0);
  assert.ok(
    creator.every((entry) => entry.limitations.length > 0),
    'unknown speed or archival media must be named as a limit',
  );
});

test('no product is returned outside the budget', () => {
  const results = advise(allOffers, { ...base, budget: 100000 });
  assert.equal(results.length, 0);
});

test('speed figures stay unknown when the catalog does not publish them', () => {
  assert.equal(speedOf('اعلام نشده'), 0);
  assert.equal(speedOf('تا ۴٬۹۰۰ مگابایت بر ثانیه'), 4900);
  assert.equal(speedOf('تا ۵۵۰ مگابایت بر ثانیه'), 550);
});
