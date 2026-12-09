import type {Metadata} from 'next';
import Link from 'next/link';
import '@fontsource-variable/vazirmatn';
import './globals.css';
import './commerce.css';
import Header,{Brand} from '@/components/Header';
export const metadata:Metadata={title:{default:'سیلوتک | کشف دنیای حافظه',template:'%s | سیلوتک'},description:'از کالبدشکافی یک SSD تا مقایسه و انتخاب حافظه برای دستگاه شما.',robots:{index:false,follow:false}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="fa" dir="rtl"><body><a className="skip" href="#main">رفتن به محتوا</a><Header/><main id="main">{children}</main><footer className="footer"><div><Brand/><p>آموزش، مقایسه و راهنمای انتخاب حافظه</p></div><div><Link href="/business">خرید سازمانی</Link><a href="https://www.instagram.com/silotec.ir/">اینستاگرام</a><a href="https://t.me/silotec">تلگرام</a><p>قیمت‌ها، موجودی و ثبت درخواست در این نسخه نمایشی‌اند.</p></div></footer></body></html>}
