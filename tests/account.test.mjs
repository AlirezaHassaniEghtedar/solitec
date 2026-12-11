import test from 'node:test';
import assert from 'node:assert/strict';
import {
  accountEmailProblem,
  accountNameProblem,
  accountProblem,
  makeAccount,
  readAccount,
} from '../lib/account.ts';

test('name and email rules reject empty and short values', () => {
  assert.equal(accountNameProblem(''), 'نام را بنویسید.');
  assert.equal(accountNameProblem('  '), 'نام را بنویسید.');
  assert.equal(accountNameProblem('م'), 'نام باید دست‌کم دو نویسه باشد.');
  assert.equal(accountNameProblem('مریم'), '');
  assert.equal(accountNameProblem('x'.repeat(61)), 'نام نباید بیشتر از 60 نویسه باشد.');
});

test('email needs a name, an at sign and a dotted domain', () => {
  assert.equal(accountEmailProblem(''), 'ایمیل را بنویسید.');
  assert.notEqual(accountEmailProblem('name@example'), '');
  assert.notEqual(accountEmailProblem('name.example.com'), '');
  assert.equal(accountEmailProblem(' Name@Example.COM '), '');
  assert.notEqual(accountEmailProblem('a'.repeat(110) + '@example.com'), '');
});

test('accountProblem reports the first failing field', () => {
  assert.equal(accountProblem({ name: '', email: '' }), 'نام را بنویسید.');
  assert.equal(accountProblem({ name: 'مریم', email: 'bad' }).startsWith('ایمیل'), true);
  assert.equal(accountProblem({ name: 'مریم', email: 'maryam@example.com' }), '');
});

test('makeAccount trims, lowercases the email and keeps a valid date', () => {
  const account = makeAccount(
    { name: '  سارا رضایی ', email: ' Sara@Example.COM ' },
    '2026-12-11T10:00:00.000Z',
  );
  assert.deepEqual(account, {
    name: 'سارا رضایی',
    email: 'sara@example.com',
    since: '2026-12-11T10:00:00.000Z',
  });
  assert.equal(
    makeAccount({ name: 'سارا', email: 'sara@example.com' }, 'not a date').since,
    '1970-01-01T00:00:00.000Z',
  );
});

test('readAccount drops damaged storage values', () => {
  const good = makeAccount({ name: 'سارا', email: 'sara@example.com' }, '2026-12-11T10:00:00.000Z');
  assert.deepEqual(readAccount(good), good);
  assert.equal(readAccount(null), null);
  assert.equal(readAccount({ ...good, name: '' }), null);
  assert.equal(readAccount({ ...good, email: 'nope' }), null);
  assert.equal(readAccount({ ...good, since: 'yesterday' }), null);
  assert.equal(readAccount('سارا'), null);
});
