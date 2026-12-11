'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { readLocal, writeLocal } from '@/lib/local';
import { readAccount } from '@/lib/account';
import {
  billTotal,
  cleanCart,
  issueBill,
  validBill,
  validBuyer,
  type Bill,
  type Buyer,
  type CartLine,
  type Offer,
} from '@/lib/orders';
import { money, numeral } from '@/lib/format';

export function AddItem({
  offer,
  offers,
}: {
  offer: Offer;
  offers: Offer[];
}) {
  const [message, setMessage] = useState('');

  return (
    <>
      <div className="actions">
        <button
          disabled={!offer.stock}
          className="primary"
          onClick={() => {
            const rows = cleanCart(readLocal('cart'), offers);
            const quantity = rows.find((row) => row.sku === offer.sku)?.qty ?? 0;
            if (quantity >= offer.stock) {
              setMessage('به سقف موجودی این ظرفیت رسیده‌اید.');
              return;
            }
            const ok = writeLocal(
              'cart',
              cleanCart([...rows, { sku: offer.sku, qty: 1 }], offers),
            );
            setMessage(
              ok ? 'به سبد خرید اضافه شد.' : 'مرورگر اجازهٔ ذخیرهٔ سبد را نداد.',
            );
          }}
        >
          {offer.stock ? 'افزودن به سبد' : 'ناموجود'}
        </button>
        <Link href="/cart" className="secondary">
          مشاهدهٔ سبد
        </Link>
      </div>
      <div role="status" className="status">
        {message}
      </div>
    </>
  );
}

export function Cart({ offers }: { offers: Offer[] }) {
  const [rows, setRows] = useState<CartLine[] | null>(null);
  const [buyer, setBuyer] = useState<Buyer>({ name: '', contact: '' });
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    const sync = () => {
      setRows(cleanCart(readLocal('cart'), offers));
      const stored = readLocal('buyer');
      if (validBuyer(stored) && (stored.name.trim() || stored.contact.trim())) {
        setBuyer(stored);
        return;
      }
      const account = readAccount(readLocal('account'));
      setBuyer(
        account
          ? { name: account.name, contact: account.email }
          : { name: '', contact: '' },
      );
    };
    const frame = requestAnimationFrame(sync);
    window.addEventListener('storage', sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('storage', sync);
    };
  }, [offers]);

  function change(sku: string, delta: number | null) {
    const current = cleanCart(readLocal('cart'), offers);
    const next = cleanCart(
      current.map((line) =>
        line.sku === sku ? { sku, qty: delta === null ? 0 : line.qty + delta } : line,
      ),
      offers,
    );
    if (writeLocal('cart', next)) setRows(next);
    else setError('ذخیرهٔ تغییرات در این مرورگر ممکن نشد.');
  }

  function switchVariant(from: string, to: string) {
    const current = cleanCart(readLocal('cart'), offers);
    const quantity = current.find((line) => line.sku === from)?.qty ?? 1;
    const next = cleanCart(
      current.map((line) => (line.sku === from ? { sku: to, qty: quantity } : line)),
      offers,
    );
    if (writeLocal('cart', next)) setRows(next);
    else setError('ذخیرهٔ تغییر ظرفیت در این مرورگر ممکن نشد.');
  }

  function issue() {
    const latest = cleanCart(readLocal('cart'), offers);
    if (!latest.length) {
      setRows([]);
      return;
    }
    const id = 'ST-' + crypto.randomUUID().toUpperCase();
    const bill = issueBill(latest, offers, id, new Date().toISOString(), buyer);
    if (writeLocal('invoice.' + id, bill)) router.push('/invoice/' + id);
    else setError('فضای ذخیرهٔ پیش‌فاکتور در این مرورگر در دسترس نیست.');
  }

  if (rows === null) return <p>در حال خواندن سبد…</p>;

  if (!rows.length)
    return (
      <div className="surface empty">
        <h2>سبد خریدت خالی است</h2>
        <p>از فروشگاه یک حافظه انتخاب کن یا با مشاور، گزینهٔ سازگار را پیدا کن.</p>
        <div className="actions">
          <Link href="/shop" className="primary">
            انتخاب حافظه
          </Link>
          <Link href="/advisor" className="secondary">
            مشاور انتخاب
          </Link>
        </div>
      </div>
    );

  const total = rows.reduce(
    (sum, row) => sum + row.qty * offers.find((offer) => offer.sku === row.sku)!.price,
    0,
  );

  return (
    <div className="cartlayout">
      <div className="surface cartbox">
        {rows.map((row) => {
          const offer = offers.find((item) => item.sku === row.sku)!;
          const siblings = offers.filter(
            (item) => item.slug === offer.slug && item.stock > 0,
          );
          return (
            <div className="cartline" key={row.sku}>
              <div>
                <Link
                  className="linktext"
                  href={'/product/' + offer.slug + '?sku=' + offer.sku}
                >
                  {offer.name}
                </Link>
                <p>
                  {offer.capacity} · <bdi>{offer.sku}</bdi>
                </p>
                {siblings.length > 1 && (
                  <label className="variantswitch">
                    ظرفیت
                    <select
                      aria-label={'تغییر ظرفیت ' + offer.name}
                      value={row.sku}
                      onChange={(event) => switchVariant(row.sku, event.target.value)}
                    >
                      {siblings.map((sibling) => (
                        <option key={sibling.sku} value={sibling.sku}>
                          {sibling.capacity}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
              <div>
                <small>قیمت واحد</small>
                <p>{money(offer.price)}</p>
              </div>
              <div className="qty">
                <button
                  aria-label={'افزایش تعداد ' + offer.name}
                  disabled={row.qty >= offer.stock}
                  onClick={() => change(row.sku, 1)}
                >
                  +
                </button>
                <strong>{numeral(row.qty)}</strong>
                <button
                  aria-label={'کاهش تعداد ' + offer.name}
                  disabled={row.qty <= 1}
                  onClick={() => change(row.sku, -1)}
                >
                  −
                </button>
              </div>
              <button className="subtle" onClick={() => change(row.sku, null)}>
                حذف
              </button>
            </div>
          );
        })}
      </div>

      <aside className="surface summarybox">
        <h2>جمع سبد</h2>
        <p className="total">{money(total)}</p>
        <p className="hint">
          مبلغ نهایی در پیش‌فاکتور ثبت می‌شود و تغییر بعدی قیمت‌ها آن را عوض
          نمی‌کند.
        </p>

        <fieldset className="buyerform">
          <legend>اطلاعات خریدار (اختیاری)</legend>
          <label className="field">
            نام خریدار یا سازمان
            <input
              name="buyerName"
              maxLength={80}
              value={buyer.name}
              onChange={(event) => {
                const next = { ...buyer, name: event.target.value };
                setBuyer(next);
                writeLocal('buyer', next);
              }}
            />
          </label>
          <label className="field">
            ایمیل یا تلفن
            <input
              name="buyerContact"
              dir="ltr"
              maxLength={100}
              value={buyer.contact}
              onChange={(event) => {
                const next = { ...buyer, contact: event.target.value };
                setBuyer(next);
                writeLocal('buyer', next);
              }}
            />
          </label>
        </fieldset>

        <button onClick={issue} className="primary wide">
          صدور پیش‌فاکتور
        </button>
        <p className="error" role="status">
          {error}
        </p>
        <Link className="linktext" href="/shop">
          افزودن کالای دیگر
        </Link>
      </aside>
    </div>
  );
}

export function Invoice({ id }: { id: string }) {
  const [bill, setBill] = useState<Bill | null | undefined>(undefined);

  useEffect(() => {
    const read = () => {
      const value = readLocal('invoice.' + id);
      setBill(validBill(value) && value.id === id ? value : null);
    };
    const handle = requestAnimationFrame(read);
    return () => cancelAnimationFrame(handle);
  }, [id]);

  if (bill === undefined) return <p>در حال خواندن پیش‌فاکتور…</p>;
  if (!bill)
    return (
      <div className="empty">
        <h1>پیش‌فاکتور در این مرورگر پیدا نشد</h1>
        <Link className="linktext" href="/cart">
          بازگشت به سبد
        </Link>
      </div>
    );

  return (
    <article className="invoice">
      <header className="invoicehead">
        <div>
          <p className="section-tag">سیلوتک | Silotec</p>
          <h1>پیش‌فاکتور نمونه</h1>
          <p>
            تاریخ صدور{' '}
            {new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long' }).format(
              new Date(bill.issued),
            )}
          </p>
        </div>
        <div className="invoiceid">
          شناسه
          <bdi>{bill.id}</bdi>
        </div>
      </header>

      <dl className="invoicemeta">
        <div>
          <dt>خریدار</dt>
          <dd>{bill.buyer?.name || 'ثبت نشده'}</dd>
        </div>
        <div>
          <dt>راه تماس</dt>
          <dd>
            <bdi>{bill.buyer?.contact || 'ثبت نشده'}</bdi>
          </dd>
        </div>
        <div>
          <dt>وضعیت</dt>
          <dd>نمونهٔ نمایشی، بدون ارزش مالی</dd>
        </div>
      </dl>

      <div className="tablebox">
        <table>
          <thead>
            <tr>
              {['شرح کالا و ظرفیت', 'تعداد', 'فی (تومان)', 'مبلغ (تومان)'].map(
                (title) => (
                  <th key={title} scope="col">
                    {title}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {bill.lines.map((line) => (
              <tr key={line.sku}>
                <td>
                  {line.name} · {line.capacity}
                  <br />
                  <bdi>{line.sku}</bdi>
                </td>
                <td>{numeral(line.qty)}</td>
                <td>{numeral(line.price)}</td>
                <td>{numeral(line.price * line.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="buyprice">جمع کل {money(billTotal(bill))}</h2>
      <p>
        مبلغ‌ها در زمان صدور ثبت شده‌اند. این سند برای ارائهٔ نسخهٔ نمایشی است و
        سفارش واقعی ایجاد نمی‌کند.
      </p>

      <div className="actions noprint">
        <button className="primary" onClick={() => window.print()}>
          چاپ یا ذخیرهٔ PDF
        </button>
        <Link className="secondary" href="/cart">
          بازگشت به سبد
        </Link>
      </div>
    </article>
  );
}
