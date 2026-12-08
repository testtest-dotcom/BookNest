import type {Filters,SearchResult,Book,BookDetail} from '../types';
import {backend,json} from './client';
import type {BookValues} from '../features/bookForm/schema';
export interface ServerBook extends BookValues {id:number;author:string;available:boolean}
export interface Page<T>{items:T[];total:number;page:number;size:number}
export interface Author{id:number;name:string}
export const PAGE_SIZE=20;
function map(b:ServerBook):Book{return {id:String(b.id),title:b.title,author:b.author,genre:b.genre,year:b.year,rating:b.rating,available:b.available,cover:null}}
export async function searchBooks(filters:Filters,page:number,signal:AbortSignal):Promise<SearchResult>{
 const params=new URLSearchParams({q:filters.query,sort:filters.sort,available_only:String(filters.available),page:String(page),size:String(PAGE_SIZE)});
 if(filters.genre)params.set('genre',filters.genre);
 const data=await backend<Page<ServerBook>>('/books?'+params,{signal});return {total:data.total,items:data.items.map(map)}
}
export function getServerBook(id:string,signal?:AbortSignal){return backend<ServerBook>('/books/'+encodeURIComponent(id),{signal})}
export async function getBook(id:string,signal:AbortSignal):Promise<BookDetail>{const b=await getServerBook(id,signal);return {title:b.title,author:b.author,year:String(b.year),genre:b.genre,description:b.description,cover:null}}
export function saveBook(values:BookValues,id?:number){return backend<ServerBook>(id?'/books/'+id:'/books',json(id?'PATCH':'POST',values))}
export function listAuthors(signal:AbortSignal){return backend<Page<Author>>('/authors?size=100',{signal})}
