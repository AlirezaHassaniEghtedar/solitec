import { randomBytes } from 'node:crypto';
import { database } from '@/lib/db';
import { allowAttempt, clientKey } from '@/lib/server-auth';
import { allOffers } from '@/lib/store';

type Columns = {
  id: string;
  org: string;
  contact: string;
  sku: string;
  qty: number;
  note: string;
  created_at: string;
};

export async function POST(request: Request) {
  if (!allowAttempt(clientKey(request, 'business'), 6)) {
    return Response.json({ error: 'درخواست‌های زیاد. چند دقیقه بعد تلاش کنید.' }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'دادهٔ درخواست خوانده نشد.' }, { status: 400 });
  }
  const data = (body ?? {}) as Record<string, unknown>;
  const org = typeof data.org === 'string' ? data.org.trim() : '';
  const contact = typeof data.contact === 'string' ? data.contact.trim() : '';
  const sku = typeof data.sku === 'string' ? data.sku : '';
  const qty = typeof data.qty === 'number' ? data.qty : Number(data.qty);
  const note = typeof data.note === 'string' ? data.note.trim() : '';

  if (org.length < 2 || org.length > 80) {
    return Response.json({ error: 'نام سازمان باید بین ۲ تا ۸۰ نویسه باشد.' }, { status: 400 });
  }
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const phoneOk = /^\+?[\d ()-]{7,22}$/.test(contact) && contact.replace(/\D/g, '').length >= 7;
  if (!emailOk && !phoneOk) {
    return Response.json({ error: 'یک ایمیل یا شمارهٔ تماس معتبر وارد کنید.' }, { status: 400 });
  }
  if (!allOffers.some((offer) => offer.sku === sku)) {
    return Response.json({ error: 'محصول انتخاب‌شده در کاتالوگ نیست.' }, { status: 400 });
  }
  if (!Number.isInteger(qty) || qty < 1 || qty > 10000) {
    return Response.json({ error: 'تعداد باید عددی بین ۱ و ۱۰٬۰۰۰ باشد.' }, { status: 400 });
  }
  if (note.length > 600) {
    return Response.json({ error: 'توضیح بیش از ۶۰۰ نویسه است.' }, { status: 400 });
  }

  const id = 'ORG-' + randomBytes(4).toString('hex').toUpperCase();
  const created = new Date().toISOString();
  database()
    .prepare(
      'INSERT INTO business_requests (id, org, contact, sku, qty, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
    )
    .run(id, org, contact, sku, qty, note, created);

  const record: Columns = { id, org, contact, sku, qty, note, created_at: created };
  return Response.json({ request: record }, { status: 201 });
}
