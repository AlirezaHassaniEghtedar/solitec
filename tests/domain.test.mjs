import test from 'node:test';
import assert from 'node:assert/strict';
import { normalize } from '../lib/format.ts';
import { cleanCart, issueBill, validBill, billTotal } from '../lib/orders.ts';
import { ease, handWeight } from '../components/story/motion.ts';

const offers = [
  { sku: 'X', name: 'تست', slug: 'x', capacity: '۱ ترابایت', price: 210, stock: 3 },
  { sku: 'Z', name: 'ناموجود', slug: 'z', capacity: '۱ ترابایت', price: 100, stock: 0 },
];

test('normalizes Persian and Arabic keys and digits', () => {
  assert.equal(normalize('كي۱۲٣'), 'کی123');
});

test('repairs old storage, aggregates and caps available units', () => {
  assert.deepEqual(cleanCart({ old: true }, offers), []);
  assert.deepEqual(
    cleanCart([null, { sku: 'Z', qty: 2 }, { sku: 'X', qty: 1.5 }, { sku: 'X', qty: 2 }, { sku: 'X', qty: 3 }], offers),
    [{ sku: 'X', qty: 3 }],
  );
});

test('issued invoice retains its price and quantity', () => {
  const source = offers.map((offer) => ({ ...offer }));
  const cart = [{ sku: 'X', qty: 2 }];
  const bill = issueBill(cart, source, 'ST-12345678', new Date().toISOString());
  cart[0].qty = 1;
  source[0].price = 300;
  assert.ok(validBill(bill));
  assert.equal(billTotal(bill), 420);
  assert.equal(validBill({ ...bill, lines: [{ qty: -1 }] }), false);
});

test('scroll movement and manual return depend on position', () => {
  assert.equal(ease(0.15, 0.4, 0.1), 0);
  assert.equal(ease(0.15, 0.4, 0.5), 1);
  assert.ok(ease(0.15, 0.4, 0.3) > 0);
  assert.equal(handWeight({ mode: 'scroll-story', returnAt: 0.872, p: 0.872 }), 1);
  assert.equal(handWeight({ mode: 'scroll-story', returnAt: 0.872, p: 0.7 }), 0);
});
