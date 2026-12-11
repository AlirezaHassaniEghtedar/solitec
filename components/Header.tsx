'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Icon } from './Icons';
import SearchDialog from './SearchDialog';

const links = [
  ['/', 'خانه'],
  ['/shop', 'فروشگاه'],
  ['/compare', 'مقایسه'],
  ['/advisor', 'مشاور انتخاب'],
  ['/academy', 'آکادمی'],
  ['/about', 'درباره ما'],
];

export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="سیلوتک، خانه">
      <span className="brandmark" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <strong>سیلوتک</strong>
      <span lang="en" className="brand-en">
        Silotec
      </span>
    </Link>
  );
}

export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState(false);
  const active = (url: string) =>
    url === '/' ? path === '/' : path === url || path.startsWith(url + '/');

  return (
    <header className="topbar">
      <div className="navwrap">
        <Brand />
        <nav
          aria-label="منوی اصلی"
          className={open ? 'navlinks open' : 'navlinks'}
        >
          {links.map(([url, title]) => (
            <Link
              key={url}
              href={url}
              aria-current={active(url) ? 'page' : undefined}
              onClick={() => setOpen(false)}
            >
              {title}
            </Link>
          ))}
        </nav>
        <div className="nav-actions">
          <button
            type="button"
            className="iconbtn searchbtn"
            aria-label="جست‌وجو در سایت"
            onClick={() => {
              setOpen(false);
              setSearch(true);
            }}
          >
            <Icon name="search" />
          </button>
          <Link href="/account" aria-label="حساب کاربری" className="iconbtn accountlink">
            <Icon name="user" />
          </Link>
          <Link href="/cart" aria-label="سبد خرید" className="iconbtn">
            <Icon name="bag" />
          </Link>
          <button
            aria-label={open ? 'بستن منو' : 'باز کردن منو'}
            aria-expanded={open}
            className="iconbtn mobilemenu"
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
      <SearchDialog open={search} onClose={() => setSearch(false)} />
    </header>
  );
}
