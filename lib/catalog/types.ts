export const categories = {
  ssd: 'حافظهٔ SSD',
  external: 'حافظهٔ اکسترنال',
  flash: 'فلش USB',
  card: 'کارت حافظه',
  hdd: 'هارددیسک',
  accessory: 'لوازم جانبی',
} as const;

export type Category = keyof typeof categories;

export type Need = 'home' | 'creator' | 'office' | 'gaming';

export const needs: Record<Need, string> = {
  home: 'کار خانگی و روزمره',
  creator: 'تولید محتوا و تدوین',
  office: 'خرید سازمانی',
  gaming: 'بازی و بار حرفه‌ای',
};

export type VariantInput = {
  /** Nominal capacity in gigabytes. */
  gb: number;
  price: number;
  stock: number;
};

export type Faq = {
  q: string;
  a: string;
};

export type ProductInput = {
  slug: string;
  name: string;
  brand: string;
  model: string;
  category: Category;
  summary: string;
  usage: string;
  interface: string;
  uses: Need[];
  form: string;
  compatibility: string;
  read: string;
  write: string;
  memory: string;
  warranty: string;
  faq: Faq[];
  variants: VariantInput[];
};

export const NOT_DISCLOSED = 'اعلام نشده';
