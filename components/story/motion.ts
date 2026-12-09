export const clamp = (n:number,min=0,max=1)=>Math.min(max,Math.max(min,n));
export function ease(a:number,b:number,n:number){const t=clamp((n-a)/(b-a));return t*t*(3-2*t)}
export type Mode='scroll-story'|'assembled-interactive'|'released';
export type Motion={p:number,mode:Mode,yaw:number,pitch:number,zoom:number,returnAt:number,visible:boolean,draw?:()=>void};
export function handWeight(s:Motion){return s.mode==='scroll-story' && s.returnAt>0?ease(s.returnAt-.14,s.returnAt,s.p):1}
export function phase(p:number){return p<.155?0:p<.4?1:p<.65?2:p<.89?3:4}
export const chapters=[
 ['ظرفیت یکسان،','عملکرد متفاوت؟','با اسکرول، یک SSD را لایه‌به‌لایه باز کن و تفاوت را از درون ببین.'],
 ['زیر هیت‌سینک','چه خبر است؟','هیت‌سینک کنار می‌رود. پد حرارتی، گرمای تراشه‌ها را به بدنه منتقل می‌کند.'],
 ['داده کجا','ذخیره می‌شود؟','کنترلر مسیر خواندن و نوشتن را مدیریت می‌کند. NAND خانهٔ داده‌هاست.'],
 ['لایه‌ها چطور','کنار هم می‌نشینند؟','پد روی تراشه‌ها می‌نشیند و هیت‌سینک مسیر انتقال گرما را کامل می‌کند.'],
 ['حالا از هر زاویه','نگاهش کن.','برای چرخاندن بکشید. با ادامهٔ اسکرول دو حافظهٔ هم‌ظرفیت را مقایسه کنید.']
] as const;
