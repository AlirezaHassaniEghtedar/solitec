'use client';

import { useState } from 'react';

export default function ShareButton({ title }: { title: string }) {
  const [message, setMessage] = useState('');

  async function share() {
    const url = location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setMessage('نشانی مقاله کپی شد.');
    } catch {
      setMessage('اشتراک‌گذاری انجام نشد. نشانی صفحه را از نوار مرورگر کپی کن.');
    }
  }

  return (
    <>
      <button type="button" className="secondary noprint" onClick={share}>
        اشتراک‌گذاری مقاله
      </button>
      <span role="status" className="hint">
        {message}
      </span>
    </>
  );
}
