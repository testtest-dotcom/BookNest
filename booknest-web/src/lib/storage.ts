import type {Filters,Book} from '../types';
export const defaults:Filters={query:'python',genre:'',sort:'title',available:false};
export function read<T>(key:string,fallback:T):T{try{const v=localStorage.getItem(key);return v?JSON.parse(v) as T:fallback}catch{return fallback}}
export function write<T>(key:string,value:T):void{try{localStorage.setItem(key,JSON.stringify(value))}catch{/* storage unavailable */}}
export function loadWishlist():Book[]{return read<Book[]>('booknest-react-wish',[])}
