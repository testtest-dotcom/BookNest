import {useEffect,useMemo,useState} from 'react';
import {BrowserRouter,Navigate,Outlet,Route,Routes,useSearchParams,useLocation} from 'react-router-dom';
import type {Book,Filters,Genre,Sort} from './types';
import {PAGE_SIZE} from './api/books';
import {defaults,loadWishlist,write} from './lib/storage';
import {BookList,FiltersPanel,Header,Footer,Pagination,Wishlist} from './components/Catalog';
import {EmptyState,ErrorBox,Spinner} from './components/Common';
import {LoanForm} from './components/Detail';
import {useBooks} from './hooks/useBooks';
import {useAuth,useTheme} from './app/context';
import {BookPage,FormPage,LoginPage,NotFound} from './pages/BookPages';
interface WishesProps{wishes:Book[];toggle:(b:Book)=>void}
function Layout({wishes}:WishesProps){const {theme,setTheme}=useTheme();return <><Header count={wishes.length}/><main className="page"><label htmlFor="theme">Тема </label><select id="theme" value={theme} onChange={e=>setTheme(e.target.value as typeof theme)}><option value="system">Системная</option><option value="light">Светлая</option><option value="dark">Тёмная</option></select><Outlet/></main><Footer/></>}
function RequireAuth(){const location=useLocation();return useAuth().user?<Outlet/>:<Navigate to="/login" state={{from:location.pathname+location.search}} replace/>}
function RequireLibrarian(){const {user}=useAuth();const location=useLocation();return !user?<Navigate to="/login" state={{from:location.pathname+location.search}} replace/>:user.role==='librarian'?<Outlet/>:<p role="alert">Недостаточно прав</p>}
function CatalogPage({wishes,toggle}:WishesProps){
 const [params,setParams]=useSearchParams();
 const query=params.get('q')??defaults.query,genre=params.get('genre')??'',sort=params.get('sort')??'title',available=params.get('available')==='1';
 const page=Math.max(1,parseInt(params.get('page')??'1',10)||1);
 const filters=useMemo<Filters>(()=>({query,genre:genre as Genre,sort:sort as Sort,available}),[query,genre,sort,available]);
 const {state,retry}=useBooks(filters,page);
 function change(f:Filters,p=1){setParams({q:f.query,genre:f.genre,sort:f.sort,available:f.available?'1':'0',page:String(p)})}
 return <><h1>Каталог книг</h1><div className="catalog-layout"><FiltersPanel filters={filters} onChange={change} onReset={()=>change(defaults)}/><section><h2>Все книги</h2>{state.kind==='loading'?<Spinner text="Загружаем книги…"/>:state.kind==='error'?<ErrorBox message={state.message} onRetry={retry}/>:state.kind==='empty'?<EmptyState text="Ничего не найдено"/>:<><p>Найдено: {state.data.total}</p><BookList items={state.data.items} wishes={wishes} onToggle={toggle}/><Pagination page={page} total={Math.max(1,Math.ceil(state.data.total/PAGE_SIZE))} onPage={p=>change(filters,p)}/></>}</section></div></>
}
export default function App(){
 const [wishes,setWishes]=useState<Book[]>(loadWishlist);
 useEffect(()=>write('booknest-react-wish',wishes),[wishes]);
 function toggle(book:Book){setWishes(old=>old.some(b=>b.id===book.id)?old.filter(b=>b.id!==book.id):[...old,book])}
 const props={wishes,toggle};
 return <BrowserRouter><Routes><Route element={<Layout {...props}/>}><Route index element={<Navigate to="/books" replace/>}/><Route path="books" element={<CatalogPage {...props}/>}/><Route element={<RequireLibrarian/>}><Route path="books/new" element={<FormPage/>}/><Route path="books/:bookId/edit" element={<FormPage/>}/></Route><Route path="books/:bookId" element={<BookPage/>}/><Route path="login" element={<LoginPage/>}/><Route element={<RequireAuth/>}><Route path="loan" element={<LoanForm/>}/><Route path="wishlist" element={<Wishlist items={wishes} onToggle={toggle}/>}/></Route><Route path="*" element={<NotFound/>}/></Route></Routes></BrowserRouter>
}
