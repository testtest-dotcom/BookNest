export type Genre = '' | 'fiction' | 'fantasy' | 'science' | 'history' | 'mystery';
export type Sort = 'title' | 'new' | 'rating';
export interface Filters {query:string;genre:Genre;sort:Sort;available:boolean}
export interface Book {id:string;title:string;author:string;genre:string;year:number|null;rating:number|null;available:boolean;cover:string|null}
export interface SearchResult {items:Book[];total:number}
export interface BookDetail {title:string;author:string;year:string;genre:string;description:string;cover:string|null}
export type LoadState<T> = {kind:'loading'}|{kind:'empty'}|{kind:'error';message:string}|{kind:'success';data:T};
