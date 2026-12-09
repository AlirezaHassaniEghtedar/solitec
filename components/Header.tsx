'use client';
import Link from 'next/link';
import {useState} from 'react';
import {usePathname} from 'next/navigation';
import {Icon} from './Icons';
const links=[['/','خانه'],['/compare','مقایسه'],['/advisor','مشاور انتخاب'],['/academy','آکادمی'],['/business','خرید سازمانی']];
export function Brand(){return <Link href="/" className="brand" aria-label="سیلوتک، خانه"><span className="brandmark" aria-hidden="true"><i/><i/><i/></span><strong>سیلوتک</strong><span lang="en" className="brand-en">Silotec</span></Link>}
export default function Header(){const path=usePathname();const [open,setOpen]=useState(false);
return <header className="topbar"><div className="navwrap"><Brand/><nav aria-label="منوی اصلی" className={open?'navlinks open':'navlinks'}>{links.map(([url,title])=><Link key={url} href={url} aria-current={path===url?'page':undefined} onClick={()=>setOpen(false)}>{title}</Link>)}</nav><div className="nav-actions"><Link className="shoplink" href="/shop" aria-label="رفتن به فروشگاه">فروشگاه</Link><Link href="/cart" aria-label="سبد خرید" className="iconbtn"><Icon name="bag"/></Link><button aria-label={open?'بستن منو':'باز کردن منو'} aria-expanded={open} className="iconbtn mobilemenu" onClick={()=>setOpen(!open)}><Icon name={open?'close':'menu'}/></button></div></div></header>}
