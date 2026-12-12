import test from 'node:test';
import assert from 'node:assert/strict';

const base = process.env.BASE_URL || 'http://127.0.0.1:3140';
const stamp = Date.now();
const email = 'demo+' + stamp + '@example.com';
const password = 'demo-pass-123';
let cookie = '';

function fromResponse(response) {
  const raw =
    response.headers.getSetCookie?.()[0] || response.headers.get('set-cookie') || '';
  return raw.split(';')[0];
}

const json = (path, body, extra = {}) =>
  fetch(base + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(extra.headers ?? {}) },
    body: JSON.stringify(body),
  });

test('me without a session is empty', async () => {
  const response = await fetch(base + '/api/auth/me');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { user: null, admin: false });
});

test('register validates the password and refuses a duplicate email', async () => {
  const weak = await json('/api/auth/register', {
    name: 'کاربر آزمون',
    email,
    password: '123',
  });
  assert.equal(weak.status, 400);

  const created = await json('/api/auth/register', {
    name: 'کاربر آزمون',
    email,
    password,
  });
  assert.equal(created.status, 201);
  const data = await created.json();
  assert.equal(data.user.email, email);
  assert.equal(data.user.name, 'کاربر آزمون');
  assert.ok(data.user.since);
  assert.equal('hash' in data.user, false);
  assert.equal('salt' in data.user, false);

  cookie = fromResponse(created);
  assert.ok(cookie.startsWith('silotec_session='));

  const me = await fetch(base + '/api/auth/me', { headers: { cookie } });
  assert.equal((await me.json()).user.email, email);

  const duplicate = await json('/api/auth/register', {
    name: 'کاربر آزمون',
    email,
    password,
  });
  assert.equal(duplicate.status, 409);
});

test('login rejects a wrong password and accepts the right one', async () => {
  const wrong = await json('/api/auth/login', { email, password: 'not-the-password' });
  assert.equal(wrong.status, 401);

  const right = await json('/api/auth/login', { email, password });
  assert.equal(right.status, 200);
  assert.ok(fromResponse(right).startsWith('silotec_session='));
});

test('business requests are validated and stored on the server', async () => {
  const bad = await json('/api/business', {
    org: 'x',
    contact: 'not-a-contact',
    sku: 'NOPE',
    qty: 0,
    note: '',
  });
  assert.equal(bad.status, 400);

  const created = await json('/api/business', {
    org: 'سازمان آزمون',
    contact: 'demo@example.com',
    sku: 'RIDGE-N4-2000',
    qty: 2,
    note: 'درخواست تست',
  });
  assert.equal(created.status, 201);
  const data = await created.json();
  assert.match(data.request.id, /^ORG-[0-9A-F]{8}$/);
  assert.equal(data.request.sku, 'RIDGE-N4-2000');
});

test('the admin page stays closed for a normal account', async () => {
  const response = await fetch(base + '/admin', { headers: { cookie } });
  assert.equal(response.status, 200);
  const text = await response.text();
  assert.ok(text.includes('دسترسی مدیریت لازم است'));
  assert.equal(text.includes('آخرین درخواست‌های سازمانی'), false);
});

test('admin page lists data for the configured admin', async () => {
  const adminPassword = 'admin-pass-123';
  let response = await json('/api/auth/register', {
    name: 'مدیر دمو',
    email: 'admin@example.com',
    password: adminPassword,
  });
  if (response.status === 409)
    response = await json('/api/auth/login', {
      email: 'admin@example.com',
      password: adminPassword,
    });
  assert.ok(response.status === 200 || response.status === 201);
  const adminCookie = fromResponse(response);
  const me = await fetch(base + '/api/auth/me', { headers: { cookie: adminCookie } });
  assert.equal((await me.json()).admin, true);
  const page = await fetch(base + '/admin', { headers: { cookie: adminCookie } });
  const text = await page.text();
  assert.ok(text.includes('آخرین درخواست‌های سازمانی'));
  assert.ok(text.includes('سازمان آزمون'));
  assert.ok(text.includes('آخرین حساب‌ها'));
});

test('logout ends the session on the server', async () => {
  const out = await fetch(base + '/api/auth/logout', {
    method: 'POST',
    headers: { cookie },
  });
  assert.equal(out.status, 200);
  const me = await fetch(base + '/api/auth/me', { headers: { cookie } });
  assert.deepEqual(await me.json(), { user: null, admin: false });
});
