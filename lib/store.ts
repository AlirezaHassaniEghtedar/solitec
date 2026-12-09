import {numeral} from './format.ts';
import type {Candidate,Need} from './recommend';
export const categoryNames:Record<string,string>={ssd:'حافظهٔ SSD',hdd:'هارددیسک',ram:'رم کامپیوتر',usb:'فلش USB',card:'کارت حافظه'};
type Variant=[gb:number,price:number,stock:number];
type Source={slug:string,model:string,name:string,category:keyof typeof categoryNames,summary:string,usage:string,interface:string,uses:Need[],form:string,detail:[string,string],variants:Variant[]};
const catalog:Source[]=[
 {slug:'ridge-n4',model:'Ridge N4',name:'ریج N4',category:'ssd',summary:'حافظهٔ NVMe برای فضای کار پروژه‌های تدوین.',usage:'فضای کار تدوین و جابه‌جایی فایل‌های حجیم',interface:'PCIe 4.0 ×4',uses:['creator','office'],form:'M.2 2280',detail:['خنک‌کاری','هیت‌سینک و پد حرارتی'],variants:[[1000,7250000,5],[2000,12850000,3]]},
 {slug:'line-s2',model:'Line S2',name:'لاین S2',category:'ssd',summary:'ارتقای سیستم روزمره با درگاه SATA.',usage:'راه‌اندازی سیستم و اجرای برنامه‌های روزمره',interface:'SATA III',uses:['home','office'],form:'۲٫۵ اینچ',detail:['خنک‌کاری','بدنهٔ فلزی بدون هیت‌سینک مجزا'],variants:[[1000,4750000,8],[512,2890000,6]]},
 {slug:'ridge-n3',model:'Ridge N3',name:'ریج N3',category:'ssd',summary:'برد باریک M.2 برای سیستم دارای سوکت NVMe.',usage:'نصب سیستم‌عامل و برنامه‌های کاری',interface:'PCIe 3.0 ×4',uses:['home','office'],form:'M.2 2280',detail:['خنک‌کاری','پخش‌کنندهٔ حرارتی نازک'],variants:[[512,3650000,4],[1000,4980000,0]]},
 {slug:'vault-d',model:'Vault D',name:'ولت D',category:'hdd',summary:'دیسک رومیزی برای آرشیو پروژه‌های تمام‌شده.',usage:'آرشیو فایل‌های حجیم روی سیستم ثابت',interface:'SATA III',uses:['creator','office'],form:'۳٫۵ اینچ',detail:['سرعت چرخش','۵۴۰۰ دور در دقیقه'],variants:[[4000,8950000,3]]},
 {slug:'vault-p',model:'Vault P',name:'ولت P',category:'hdd',summary:'هارد قابل‌حمل برای نسخهٔ پشتیبان.',usage:'بردن نسخهٔ دوم فایل‌ها به محل جداگانه',interface:'USB 3.2 Gen 1',uses:['home','office'],form:'اکسترنال ۲٫۵ اینچ',detail:['تغذیه','از کابل USB'],variants:[[2000,6750000,4]]},
 {slug:'bank-d4',model:'Bank D4',name:'بنک D4',category:'ram',summary:'ماژول حافظهٔ رومیزی برای چندکارگی.',usage:'اجرای هم‌زمان نرم‌افزارهای روزمره',interface:'DDR4 DIMM',uses:['home','office'],form:'DIMM رومیزی',detail:['نرخ انتقال','3200 MT/s'],variants:[[16,2260000,7],[32,4180000,3]]},
 {slug:'bank-s4',model:'Bank S4',name:'بنک S4',category:'ram',summary:'ماژول کوتاه برای لپ‌تاپ دارای اسلات رم.',usage:'افزایش حافظهٔ کاری یک لپ‌تاپ سازگار',interface:'DDR4 SO-DIMM',uses:['home','creator','office'],form:'SO-DIMM لپ‌تاپ',detail:['نرخ انتقال','3200 MT/s'],variants:[[16,2420000,5]]},
 {slug:'bank-d5',model:'Bank D5',name:'بنک D5',category:'ram',summary:'ماژول رومیزی برای پروژه‌های چندلایه.',usage:'ویرایش و چندکارگی در سیستم DDR5',interface:'DDR5 DIMM',uses:['creator','office'],form:'DIMM رومیزی',detail:['نرخ انتقال','5600 MT/s'],variants:[[32,5650000,0]]},
 {slug:'port-a',model:'Port A',name:'پورت A',category:'usb',summary:'فلش فلزی برای انتقال پوشه‌های روزمره.',usage:'انتقال فایل بین رایانه‌های دارای USB-A',interface:'USB-A',uses:['home','office'],form:'فلش کشویی',detail:['گذرگاه','USB 3.2 Gen 1'],variants:[[64,425000,12],[128,710000,8]]},
 {slug:'port-c',model:'Port C',name:'پورت C',category:'usb',summary:'فلش جمع‌وجور برای دستگاه دارای USB-C.',usage:'همراه داشتن اسناد و فایل‌های پروژه',interface:'USB-C',uses:['home','creator','office'],form:'فلش با درپوش',detail:['گذرگاه','USB 3.2 Gen 1'],variants:[[256,1350000,6]]},
 {slug:'frame-sd',model:'Frame SD',name:'فریم SD',category:'card',summary:'کارت SD برای دوربین با شکاف تمام‌اندازه.',usage:'ثبت عکس روی دوربین سازگار با SDXC',interface:'SDXC UHS-I',uses:['creator','home'],form:'SD تمام‌اندازه',detail:['ردهٔ ویدئو','V30'],variants:[[128,1370000,6],[256,2350000,2]]},
 {slug:'frame-micro',model:'Frame Micro',name:'فریم Micro',category:'card',summary:'کارت کوچک برای شکاف microSDXC.',usage:'ذخیرهٔ تصویر در دستگاه‌های کوچک',interface:'microSDXC UHS-I',uses:['home','creator'],form:'microSD',detail:['ردهٔ ویدئو','V10'],variants:[[64,530000,8],[128,950000,5]]}
];
function capacity(gb:number){return gb>=1000?numeral(gb/1000)+' ترابایت':numeral(gb)+' گیگابایت'}
export const items=catalog.map(p=>{const offers:Candidate[]=p.variants.map(([gb,price,stock])=>({sku:p.slug.toUpperCase()+'-'+gb,slug:p.slug,name:p.name,capacity:capacity(gb),price,stock,gb,uses:p.uses,interface:p.interface}));
 const specs:Record<string,string>={'فرم‌فاکتور':p.form,'رابط':p.interface,[p.detail[0]]:p.detail[1]};
 return {slug:p.slug,name:p.name,category:p.category,aliases:p.model+' '+p.category,interface:p.interface,usage:p.usage,summary:p.summary,specs,image:'/catalog/'+p.slug+'.webp',offers}});
export const featured=items.slice(0,2).map(item=>({item,offer:item.offers[0]}));
export const sampleCompare='/compare?cat=ssd&a='+featured[0].offer.sku+'&b='+featured[1].offer.sku;
export const allOffers=items.flatMap(i=>i.offers);
