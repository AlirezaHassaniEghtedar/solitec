import type { Category } from '@/lib/catalog/types';

function shape(category: Category) {
  switch (category) {
    case 'ssd':
      return (
        <>
          <rect x="48" y="102" width="384" height="56" rx="4" />
          <rect x="48" y="112" width="30" height="36" fill="currentColor" opacity="0.18" />
          <path d="M48 124h30M48 136h30M48 148h30" />
          <circle cx="404" cy="130" r="7" />
          <rect x="120" y="114" width="46" height="32" rx="2" />
          <rect x="176" y="114" width="46" height="32" rx="2" />
          <rect x="232" y="114" width="46" height="32" rx="2" />
          <rect x="288" y="118" width="70" height="24" rx="2" />
          <path d="M96 102v56M372 102v56" opacity="0.4" />
        </>
      );
    case 'hdd':
      return (
        <>
          <rect x="104" y="58" width="272" height="144" rx="8" />
          <circle cx="220" cy="130" r="52" />
          <circle cx="220" cy="130" r="10" />
          <path d="M220 130l74-40" />
          <circle cx="294" cy="90" r="4" />
          <rect x="318" y="166" width="42" height="20" rx="2" opacity="0.5" />
        </>
      );
    case 'external':
      return (
        <>
          <rect x="112" y="78" width="256" height="104" rx="10" />
          <rect x="330" y="112" width="26" height="36" rx="4" opacity="0.6" />
          <path d="M112 130c-30 0-42 22-64 22" />
          <rect x="140" y="100" width="80" height="60" rx="4" opacity="0.35" />
        </>
      );
    case 'flash':
      return (
        <>
          <rect x="96" y="98" width="196" height="64" rx="8" />
          <rect x="292" y="114" width="82" height="32" rx="3" />
          <rect x="306" y="122" width="12" height="16" opacity="0.55" />
          <rect x="326" y="122" width="12" height="16" opacity="0.55" />
          <path d="M120 98v64" opacity="0.4" />
        </>
      );
    case 'card':
      return (
        <>
          <path d="M136 66h192l28 28v100H136z" />
          <path d="M328 66v28h28" opacity="0.5" />
          <path d="M150 78h10M170 78h10M190 78h10M210 78h10M230 78h10M250 78h10M270 78h10M290 78h10M310 78h10" />
          <rect x="150" y="98" width="190" height="76" rx="4" opacity="0.25" />
        </>
      );
    default:
      return (
        <>
          <rect x="118" y="84" width="244" height="92" rx="8" />
          <rect x="336" y="118" width="24" height="24" rx="4" opacity="0.6" />
          <path d="M118 130h-52" />
          <rect x="146" y="104" width="66" height="52" rx="3" opacity="0.3" />
        </>
      );
  }
}

export default function ProductDiagram({
  category,
  form,
}: {
  category: Category;
  form: string;
}) {
  const standard = form.includes('M.2 2280')
    ? 'ابعاد استاندارد این فرم فاکتور ۸۰ × ۲۲ میلی‌متر است.'
    : 'ابعاد دقیق به مدل وابسته است.';

  return (
    <figure className="sidedrawing">
      <svg viewBox="0 0 480 260" role="img" aria-label={'نمای شماتیک ' + form}>
        <g stroke="currentColor" strokeWidth="2" fill="none" strokeLinejoin="round">
          {shape(category)}
        </g>
      </svg>
      <figcaption>
        <b>نمای شماتیک</b>
        <span>
          <bdi>{form}</bdi> · {standard} این نقشه تصویرسازی است، نه نقشهٔ فنی سازنده.
        </span>
      </figcaption>
    </figure>
  );
}
