import Link from 'next/link';
import { cookies } from 'next/headers';
import { database } from '@/lib/db';
import { SESSION_COOKIE, adminEmail, userForToken } from '@/lib/server-auth';
import { PageTitle } from '@/components/PageTitle';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'پنل مدیریت سیلوتک',
  description: 'نمای خواندنی حساب‌ها و درخواست‌های سازمانی نسخهٔ نمایشی.',
  robots: { index: false, follow: false },
  alternates: { canonical: '/admin' },
};

type AccountRow = { id: number; name: string; email: string; created_at: string };
type RequestRow = {
  id: string;
  org: string;
  contact: string;
  sku: string;
  qty: number;
  note: string;
  created_at: string;
};

const when = (iso: string) =>
  new Intl.DateTimeFormat('fa-IR', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(iso),
  );

function count(table: 'users' | 'sessions' | 'business_requests') {
  const row = database().prepare('SELECT COUNT(*) AS n FROM ' + table).get() as { n: number };
  return Number(row.n);
}

export default async function Admin() {
  const configured = adminEmail();
  const store = await cookies();
  const user = userForToken(store.get(SESSION_COOKIE)?.value);
  const allowed = Boolean(configured && user && user.email === configured);

  if (!allowed) {
    return (
      <section className="shell">
        <PageTitle
          title="پنل مدیریت"
          description="این صفحه فقط برای حساب مدیر تنظیم‌شده باز است."
        />
        <div className="surface empty">
          <h2>دسترسی مدیریت لازم است</h2>
          <p>
            {configured
              ? 'با حسابی وارد شوید که ایمیلش با ADMIN_EMAIL یکی باشد.'
              : 'برای فعال‌کردن پنل، متغیر ADMIN_EMAIL را در محیط سرور تنظیم کنید.'}
          </p>
          <p>
            این پنل خواندنی است و از همان پایگاه دادهٔ SQLite دمو می‌خواند.
          </p>
          <Link className="primary" href="/account">
            رفتن به حساب
          </Link>
        </div>
      </section>
    );
  }

  const accounts = database()
    .prepare('SELECT id, name, email, created_at FROM users ORDER BY id DESC LIMIT 50')
    .all() as AccountRow[];
  const requests = database()
    .prepare(
      'SELECT id, org, contact, sku, qty, note, created_at FROM business_requests ORDER BY created_at DESC LIMIT 50',
    )
    .all() as RequestRow[];

  return (
    <section className="shell">
      <PageTitle
        title="پنل مدیریت"
        description="نمای خواندنی از حساب‌ها و درخواست‌های سازمانی که در SQLite این سرور ذخیره شده‌اند."
      />

      <div className="surface">
        <dl className="accountmeta">
          <div>
            <dt>حساب‌ها</dt>
            <dd>{count('users').toLocaleString('fa-IR')}</dd>
          </div>
          <div>
            <dt>نشست‌های معتبر</dt>
            <dd>{count('sessions').toLocaleString('fa-IR')}</dd>
          </div>
          <div>
            <dt>درخواست‌های سازمانی</dt>
            <dd>{count('business_requests').toLocaleString('fa-IR')}</dd>
          </div>
        </dl>
        <p className="hint">
          این نسخهٔ دمو فقط خواندن دارد. ویرایش محصول، موجودی و سفارش در طرح
          `docs/ADMIN.md` آمده است.
        </p>
      </div>

      <section className="block" aria-labelledby="admin-requests">
        <h2 id="admin-requests">آخرین درخواست‌های سازمانی</h2>
        {requests.length ? (
          <div className="tablebox">
            <table>
              <thead>
                <tr>
                  <th scope="col">شناسه</th>
                  <th scope="col">سازمان</th>
                  <th scope="col">تماس</th>
                  <th scope="col">SKU</th>
                  <th scope="col">تعداد</th>
                  <th scope="col">زمان</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((row) => (
                  <tr key={row.id}>
                    <th scope="row">
                      <bdi>{row.id}</bdi>
                    </th>
                    <td>{row.org}</td>
                    <td>
                      <bdi>{row.contact}</bdi>
                    </td>
                    <td>
                      <bdi>{row.sku}</bdi>
                    </td>
                    <td>{row.qty.toLocaleString('fa-IR')}</td>
                    <td>{when(row.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">هنوز درخواستی ثبت نشده است.</p>
        )}
      </section>

      <section className="block" aria-labelledby="admin-accounts">
        <h2 id="admin-accounts">آخرین حساب‌ها</h2>
        {accounts.length ? (
          <div className="tablebox">
            <table>
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">نام</th>
                  <th scope="col">ایمیل</th>
                  <th scope="col">عضویت</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((row) => (
                  <tr key={row.id}>
                    <th scope="row">{row.id}</th>
                    <td>{row.name}</td>
                    <td>
                      <bdi>{row.email}</bdi>
                    </td>
                    <td>{when(row.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">هنوز حسابی ساخته نشده است.</p>
        )}
      </section>

      <p className="hint">
        پیش‌فاکتورها هنوز در مرورگر خریدار ذخیره می‌شوند و در این پنل دیده
        نمی‌شوند.
      </p>
    </section>
  );
}
