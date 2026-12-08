import {useForm} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {useNavigate} from 'react-router-dom';
import {bookSchema} from './schema';
import type {BookValues} from './schema';
import {FormError,saveDraft} from '../../api/mockBooks';
import type {DraftBook} from '../../api/mockBooks';
import {Button} from '../../components/Common';
interface Props{book?:DraftBook}
const fields: {name:Exclude<keyof BookValues,'genre'|'description'>;label:string;type:string}[]=[
 {name:'title',label:'Название',type:'text'},{name:'author',label:'Автор',type:'text'},
 {name:'year',label:'Год',type:'number'},{name:'pages',label:'Страниц',type:'number'},
 {name:'readPages',label:'Прочитано страниц',type:'number'},{name:'isbn',label:'ISBN',type:'text'}];
export function BookForm({book}:Props){
 const navigate=useNavigate();
 const {register,handleSubmit,setError,formState:{errors,isSubmitting}}=useForm<BookValues>({resolver:zodResolver(bookSchema),defaultValues:book??{title:'',author:'',genre:'fiction',year:2020,pages:100,readPages:0,isbn:'',description:''}});
 async function submit(values:BookValues){
  try{const saved=await saveDraft(values,book?.id);navigate('/books/'+saved.id)}
  catch(e){if(e instanceof FormError){for(const [field,message] of Object.entries(e.fields))setError(field as keyof BookValues,{message})}else setError('root',{message:'Не удалось сохранить книгу'})}
 }
 return <form onSubmit={handleSubmit(submit)} noValidate>{fields.map(f=><div key={f.name}><label htmlFor={f.name}>{f.label}</label><input id={f.name} type={f.type} {...register(f.name)} aria-invalid={!!errors[f.name]} aria-describedby={f.name+'-error'}/><p id={f.name+'-error'} role="alert">{errors[f.name]?.message}</p></div>)}
 <label htmlFor="genre">Жанр</label><select id="genre" {...register('genre')} aria-invalid={!!errors.genre} aria-describedby="genre-error"><option value="fiction">Роман</option><option value="fantasy">Фантастика</option><option value="science">Наука</option><option value="history">История</option><option value="mystery">Детектив</option></select><p id="genre-error" role="alert">{errors.genre?.message}</p>
 <label htmlFor="description">Описание</label><textarea id="description" {...register('description')} aria-invalid={!!errors.description} aria-describedby="description-error"/><p id="description-error" role="alert">{errors.description?.message}</p><p role="alert">{errors.root?.message}</p><Button type="submit" disabled={isSubmitting}>{isSubmitting?'Сохранение…':'Сохранить'}</Button></form>
}
