import Link from 'next/link';
import { PageTitle } from '@/components/PageTitle';
import VideoBrowser from '@/components/VideoBrowser';
import { videoCategories, videos } from '@/lib/videos';

export const metadata = {
  title: 'آکادمی ویدیویی',
  description:
    'ویدیوهای کوتاه سیلوتک: آناتومی SSD و یک دور کامل با مشاور انتخاب حافظه، ضبط‌شده از همین نسخهٔ نمایشی.',
  alternates: { canonical: '/academy/videos' },
};

export default function VideoAcademy() {
  return (
    <section className="shell">
      <PageTitle
        title="آکادمی ویدیویی"
        description="هر ویدیو از خود همین نسخهٔ نمایشی ضبط شده است؛ بدون ویدیوی تبلیغاتی و بدون ادعای آزمایشگاه مستقل."
      />

      <p className="hint videonote">
        این ویدیوها نمایش دمو هستند: یک نمایش سه‌بعدی و یک مرور رابط. اندازهٔ فایل
        کوچک نگه داشته شده و فقط با کلیک پخش می‌شود.
      </p>
      <p className="videoback">
        <Link className="linktext" href="/academy">
          بازگشت به مقاله‌های آکادمی
        </Link>
      </p>

      <VideoBrowser items={videos} categories={videoCategories} />
    </section>
  );
}
