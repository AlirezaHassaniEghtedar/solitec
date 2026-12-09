export const numeral=(n:number)=>new Intl.NumberFormat('fa-IR').format(n);
export const money=(n:number)=>numeral(n)+' تومان';
export function normalize(text:string){return text.normalize('NFKC').toLowerCase().replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[\u064b-\u065f\u200c\u200d]/g,'').trim()}
export type Query=Record<string,string|string[]|undefined>;
export function param(query:Query,key:string,limit=120){const value=query[key];return typeof value==='string'?value.slice(0,limit):''}
