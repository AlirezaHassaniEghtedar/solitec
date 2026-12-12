'use client';

import { useState, type FormEvent } from 'react';
import { normalize, numeral } from '@/lib/format';
import { isRecord, readLocal, writeLocal } from '@/lib/local';

type Receipt = {
  id: string;
  org: string;
  contact: string;
  sku: string;
  qty: number;
  note: string;
};
type Choice = { sku: string; label: string };
type Errors = Partial<Record<'org' | 'contact' | 'sku' | 'qty' | 'note', string>>;

function isReceipt(value: unknown): value is Receipt {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    /^ORG-[A-F0-9]{8}$/.test(value.id) &&
    typeof value.org === 'string' &&
    value.org.length <= 80 &&
    typeof value.contact === 'string' &&
    value.contact.length <= 100 &&
    typeof value.sku === 'string' &&
    typeof value.qty === 'number' &&
    Number.isInteger(value.qty) &&
    value.qty > 0 &&
    value.qty <= 10000 &&
    typeof value.note === 'string' &&
    value.note.length <= 600
  );
}

export default function Business({ choices }: { choices: Choice[] }) {
  const [errors, setErrors] = useState<Errors>({});
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const read = (key: string) => String(fields.get(key) || '').trim();
    const org = read('org');
    const typedContact = read('contact');
    const contact = normalize(typedContact);
    const sku = read('sku');
    const qty = Number(normalize(read('qty')));
    const note = read('note');

    const invalid: Errors = {};
    if (org.length < 2 || org.length > 80)
      invalid.org = 'نام سازمان باید بین ۲ تا ۸۰ نویسه باشد.';
    const contactOk =
      (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) ||
        (/^\+?[\d ()-]{7,22}$/.test(contact) &&
          contact.replace(/\D/g, '').length >= 7)) &&
      contact.length <= 100;
    if (!contactOk) invalid.contact = 'یک ایمیل نمونه یا شمارهٔ تماس معتبر وارد کنید.';
    if (!choices.some((choice) => choice.sku === sku))
      invalid.sku = 'یک محصول و ظرفیت انتخاب کنید.';
    if (!Number.isInteger(qty) || qty < 1 || qty > 10000)
      invalid.qty = 'تعداد باید عددی صحیح بین ۱ و ۱۰٬۰۰۰ باشد.';
    if (note.length > 600) invalid.note = 'توضیح را به ۶۰۰ نویسه محدود کنید.';
    setErrors(invalid);
    if (Object.keys(invalid).length) {
      (form.elements.namedItem(Object.keys(invalid)[0]) as HTMLElement)?.focus();
      return;
    }

    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/business', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ org, contact: typedContact, sku, qty, note }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        request?: { id: string };
        error?: string;
      };
      if (!response.ok || !data.request?.id) {
        setMessage(data.error || 'ثبت درخواست انجام نشد. دوباره تلاش کنید.');
        return;
      }
      const record: Receipt = { id: data.request.id, org, contact, sku, qty, note };
      writeLocal('lastRequest', record);
      setReceipt(record);
    } catch {
      setMessage('ارتباط با سرور برقرار نشد. دوباره تلاش کنید.');
    } finally {
      setBusy(false);
    }
  }

  if (receipt)
    return (
      <div className="surface" role="status">
        <h2>رسید درخواست سازمانی</h2>
        <p>
          شناسهٔ درخواست شما <bdi>{receipt.id}</bdi> است. درخواست روی سرور دمو
          ثبت شد و یک نسخه هم در این مرورگر ماند.
        </p>
        <dl className="specs">
          {[
            ['سازمان', receipt.org],
            ['راه تماس', receipt.contact],
            ['محصول', choices.find((choice) => choice.sku === receipt.sku)?.label || receipt.sku],
            ['تعداد', numeral(receipt.qty)],
            ['توضیح', receipt.note || '—'],
          ].map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>
                <bdi>{value}</bdi>
              </dd>
            </div>
          ))}
        </dl>
        <button className="secondary" onClick={() => setReceipt(null)}>
          درخواست دیگر
        </button>
      </div>
    );

  const err = (name: keyof Errors) =>
    errors[name] ? (
      <small id={name + '-error'} className="error">
        {errors[name]}
      </small>
    ) : null;
  const attrs = (name: keyof Errors) => ({
    name,
    id: name,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? name + '-error' : undefined,
  });

  return (
    <form className="surface formgrid" noValidate onSubmit={submit}>
      <label className="field">
        نام سازمان
        <input {...attrs('org')} maxLength={80} required />
        {err('org')}
      </label>
      <label className="field">
        ایمیل یا تلفن تماس
        <input
          {...attrs('contact')}
          maxLength={100}
          dir="ltr"
          placeholder="demo@example.com"
          required
        />
        {err('contact')}
      </label>
      <label className="field">
        محصول و ظرفیت
        <select {...attrs('sku')} defaultValue="" required>
          <option value="">انتخاب محصول</option>
          {choices.map((choice) => (
            <option key={choice.sku} value={choice.sku}>
              {choice.label}
            </option>
          ))}
        </select>
        {err('sku')}
      </label>
      <label className="field">
        تعداد
        <input {...attrs('qty')} inputMode="numeric" defaultValue="۱" maxLength={8} required />
        {err('qty')}
      </label>
      <label className="field wide">
        توضیح درخواست (اختیاری)
        <textarea {...attrs('note')} rows={4} maxLength={600} />
        {err('note')}
      </label>
      <div className="wide">
        <p className="hint">
          از اطلاعات تماس نمونه استفاده کنید. درخواست روی سرور SQLite دمو ثبت
          می‌شود و مدیر می‌تواند آن را در `/admin` ببیند.
        </p>
        <div className="actions">
          <button className="primary" type="submit" disabled={busy}>
            ثبت درخواست نمایشی
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              const value = readLocal('lastRequest');
              if (isReceipt(value)) setReceipt(value);
              else setMessage('هنوز رسیدی در این مرورگر ثبت نشده است.');
            }}
          >
            مشاهدهٔ آخرین رسید
          </button>
        </div>
        <p role="status" className="error">
          {message}
        </p>
      </div>
    </form>
  );
}
