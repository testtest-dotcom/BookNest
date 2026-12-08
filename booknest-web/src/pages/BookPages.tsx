import {Link,useParams,useNavigate} from 'react-router-dom';
import {BookForm} from '../features/bookForm/BookForm';
import {getDraft} from '../api/mockBooks';
import {Detail} from '../components/Detail';
import {useAuth} from '../app/context';
import {Button} from '../components/Common';
export function NotFound(){return <section><h1>404 — страница не найдена</h1><Link to="/books">Каталог</Link></section>}
export function BookPage(){const {bookId=''}=useParams();const draft=getDraft(bookId);return draft?<article><h1>{draft.title}</h1><p>{draft.author} · {draft.year}</p><p>{draft.description}</p><Link to={'/books/'+draft.id+'/edit'}>Редактировать</Link></article>:/^OL\d+W$/.test(bookId)?<Detail key={bookId} id={'/works/'+bookId}/>:<NotFound/>}
export function FormPage(){const {bookId}=useParams();const book=bookId?getDraft(bookId):undefined;return bookId&&!book?<NotFound/>:<section><h1>{book?'Редактирование':'Добавление книги'}</h1><BookForm key={book?.id??'new'} book={book}/></section>}
export function LoginPage(){const {user,signIn,signOut}=useAuth();const navigate=useNavigate();return <section><h1>Вход (учебная заглушка)</h1>{user?<><p>{user}</p><Button onClick={signOut}>Выйти</Button></>:<form onSubmit={e=>{e.preventDefault();const value=new FormData(e.currentTarget).get('name');if(typeof value==='string'&&value.trim()){signIn(value.trim());navigate('/wishlist')}}}><label htmlFor="name">Имя</label><input id="name" name="name" required/><Button type="submit">Войти</Button></form>}</section>}
