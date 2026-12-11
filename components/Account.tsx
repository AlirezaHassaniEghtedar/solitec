'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { readLocal, removeLocal, writeLocal } from '@/lib/local';
import {
  accountProblem,
  makeAccount,
  readAccount,
  type Account as Profile,
} from '@/lib/account';
import { billTotal, validBill } from '@/lib/orders';
import { money } from '@/lib/format';
import { Icon } from './Icons';

type History = { id: string; issued: string; total: number };

const faDate = (iso: string) =>
  new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long' }).format(new Date(iso));

function readInvoices(): History[] {
  const found: History[] = [];
  try {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (!key || !key.startsWith('silotec.v1.invoice.')) continue;
      const raw = localStorage.getItem(key);
      const value = raw ? JSON.parse(raw) : null;
      if (validBill(value))
        found.push({ id: value.id, issued: value.issued, total: billTotal(value) });
    }
  } catch {
    return [];
  }
  return found.sort((a, b) => Date.parse(b.issued) - Date.parse(a.issued)).slice(0, 5);
}

export default function Account() {
  const [account, setAccount] = useState<Profile | null | undefined>(undefined);
  const [history, setHistory] = useState<History[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setAccount(readAccount(readLocal('account')));
      setHistory(readInvoices());
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function signIn(event: React.FormEvent) {
    event.preventDefault();
    const problem = accountProblem({ name, email });
    if (problem) {
      setError(problem);
      return;
    }
    const next = makeAccount({ name, email }, new Date().toISOString());
    if (!writeLocal('account', next)) {
      setError('مرورگر اجازهٔ ذخیرهٔ حساب را نداد.');
      return;
    }
    setError('');
    setAccount(next);
  }

  function signOut() {
    // The buyer details may be a copy of the account, so they leave with it.
    removeLocal('account');
    removeLocal('buyer');
    setAccount(null);
    setName('');
    setEmail('');
  }

  if (account === undefined) return <p>در حال خواندن حساب…</p>;

  if (!account)
    return (
      <form className="surface accountform" onSubmit={signIn} noValidate>
        <div className="accountintro">
          <h2>ثبت‌نام و ورود</h2>
          <p>
            نام و ایمیل را وارد کنید تا سفارش‌ها و پیش‌فاکتورهای همین مرورگر زیر
            یک حساب جمع شوند. این حساب نمایشی است و رمز عبور ندارد.
          </p>
        </div>
        <div className="fields">
          <label className="field">
            نام و نام خانوادگی
            <input
              name="accountName"
              autoComplete="name"
              maxLength={60}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError('');
              }}
            />
          </label>
          <label className="field">
            ایمیل
            <input
              name="accountEmail"
              type="email"
              dir="ltr"
              autoComplete="email"
              maxLength={120}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setError('');
              }}
            />
          </label>
        </div>
        <div className="actions">
          <button className="primary" type="submit">
            ثبت‌نام و ورود
          </button>
        </div>
        <p className="error" role="status">
          {error}
        </p>
        <p className="hint">
          هیچ داده‌ای به سرور فرستاده نمی‌شود. برای پاک‌کردن حساب، خارج شوید.
        </p>
      </form>
    );

  return (
    <>
      <div className="surface accountcard">
        <div className="accounthead">
          <span className="accountbadge" aria-hidden="true">
            <Icon name="user" size={22} />
          </span>
          <div>
            <h2>{account.name}</h2>
            <p>
              <bdi>{account.email}</bdi>
            </p>
          </div>
        </div>
        <dl className="accountmeta">
          <div>
            <dt>عضو از</dt>
            <dd>{faDate(account.since)}</dd>
          </div>
          <div>
            <dt>نوع حساب</dt>
            <dd>نمایشی، فقط روی این مرورگر</dd>
          </div>
          <div>
            <dt>پیش‌فاکتورهای ذخیره‌شده</dt>
            <dd>{history.length ? history.length + ' مورد' : 'هنوز چیزی صادر نشده'}</dd>
          </div>
        </dl>
        <div className="actions">
          <Link className="primary" href="/shop">
            ادامهٔ خرید
          </Link>
          <Link className="secondary" href="/cart">
            سبد خرید
          </Link>
          <button className="subtle" type="button" onClick={signOut}>
            خروج از حساب
          </button>
        </div>
      </div>

      {history.length > 0 && (
        <section className="surface invoicehistory" aria-labelledby="account-invoices">
          <h2 id="account-invoices">آخرین پیش‌فاکتورها</h2>
          <ul>
            {history.map((row) => (
              <li key={row.id}>
                <Link href={'/invoice/' + row.id}>
                  <span>{faDate(row.issued)}</span>
                  <bdi>{row.id.slice(0, 16)}…</bdi>
                  <strong>{money(row.total)}</strong>
                </Link>
              </li>
            ))}
          </ul>
          <p className="hint">
            این فهرست از پیش‌فاکتورهای ذخیره‌شده در همین مرورگر ساخته می‌شود.
          </p>
        </section>
      )}
    </>
  );
}
