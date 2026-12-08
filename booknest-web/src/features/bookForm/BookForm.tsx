import {useEffect,useState} from 'react';
import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {useNavigate} from 'react-router-dom';
import {bookSchema} from './schema';
import type {BookValues} from './schema';
import {listAuthors,saveBook} from '../../api/books';
import type {Author,ServerBook} from '../../api/books';
import {ApiError,errorMessage} from '../../api/client';
import {Button,Spinner,ErrorBox,EmptyState} from '../../components/Common';
const fields: {name:'title'|'isbn'|'year'|'copies'|'rating';label:string;type:string}[]=[{name:'title',label:'Название',type:'text'},{name:'isbn',label:'ISBN',type:'text'},{name:'year',label:'Год',type:'number'},{name:'copies',label:'Экземпляры',type:'number'},{name:'rating',label:'Рейтинг',type:'number'}];
export function BookForm({book}:{book?:ServerBook}){
 const navigate=useNavigate();
 const [authors,setAuthors]=useState<Author[]|null>(null),[failure,setFailure]=useState(''),[attempt,setAttempt]=useState(0);
 useEffect(()=>{const c=new AbortController();listAuthors(c.signal).then(x=>{if(!c.signal.aborted)setAuthors(x.items)}).catch(e=>{if(!c.signal.aborted)setFailure(errorMessage(e))});return()=>c.abort()},[attempt]);
 const {register,handleSubmit,setError,formState:{errors,isSubmitting}}=useForm<BookValues>({resolver:zodResolver(bookSchema),defaultValues:book??{title:'',author_id:0,isbn:'',genre:'fiction',year:2020,copies:1,rating:0,description:''}});
 async function submit(values:BookValues){try{const saved=await saveBook(values,book?.id);navigate('/books/'+saved.id)}catch(e){if(e instanceof ApiError&&e.status===409)setError('isbn',{message:e.message});else if(e instanceof ApiError&&e.status===422&&e.details.length){for(const d of e.details){const name=d.loc?.at(-1);if(typeof name==='string'&&name in bookSchema.shape)setError(name as keyof BookValues,{message:d.msg||e.message});else setError('root',{message:e.message})}}else setError('root',{message:errorMessage(e)})}}
 if(failure)return <ErrorBox message={failure} onRetry={()=>{setFailure('');setAttempt(n=>n+1)}}/>;
 if(authors===null)return <Spinner text="Загружаем авторов…"/>;
 if(!authors.length)return <EmptyState text="Сначала добавьте автора через API."/>;
 return <form onSubmit={handleSubmit(submit)} noValidate>{fields.map(f=><div key={f.name}><label htmlFor={f.name}>{f.label}</label><input id={f.name} type={f.type} step={f.name==='rating'?'0.1':undefined} {...register(f.name)} aria-invalid={!!errors[f.name]}/><p role="alert">{errors[f.name]?.message}</p></div>)}<label htmlFor="author_id">Автор</label><select id="author_id" {...register('author_id')}><option value="0">Выберите автора</option>{authors.map(a=><option key={a.id} value={a.id}>{a.name}</option>)}</select><p role="alert">{errors.author_id?.message}</p><label htmlFor="genre">Жанр</label><select id="genre" {...register('genre')}><option value="fiction">Роман</option><option value="fantasy">Фантастика</option><option value="science">Наука</option><option value="history">История</option><option value="mystery">Детектив</option></select><p role="alert">{errors.genre?.message}</p><label htmlFor="description">Описание</label><textarea id="description" {...register('description')}/><p role="alert">{errors.description?.message}</p><p role="alert">{errors.root?.message}</p><Button type="submit" disabled={isSubmitting}>{isSubmitting?'Сохранение…':'Сохранить'}</Button></form>
}
