import type {BookDetail,Filters,SearchResult} from '../types';
import {request} from './client';
interface Doc {key:string;title?:string;author_name?:string[];subject?:string[];first_publish_year?:number;ratings_average?:number;ebook_access?:string;cover_i?:number}
interface Response {numFound?:number;docs?:Doc[]}
interface Work {title?:string;authors?:{author:{key:string}}[];subjects?:string[];first_publish_date?:string;description?:string|{value:string};covers?:number[]}
export const PAGE_SIZE=20;
const cover=(id?:number)=>id&&id>0?'https://covers.openlibrary.org/b/id/'+id+'-M.jpg?default=false':null;
export async function searchBooks(filters:Filters,page:number,signal:AbortSignal):Promise<SearchResult>{
  const q=[filters.query.trim()||'fiction',filters.genre?'subject:'+filters.genre:'',filters.available?'ebook_access:public':''].filter(Boolean).join(' ');
  const data=await request<Response>('/search.json',{q,sort:filters.sort==='rating'?'rating':filters.sort==='new'?'new':'title',limit:String(PAGE_SIZE),offset:String((page-1)*PAGE_SIZE),fields:'key,title,author_name,subject,first_publish_year,ratings_average,ebook_access,cover_i'},signal);
  return {total:data.numFound??0,items:(data.docs??[]).filter(b=>/^\/?works\/OL\d+W$/.test(b.key)).map(b=>({id:b.key.startsWith('/')?b.key:'/'+b.key,title:b.title??'Без названия',author:b.author_name?.join(', ')||'Не указан',genre:b.subject?.[0]||'Не указан',year:b.first_publish_year??null,rating:b.ratings_average??null,available:b.ebook_access==='public',cover:cover(b.cover_i)}))};
}
export async function getBook(id:string,signal:AbortSignal):Promise<BookDetail>{
 if(!/^\/works\/OL\d+W$/.test(id))throw new Error('Некорректный ID');
 const work=await request<Work>(id+'.json',{},signal);
 const names=await Promise.all((work.authors??[]).slice(0,3).map(a=>request<{name?:string}>(a.author.key+'.json',{},signal).catch(()=>({name:'Не указан'}))));
 return {title:work.title??'Без названия',author:names.map(a=>a.name).join(', '),year:work.first_publish_date??'Не указан',genre:work.subjects?.[0]??'Не указан',description:typeof work.description==='string'?work.description:work.description?.value??'Описание отсутствует',cover:cover(work.covers?.[0])};
}
