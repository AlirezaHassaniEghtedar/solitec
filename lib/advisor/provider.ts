import type { Candidate } from '../recommend.ts';
import type { Criteria } from '../recommend.ts';
import { advise, type Advice } from '../recommend.ts';

/**
 * Advisor provider boundary.
 *
 * The demo never claims to be a language model. The catalog provider below is
 * the only active implementation. A future provider must answer from the same
 * catalog and verified datasheets, and must return `sources` for every claim
 * about price, stock, compatibility or specifications.
 */

export type AdvisorAnswer = {
  kind: 'advice';
  provider: 'catalog-rules';
  languageModelConnected: false;
  items: Advice[];
};

export type AdvisorRequest = {
  question: string;
  criteria: Criteria;
  candidates: Candidate[];
};

export type AdvisorProvider = {
  id: string;
  label: string;
  languageModelConnected: boolean;
  answer: (request: AdvisorRequest) => Promise<AdvisorAnswer>;
};

export const catalogProvider: AdvisorProvider = {
  id: 'catalog-rules',
  label: 'موتور قواعد کاتالوگ',
  languageModelConnected: false,
  async answer({ criteria, candidates }) {
    return {
      kind: 'advice',
      provider: 'catalog-rules',
      languageModelConnected: false,
      items: advise(candidates, criteria),
    };
  },
};

/**
 * A future LLM provider plugs in here. It is not implemented because this
 * demo has no model key and no verified datasheet index. Do not return
 * generated prices, stock or compatibility from such a provider.
 */
export function getAdvisorProvider(): AdvisorProvider {
  return catalogProvider;
}

export const advisorNotice =
  'پاسخ‌ها از قواعد و داده‌های همین کاتالوگ نمایشی ساخته می‌شوند. مشاور زبانی به این نسخه متصل نیست.';
