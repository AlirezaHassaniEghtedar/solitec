'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { readLocal, removeLocal, writeLocal } from '@/lib/local';
import {
  accountEmailProblem,
  accountNameProblem,
  accountPasswordProblem,
} from '@/lib/account';
import { billTotal, validBill } from '@/lib/orders';
import { money } from '@/lib/format';
import { Icon } from './Icons';

type Session = { id: number; name: string; email: string; since: string };
type History = { id: string; issued: string; total: number };
type Mode = 'login' | 'register';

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
  const [account, setAccount] = useState<Session | null | undefined>(undefined);
  const [admin, setAdmin] = useState(false);
  const [history, setHistory] = useState<History[]>([]);
  const [mode, setMode] = useState<Mode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    fetch('/api/auth/me')
      .then((response) => response.json())
      .then((data: { user: Session | null; admin?: boolean }) => {
        if (!live) return;
        setAccount(data.user);
        setAdmin(Boolean(data.user && data.admin));
        if (data.user) writeLocal('account', data.user);
        else removeLocal('account');
      })
      .catch(() => live && setAccount(null));
    const frame = requestAnimationFrame(() => setHistory(readInvoices()));
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
  }, []);

  function switchMode(next: Mode) {
    setMode(next);
    setError('');
    setPassword('');
    if (next === 'login') setName('');
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const problem =
      (mode === 'register' ? accountNameProblem(name) : '') ||
      accountEmailProblem(email) ||
      accountPasswordProblem(password);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const payload =
        mode === 'register'
          ? JSON.stringify({ name, email, password })
          : JSON.stringify({ email, password });
      const response = await fetch(
        mode === 'register' ? '/api/auth/register' : '/api/auth/login',
        {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: payload,
        },
      );
      const data = (await response.json().catch(() => ({}))) as {
        user?: Session;
        admin?: boolean;
        error?: string;
      };
      if (!response.ok || !data.user) {
        setError(data.error || (mode === 'register' ? 'ساخت حساب انجام نشد.' : 'ورود انجام نشد.'));
        return;
      }
      writeLocal('account', data.user);
      setAccount(data.user);
      setAdmin(Boolean(data.admin));
      setName('');
      setEmail('');
      setPassword('');
      setHistory(readInvoices());
    } catch {
      setError('ارتباط با سرور برقرار نشد.');
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // The local copy still has to leave with the session.
    }
    // The buyer details may be a copy of the account, so they leave with it.
    removeLocal('account');
    removeLocal('buyer');
    setAccount(null);
    setAdmin(false);
    setMode('login');
    setName('');
    setEmail('');
    setPassword('');
  }

  if (account === undefined) return <p>در حال خواندن حساب…</p>;

  if (!account)
    return (
      <form className="surface accountform" onSubmit={submit} noValidate>
        <div className="accountintro">
          <h2>حساب نمایشی</h2>
          <p>
            ورود با ایمیل و رمز، یا ساخت حساب تازه روی سرور همین دمو. اگر ایمیل
            قبلاً ثبت شده باشد، از بخش ورود استفاده کنید.
          </p>
        </div>
        <div className="accounttabs" role="tablist" aria-label="ورود یا ثبت‌نام">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            className={mode === 'login' ? 'on' : ''}
            onClick={() => switchMode('login')}
          >
            ورود
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            className={mode === 'register' ? 'on' : ''}
            onClick={() => switchMode('register')}
          >
            ثبت‌نام
          </button>
        </div>
        <div className="fields">
          {mode === 'register' && (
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
          )}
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
          <label className="field">
            رمز عبور
            <input
              name="accountPassword"
              type="password"
              dir="ltr"
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              minLength={8}
              maxLength={100}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError('');
              }}
            />
          </label>
        </div>
        <div className="actions">
          <button className="primary" type="submit" disabled={busy}>
            {mode === 'register' ? 'ساخت حساب' : 'ورود به حساب'}
          </button>
        </div>
        <p className="error" role="status">
          {error}
        </p>
        <p className="hint">
          حساب روی سرور دمو در SQLite ذخیره می‌شود. رمز با scrypt هش می‌شود و
          در مرورگر ذخیره نمی‌شود. پیش‌فاکتورها همچنان فقط در همین مرورگر
          می‌مانند.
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
            <dd>{admin ? 'مدیر، SQLite دمو' : 'سروری، SQLite دمو'}</dd>
          </div>
          <div>
            <dt>پیش‌فاکتورهای ذخیره‌شده</dt>
            <dd>{history.length ? history.length + ' مورد' : 'هنوز چیزی صادر نشده'}</dd>
          </div>
        </dl>
        <div className="actions">
          {admin && (
            <Link className="primary adminlink" href="/admin">
              ورود به داشبورد مدیریت
            </Link>
          )}
          <Link className={admin ? 'secondary' : 'primary'} href="/shop">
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
