'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  devices,
  priorities,
  advise,
  type Advice,
  type Candidate,
  type Criteria,
  type DeviceKey,
  type Priority,
} from '@/lib/recommend';
import { needs, capacities, interfaces, type Need } from '@/lib/store';
import { advisorNotice } from '@/lib/advisor/provider';
import { money, normalize, numeral } from '@/lib/format';

const steps = ['دستگاه', 'اتصال', 'کاربرد', 'ظرفیت', 'بودجه', 'اولویت', 'پیشنهاد'];

type Draft = {
  device: DeviceKey;
  interface: string;
  use: Need;
  gb: string;
  budget: string;
  priority: Priority;
};

const initial: Draft = {
  device: 'laptop-m2',
  interface: '',
  use: 'home',
  gb: '512',
  budget: '10000000',
  priority: 'balanced',
};

export default function Advisor({ items }: { items: Candidate[] }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(initial);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ criteria: Criteria; items: Advice[] } | null>(
    null,
  );

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setResult(null);
    setError('');
  };

  function criteriaFrom(value: Draft): Criteria {
    const budget = Number(normalize(value.budget).replace(/[,٬\s]/g, ''));
    return {
      device: value.device,
      interface: value.interface,
      use: value.use,
      minGb: Number(value.gb) || 0,
      budget: Number.isSafeInteger(budget) ? budget : Number.NaN,
      priority: value.priority,
    };
  }

  function next() {
    if (step === 3 && !Number(value0(draft.gb))) {
      setError('یک ظرفیت انتخاب کن.');
      return;
    }
    if (step === 4) {
      const budget = criteriaFrom(draft).budget;
      if (!Number.isFinite(budget) || budget <= 0 || budget > 1e12) {
        setError('بودجه را به تومان و با عدد مثبت وارد کن.');
        return;
      }
    }
    setError('');
    setStep((current) => Math.min(current + 1, steps.length - 1));
    if (step === steps.length - 2) {
      const criteria = criteriaFrom(draft);
      setResult({ criteria, items: advise(items, criteria) });
    }
  }

  function back() {
    setError('');
    setStep((current) => Math.max(0, current - 1));
  }

  function restart() {
    setDraft(initial);
    setResult(null);
    setError('');
    setStep(0);
  }

  function value0(value: string) {
    return Number(normalize(value).replace(/[^\d]/g, ''));
  }

  return (
    <div className="advisor">
      <ol className="steps" aria-label="مراحل مشاور انتخاب">
        {steps.map((label, index) => (
          <li
            key={label}
            aria-current={index === step ? 'step' : undefined}
            className={index < step ? 'done' : index === step ? 'now' : ''}
          >
            <span>{numeral(index + 1)}</span>
            {label}
          </li>
        ))}
      </ol>

      <form
        className="surface advisorform"
        onSubmit={(event) => {
          event.preventDefault();
          if (step < steps.length - 1) next();
        }}
      >
        {step === 0 && (
          <fieldset>
            <legend>حافظه را برای چه دستگاهی می‌خواهی؟</legend>
            <div className="optiongrid">
              {(Object.entries(devices) as [DeviceKey, string][]).map(([key, label]) => (
                <label key={key} className="option">
                  <input
                    type="radio"
                    name="device"
                    value={key}
                    checked={draft.device === key}
                    onChange={() => set('device', key)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {step === 1 && (
          <fieldset>
            <legend>دستگاه چه رابطی دارد؟</legend>
            <p className="hint">
              مدل دستگاه و نوع سوکت را در دفترچه یا تنظیمات سیستم پیدا کن.
            </p>
            <label className="field">
              رابط یا سوکت
              <select
                name="interface"
                value={draft.interface}
                onChange={(event) => set('interface', event.target.value)}
              >
                <option value="">رابط دستگاه را نمی‌دانم</option>
                {interfaces.map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          </fieldset>
        )}

        {step === 2 && (
          <fieldset>
            <legend>بیشتر چه کاری انجام می‌دهی؟</legend>
            <div className="optiongrid">
              {(Object.entries(needs) as [Need, string][]).map(([key, label]) => (
                <label key={key} className="option">
                  <input
                    type="radio"
                    name="use"
                    value={key}
                    checked={draft.use === key}
                    onChange={() => set('use', key)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {step === 3 && (
          <fieldset>
            <legend>حداقل چه ظرفیتی نیاز داری؟</legend>
            <label className="field">
              ظرفیت
              <select
                name="gb"
                value={draft.gb}
                onChange={(event) => set('gb', event.target.value)}
              >
                {[64, 128, 256, 512, 1000, 2000, 4000, 8000].map((value) => (
                  <option key={value} value={value}>
                    {numeral(value)} گیگابایت
                  </option>
                ))}
              </select>
            </label>
            <p className="hint">
              ظرفیت‌های موجود در کاتالوگ: {capacities.map((gb) => numeral(gb)).join('، ')}{' '}
              گیگابایت.
            </p>
          </fieldset>
        )}

        {step === 4 && (
          <fieldset>
            <legend>سقف بودجه‌ات چقدر است؟</legend>
            <label className="field">
              بودجه (تومان)
              <input
                name="budget"
                inputMode="numeric"
                value={draft.budget}
                maxLength={16}
                onChange={(event) => set('budget', event.target.value)}
              />
            </label>
            <p className="hint">قیمت‌های این کاتالوگ نمایشی‌اند.</p>
          </fieldset>
        )}

        {step === 5 && (
          <fieldset>
            <legend>کدام اولویت برایت مهم‌تر است؟</legend>
            <div className="optiongrid">
              {(Object.entries(priorities) as [Priority, string][]).map(([key, label]) => (
                <label key={key} className="option">
                  <input
                    type="radio"
                    name="priority"
                    value={key}
                    checked={draft.priority === key}
                    onChange={() => set('priority', key)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {step === 6 && (
          <div className="advisorresult" aria-live="polite">
            {!result ? (
              <>
                <h2>پیشنهاد آماده است</h2>
                <p>برای دیدن نتیجه، دکمهٔ زیر را انتخاب کن.</p>
                <button
                  type="button"
                  className="primary"
                  onClick={() => {
                    const criteria = criteriaFrom(draft);
                    setResult({ criteria, items: advise(items, criteria) });
                  }}
                >
                  پیدا کردن حافظه
                </button>
              </>
            ) : !result.criteria.interface ? (
              <>
                <h2>رابط دستگاه را بررسی کن</h2>
                <p>
                  مدل دستگاه و نوع سوکت را در دفترچه پیدا کن و مرحلهٔ اتصال را
                  اصلاح کن. بدون آن نمی‌توان سازگاری را تعیین کرد.
                </p>
                <button type="button" className="secondary" onClick={() => setStep(1)}>
                  بازگشت به انتخاب رابط
                </button>
              </>
            ) : result.items.length ? (
              <>
                <h2>پیشنهادهای متناسب با انتخاب شما</h2>
                <p className="hint">{advisorNotice}</p>
                <ul className="adviselist">
                  {result.items.map(({ candidate, reasons, limitations }) => (
                    <li key={candidate.sku}>
                      <h3>
                        <Link
                          className="linktext"
                          href={'/product/' + candidate.slug + '?sku=' + candidate.sku}
                        >
                          {candidate.name} · {candidate.capacity}
                        </Link>
                      </h3>
                      <p className="adviseprice">{money(candidate.price)}</p>
                      <dl className="advisedetail">
                        <div>
                          <dt>سازگاری</dt>
                          <dd>
                            رابط <bdi>{candidate.interface}</bdi> با انتخاب شما برابر
                            است.
                          </dd>
                        </div>
                        <div>
                          <dt>دلیل پیشنهاد</dt>
                          <dd>
                            <ul>
                              {reasons.map((reason) => (
                                <li key={reason}>{reason}</li>
                              ))}
                            </ul>
                          </dd>
                        </div>
                        <div>
                          <dt>محدودیت</dt>
                          <dd>
                            {limitations.length ? (
                              <ul>
                                {limitations.map((limit) => (
                                  <li key={limit}>{limit}</li>
                                ))}
                              </ul>
                            ) : (
                              'محدودیت ثبت‌شده‌ای در کاتالوگ برای این انتخاب نیست.'
                            )}
                          </dd>
                        </div>
                      </dl>
                    </li>
                  ))}
                </ul>
                <p className="hint">
                  پیش از خرید، ابعاد قطعه و فضای نصب دستگاه را هم بررسی کن.
                </p>
              </>
            ) : (
              <>
                <h2>حافظه‌ای با این شرایط پیدا نشد</h2>
                <p>
                  بودجه، رابط یا حداقل ظرفیت را تغییر بده و دوباره جست‌وجو کن. هیچ
                  محصولی خارج از این شرایط پیشنهاد نمی‌شود.
                </p>
              </>
            )}
          </div>
        )}

        <p className="error" role="status">
          {error}
        </p>

        <div className="actions">
          {step > 0 && (
            <button type="button" className="secondary" onClick={back}>
              قبلی
            </button>
          )}
          {step < steps.length - 1 && (
            <button type="submit" className="primary">
              {step === steps.length - 2 ? 'پیدا کردن حافظه' : 'بعدی'}
            </button>
          )}
          {step > 2 && (
            <button type="button" className="subtle" onClick={restart}>
              شروع دوباره
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
