import { PageTitle } from '@/components/PageTitle';
import Account from '@/components/Account';

export const metadata = {
  title: 'حساب کاربری',
  description:
    'ثبت‌نام و ورود نمایشی با ایمیل و رمز، دیدن پیش‌فاکتورهای همین مرورگر و خروج از حساب.',
};

export default function Page() {
  return (
    <section className="shell compact">
      <PageTitle
        title="حساب کاربری"
        description="با ایمیل و رمز وارد شوید یا حساب بسازید. پیش‌فاکتورهای این مرورگر زیر همان حساب می‌مانند."
      />
      <Account />
    </section>
  );
}
