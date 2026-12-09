import type {Offer} from './orders';
export const needs={home:'کار خانگی و روزمره',creator:'تولید محتوا',office:'خرید سازمانی'} as const;
export type Need=keyof typeof needs;
export type Candidate=Offer&{interface:string,uses:Need[],gb:number};
export type Criteria={use:Need,interface:string,budget:number,gb:number};
export function recommend(candidates:Candidate[],c:Criteria){if(!c.interface||!Number.isFinite(c.budget)||!Number.isFinite(c.gb)||c.budget<=0||c.gb<=0)return [];
 return candidates.filter(x=>x.interface===c.interface&&x.stock>0&&x.uses.includes(c.use)&&x.price<=c.budget&&x.gb>=c.gb).sort((a,b)=>a.price-b.price||a.gb-b.gb).slice(0,3)}
