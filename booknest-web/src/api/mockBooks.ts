import type {BookValues} from '../features/bookForm/schema';
import {read,write} from '../lib/storage';
export interface DraftBook extends BookValues{id:string}
export class FormError extends Error{
 constructor(public status:number,public fields:Partial<Record<keyof BookValues,string>>){super('Ошибка сохранения '+status)}
}
export function getDraft(id:string){return read<DraftBook[]>('booknest-drafts',[]).find(b=>b.id===id)}
export function listDrafts(){return read<DraftBook[]>('booknest-drafts',[])}
export async function saveDraft(values:BookValues,id?:string):Promise<DraftBook>{
 await new Promise(resolve=>setTimeout(resolve,300));
 const all=listDrafts();
 if(all.some(b=>b.isbn===values.isbn&&b.id!==id))throw new FormError(409,{isbn:'ISBN уже существует'});
 if(values.title.toLowerCase()==='test422')throw new FormError(422,{title:'Название отклонено тестовым API'});
 const book={...values,id:id??crypto.randomUUID()};
 write('booknest-drafts',[...all.filter(b=>b.id!==book.id),book]);return book;
}
