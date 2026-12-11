import { PageTitle } from '@/components/PageTitle';
import Account from '@/components/Account';

export const metadata = {
  title: 'حساب کاربری',
  description:
    'ثبت‌نام نمایشی در همین مرورگر، دیدن پیش‌فاکتورهای ذخیره‌شده و خروج از حساب.',
};

export default function Page() {
  return (
    <section className="shell compact">
      <PageTitle
        title="حساب کاربری"
        description="نام و ایمیل خود را ثبت کنید تا پیش‌فاکتورهای این مرورگر زیر یک حساب جمع شوند."
      />
      <Account />
    </section>
  );
}
