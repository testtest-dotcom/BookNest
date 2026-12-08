import {useState} from 'react';
import {registerUser,errorMessage} from '../api/client';
import {Link,useParams,useNavigate} from 'react-router-dom';
import {BookForm} from '../features/bookForm/BookForm';
import {getDraft} from '../api/mockBooks';
import {Detail} from '../components/Detail';
import {useAuth} from '../app/context';
import {Button} from '../components/Common';
export function NotFound(){return <section><h1>404 — страница не найдена</h1><Link to="/books">Каталог</Link></section>}
export function BookPage(){const {bookId=''}=useParams();const draft=getDraft(bookId);return draft?<article><h1>{draft.title}</h1><p>{draft.author} · {draft.year}</p><p>{draft.description}</p><Link to={'/books/'+draft.id+'/edit'}>Редактировать</Link></article>:/^OL\d+W$/.test(bookId)?<Detail key={bookId} id={'/works/'+bookId}/>:<NotFound/>}
export function FormPage(){const {bookId}=useParams();const book=bookId?getDraft(bookId):undefined;return bookId&&!book?<NotFound/>:<section><h1>{book?'Редактирование':'Добавление книги'}</h1><BookForm key={book?.id??'new'} book={book}/></section>}
export function LoginPage(){const {user,signIn,signOut}=useAuth();const navigate=useNavigate();const [error,setError]=useState(''),[busy,setBusy]=useState(false),[register,setRegister]=useState(false);return <section><h1>{register?'Регистрация':'Вход'}</h1>{user?<><p>{user.email} · {user.role}</p><Button onClick={signOut}>Выйти</Button></>:<form onSubmit={async e=>{e.preventDefault();const data=new FormData(e.currentTarget);const email=String(data.get('email')),password=String(data.get('password'));setBusy(true);setError('');try{if(register)await registerUser(email,password);await signIn(email,password);navigate('/books')}catch(err){setError(errorMessage(err))}finally{setBusy(false)}}}><label htmlFor="email">Электронная почта</label><input id="email" name="email" type="email" required/><label htmlFor="password">Пароль</label><input id="password" name="password" type="password" minLength={8} required/><p role="alert">{error}</p><Button type="submit" disabled={busy}>{register?'Зарегистрироваться':'Войти'}</Button><Button onClick={()=>setRegister(v=>!v)}>{register?'Уже есть аккаунт':'Создать аккаунт'}</Button></form>}</section>}
