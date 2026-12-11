export function readLocal(key:string):unknown {try{const value=localStorage.getItem('silotec.v1.'+key);return value&&value.length<180000?JSON.parse(value):null}catch{return null}}
export function writeLocal(key:string,value:unknown){try{localStorage.setItem('silotec.v1.'+key,JSON.stringify(value));return true}catch{return false}}
export function removeLocal(key:string){try{localStorage.removeItem('silotec.v1.'+key);return true}catch{return false}}
export function isRecord(value:unknown):value is Record<string,unknown>{return typeof value==='object'&&value!==null&&!Array.isArray(value)}
