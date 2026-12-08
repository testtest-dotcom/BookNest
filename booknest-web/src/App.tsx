import {useEffect,useState} from 'react';
import type {Book,Filters} from './types';
import {PAGE_SIZE} from './api/books';
import {defaults,loadWishlist,read,write} from './lib/storage';
import {BookList,FiltersPanel,Header,Footer,Pagination,Wishlist} from './components/Catalog';
import {EmptyState,ErrorBox,Spinner} from './components/Common';
import {Detail,LoanForm} from './components/Detail';
import {useBooks} from './hooks/useBooks';
import {useTheme} from './app/context';
export default function App(){
 const [filters,setFilters]=useState<Filters>(()=>({...defaults,...read<Partial<Filters>>('booknest-react-filters',{})}));
 const [page,setPage]=useState(1),[wishes,setWishes]=useState<Book[]>(loadWishlist);
 const params=new URLSearchParams(window.location.search),bookId=params.get('book'),loan=params.has('loan');
 const {state,retry}=useBooks(filters,page,!bookId&&!loan);
 const {theme,setTheme}=useTheme();
 useEffect(()=>write('booknest-react-wish',wishes),[wishes]);
 useEffect(()=>write('booknest-react-filters',filters),[filters]);
 function change(next:Filters){setPage(1);setFilters(next)}
 function toggle(book:Book){setWishes(old=>old.some(b=>b.id===book.id)?old.filter(b=>b.id!==book.id):[...old,book])}
 return <><Header count={wishes.length}/><div className="page"><label htmlFor="theme">Тема </label><select id="theme" value={theme} onChange={e=>setTheme(e.target.value as typeof theme)}><option value="system">Системная</option><option value="light">Светлая</option><option value="dark">Тёмная</option></select></div>{bookId?<Detail id={bookId}/>:loan?<LoanForm/>:<main className="page"><h1>Каталог книг</h1><p>Откройте новую книгу и сохраните интересные произведения.</p><div className="catalog-layout"><FiltersPanel filters={filters} onChange={change} onReset={()=>change({...defaults})}/><section><h2>Все книги</h2>{state.kind==='loading'?<Spinner text="Загружаем книги…"/>:state.kind==='error'?<ErrorBox message={state.message} onRetry={retry}/>:state.kind==='empty'?<EmptyState text="Ничего не найдено. Попробуйте другой запрос."/>:<><p role="status">Найдено: {state.data.total}</p><BookList items={state.data.items} wishes={wishes} onToggle={toggle}/><Pagination page={page} total={Math.max(1,Math.ceil(state.data.total/PAGE_SIZE))} onPage={setPage}/></>}<Wishlist items={wishes} onToggle={toggle}/></section></div></main>}<Footer/></>
}
