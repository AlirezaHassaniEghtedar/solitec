import { isRecord } from './local.ts';

/**
 * A browser-only demo account. There is no server, no password and no session:
 * the record lives in this browser's storage and the UI says so.
 */
export type Account = {
  name: string;
  email: string;
  /** ISO date of the first sign-up in this browser. */
  since: string;
};

export type AccountInput = { name: string; email: string };

export const accountNameMax = 60;
export const accountEmailMax = 120;

export function accountNameProblem(value: string): string {
  const name = value.trim();
  if (!name) return 'نام را بنویسید.';
  if (name.length < 2) return 'نام باید دست‌کم دو نویسه باشد.';
  if (name.length > accountNameMax)
    return 'نام نباید بیشتر از ' + accountNameMax + ' نویسه باشد.';
  return '';
}

export function accountEmailProblem(value: string): string {
  const email = value.trim();
  if (!email) return 'ایمیل را بنویسید.';
  if (email.length > accountEmailMax) return 'ایمیل بیش از حد بلند است.';
  if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(email))
    return 'ایمیل کامل نیست. نمونه: name@example.com';
  return '';
}

export const accountPasswordMin = 8;
export const accountPasswordMax = 100;

export function accountPasswordProblem(value: string): string {
  if (!value) return 'رمز عبور را بنویسید.';
  if (value.length < accountPasswordMin)
    return 'رمز عبور باید دست‌کم ' + accountPasswordMin + ' نویسه باشد.';
  if (value.length > accountPasswordMax)
    return 'رمز عبور نباید بیشتر از ' + accountPasswordMax + ' نویسه باشد.';
  return '';
}

export function accountProblem(input: AccountInput): string {
  return accountNameProblem(input.name) || accountEmailProblem(input.email);
}

export function makeAccount(input: AccountInput, now: string): Account {
  return {
    name: input.name.trim().slice(0, accountNameMax),
    email: input.email.trim().toLowerCase().slice(0, accountEmailMax),
    since: Number.isFinite(Date.parse(now)) ? now : new Date(0).toISOString(),
  };
}

export function readAccount(raw: unknown): Account | null {
  if (
    !isRecord(raw) ||
    typeof raw.name !== 'string' ||
    typeof raw.email !== 'string' ||
    typeof raw.since !== 'string' ||
    accountNameProblem(raw.name) ||
    accountEmailProblem(raw.email) ||
    !Number.isFinite(Date.parse(raw.since))
  )
    return null;
  return {
    name: raw.name.slice(0, accountNameMax),
    email: raw.email.slice(0, accountEmailMax),
    since: raw.since,
  };
}
