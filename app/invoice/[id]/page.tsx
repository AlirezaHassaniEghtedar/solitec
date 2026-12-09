import {notFound} from 'next/navigation';import {Invoice} from '@/components/Cart';
export const metadata={title:'پیش‌فاکتور نمایشی',description:'نسخهٔ قابل چاپ پیش‌فاکتور ثبت‌شده در این مرورگر.'};
export default async function Page({params}:{params:Promise<{id:string}>}){const {id}=await params;if(!/^ST-[A-Z0-9-]{8,45}$/.test(id))notFound();return <section className="shell"><Invoice id={id}/></section>}
