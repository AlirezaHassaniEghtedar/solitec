'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { categoryList, items } from '@/lib/store';

const quickLinks = categoryList.slice(0, 4);

export default function SearchDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [term, setTerm] = useState('');

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) {
      node.showModal();
      requestAnimationFrame(() => input.current?.focus());
    }
    if (!open && node.open) node.close();
  }, [open]);

  const matches = term.trim()
    ? items
        .filter((item) =>
          [item.name, item.model, item.summary, item.category].some((value) =>
            value.includes(term.trim()),
          ),
        )
        .slice(0, 5)
    : [];

  return (
    <dialog
      ref={dialog}
      className="searchdialog"
      aria-label="جست‌وجوی سایت"
      onClose={onClose}
      onCancel={onClose}
      onClick={(event) => {
        if (event.target === dialog.current) onClose();
      }}
    >
      <div className="searchdialog-inner">
        <form action="/shop" role="search" className="searchform">
          <label className="srlabel" htmlFor="site-search">
            نام محصول، مدل یا کد کالا
          </label>
          <input
            id="site-search"
            ref={input}
            name="q"
            type="search"
            autoComplete="off"
            maxLength={120}
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="نام محصول، مدل یا کد کالا…"
          />
          <button className="primary" type="submit">
            جست‌وجو
          </button>
        </form>

        {matches.length > 0 && (
          <ul className="searchresults">
            {matches.map((item) => (
              <li key={item.slug}>
                <Link href={'/product/' + item.slug} onClick={onClose}>
                  <strong>{item.name}</strong>
                  <span>
                    {item.interface} · {item.model}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="searchquick">
          <span>دسته‌های پرکاربرد</span>
          <div>
            {quickLinks.map((entry) => (
              <Link
                key={entry.key}
                href={'/shop?cat=' + entry.key}
                onClick={onClose}
              >
                {entry.label}
              </Link>
            ))}
          </div>
        </div>

        <button className="searchclose" type="button" onClick={onClose}>
          بستن
        </button>
      </div>
    </dialog>
  );
}
