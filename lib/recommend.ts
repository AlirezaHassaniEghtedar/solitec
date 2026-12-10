import { NOT_DISCLOSED, needs, type Need } from './catalog/types.ts';
import type { Offer } from './orders.ts';

export { needs, type Need };

export type Candidate = Offer & {
  interface: string;
  uses: Need[];
  gb: number;
  category: string;
  memory: string;
  read: string;
  write: string;
};

export type DeviceKey = 'laptop-m2' | 'desktop-sata' | 'desktop-m2' | 'camera' | 'phone' | 'other';

export const devices: Record<DeviceKey, string> = {
  'laptop-m2': 'لپ‌تاپ یا مینی‌پی‌سی با سوکت M.2',
  'desktop-m2': 'مادربرد رومیزی با سوکت M.2',
  'desktop-sata': 'کیس یا لپ‌تاپ با درگاه SATA',
  camera: 'دوربین عکاسی یا فیلم‌برداری',
  phone: 'گوشی، تبلت یا کنسول دستی',
  other: 'دستگاه دیگر',
};

export type Priority = 'speed' | 'price' | 'balanced';

export const priorities: Record<Priority, string> = {
  speed: 'سرعت بیشتر مهم است',
  balanced: 'تعادل سرعت و قیمت',
  price: 'قیمت کمتر مهم است',
};

export type Criteria = {
  device: DeviceKey;
  interface: string;
  use: Need;
  minGb: number;
  budget: number;
  priority: Priority;
};

export type Advice = {
  candidate: Candidate;
  score: number;
  reasons: string[];
  limitations: string[];
};

/** Reads the demo speed figure from the Persian spec text. Unknown stays 0. */
export function speedOf(text: string) {
  if (!text || text === NOT_DISCLOSED) return 0;
  const western = text
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 1776))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 1632))
    .replace(/[^\d]/g, '');
  const value = Number(western);
  return Number.isSafeInteger(value) ? value : 0;
}

export function budgetLabel(value: number) {
  return new Intl.NumberFormat('fa-IR').format(value) + ' تومان';
}

/**
 * Deterministic recommendation over the demo catalog. Every reason and limit
 * comes from catalog fields, so the result can be audited by the user.
 */
export function advise(candidates: Candidate[], criteria: Criteria, limit = 3): Advice[] {
  if (!criteria.interface) return [];
  if (!Number.isFinite(criteria.budget) || criteria.budget <= 0) return [];
  if (!Number.isFinite(criteria.minGb) || criteria.minGb < 0) return [];

  const eligible = candidates.filter(
    (candidate) =>
      candidate.stock > 0 &&
      candidate.interface === criteria.interface &&
      candidate.uses.includes(criteria.use) &&
      candidate.price <= criteria.budget &&
      candidate.gb >= criteria.minGb,
  );

  const scored = eligible.map((candidate) => {
    const speed = speedOf(candidate.read);
    const priceScore = 1 - candidate.price / criteria.budget;
    const speedScore = speed / 5000;
    const score =
      criteria.priority === 'speed'
        ? speedScore * 0.8 + priceScore * 0.2
        : criteria.priority === 'price'
          ? priceScore * 0.85 + speedScore * 0.15
          : priceScore * 0.5 + speedScore * 0.5;

    const reasons = [
      'رابط ' + candidate.interface + ' با انتخاب شما برابر است.',
      'برای ' + needs[criteria.use] + ' در کاتالوگ دسته‌بندی شده است.',
      'ظرفیت ' + candidate.capacity + ' حداقل ' + criteria.minGb + ' گیگابایت شما را پوشش می‌دهد.',
      'قیمت نمایشی ' + budgetLabel(candidate.price) + ' در سقف بودجه است.',
    ];

    const limitations: string[] = [];
    if (candidate.memory.includes('QLC') && criteria.use === 'creator') {
      limitations.push('حافظهٔ QLC برای نوشتن پیوستهٔ سنگین انتخاب محافظه‌کارانه‌ای نیست.');
    }
    if (speed === 0) {
      limitations.push('سرعت این مدل در کاتالوگ اعلام نشده است.');
    }
    if (candidate.stock <= 2) {
      limitations.push('موجودی نمایشی این ظرفیت کم است.');
    }
    if (candidate.interface.startsWith('USB')) {
      limitations.push('سرعت واقعی به درگاه و کابل دستگاه میزبان هم بستگی دارد.');
    }

    return { candidate, score, reasons, limitations };
  });

  return scored
    .sort((a, b) => b.score - a.score || a.candidate.price - b.candidate.price)
    .slice(0, limit);
}

/** Kept for older callers: same rules, simple list of offers. */
export function recommend(candidates: Candidate[], criteria: Criteria) {
  return advise(candidates, criteria).map((entry) => entry.candidate);
}
