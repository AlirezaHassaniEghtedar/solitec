import {isRecord} from './local.ts';
export type CartLine={sku:string,qty:number};
export type Offer={sku:string,slug:string,name:string,capacity:string,price:number,stock:number};
export type BillLine=Omit<Offer,'slug'|'stock'>&{qty:number};
export type Bill={id:string,issued:string,lines:BillLine[]};
export function cleanCart(raw:unknown,offers:Offer[]):CartLine[]{if(!Array.isArray(raw))return [];
 const amounts=new Map<string,number>();for(const row of raw.slice(0,200)){if(!isRecord(row)||typeof row.sku!=='string'||typeof row.qty!=='number'||!Number.isSafeInteger(row.qty)||row.qty<1)continue;
 const found=offers.find(v=>v.sku===row.sku);if(found&&found.stock>0)amounts.set(row.sku,Math.min((amounts.get(row.sku)||0)+row.qty,found.stock))}
 return Array.from(amounts,([sku,qty])=>({sku,qty}))}
export function issueBill(cart:CartLine[],offers:Offer[],id:string,issued:string):Bill{const lines=cleanCart(cart,offers).map(({sku,qty})=>{const {name,capacity,price}=offers.find(x=>x.sku===sku)!;return {sku,name,capacity,price,qty}});return {id,issued,lines}}
export function validBill(val:unknown):val is Bill{
 if(!isRecord(val)||typeof val.id!=='string'||!/^ST-[A-Z0-9-]{8,45}$/.test(val.id)||typeof val.issued!=='string'||!Number.isFinite(Date.parse(val.issued))||!Array.isArray(val.lines)||val.lines.length===0||val.lines.length>120)return false;
 return val.lines.every(l=>isRecord(l)&&['name','sku','capacity'].every(k=>typeof l[k]==='string'&&(l[k] as string).length<=150)&&typeof l.qty==='number'&&Number.isSafeInteger(l.qty)&&l.qty>0&&l.qty<=10000&&typeof l.price==='number'&&Number.isSafeInteger(l.price)&&l.price>0&&l.price<=1e11)
}
export const billTotal=(b:Bill)=>b.lines.reduce((sum,l)=>sum+l.price*l.qty,0);
