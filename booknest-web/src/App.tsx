import {useEffect,useState} from 'react';
import type {Book,Filters,LoadState,SearchResult} from './types';
import {PAGE_SIZE,searchBooks} from './api/books';
import {errorMessage} from './api/client';
import {defaults,loadWishlist,read,write} from './lib/storage';
import {BookList,FiltersPanel,Header,Footer,Pagination,Wishlist} from './components/Catalog';
import {EmptyState,ErrorBox,Spinner} from './components/Common';
import {Detail,LoanForm} from './components/Detail';
export default function App(){
 const [filters,setFilters]=useState<Filters>(()=>({...defaults,...read<Partial<Filters>>('booknest-react-filters',{})}));
 const [page,setPage]=useState(1),[attempt,setAttempt]=useState(0),[wishes,setWishes]=useState<Book[]>(loadWishlist);
 const [state,setState]=useState<LoadState<SearchResult>>({kind:'loading'});
 const params=new URLSearchParams(window.location.search),bookId=params.get('book'),loan=params.has('loan');
 useEffect(()=>write('booknest-react-wish',wishes),[wishes]);
 useEffect(()=>{if(bookId||loan)return;write('booknest-react-filters',filters);const c=new AbortController();const timer=window.setTimeout(()=>{searchBooks(filters,page,c.signal).then(data=>{if(!c.signal.aborted)setState(data.items.length?{kind:'success',data}:{kind:'empty'})}).catch((e:unknown)=>{if(!c.signal.aborted)setState({kind:'error',message:errorMessage(e)})})},350);return()=>{clearTimeout(timer);c.abort()}},[filters,page,attempt,bookId,loan]);
 function change(next:Filters){setState({kind:'loading'});setPage(1);setFilters(next)}
 function toggle(book:Book){setWishes(old=>old.some(b=>b.id===book.id)?old.filter(b=>b.id!==book.id):[...old,book])}
 return <><Header count={wishes.length}/>{bookId?<Detail id={bookId}/>:loan?<LoanForm/>:<main className="page"><h1>Каталог книг</h1><p>Откройте новую книгу и сохраните интересные произведения.</p><div className="catalog-layout"><FiltersPanel filters={filters} onChange={change} onReset={()=>change({...defaults})}/><section><h2>Все книги</h2>{state.kind==='loading'?<Spinner text="Загружаем книги…"/>:state.kind==='error'?<ErrorBox message={state.message} onRetry={()=>{setState({kind:'loading'});setAttempt(n=>n+1)}}/>:state.kind==='empty'?<EmptyState text="Ничего не найдено. Попробуйте другой запрос."/>:<><p role="status">Найдено: {state.data.total}</p><BookList items={state.data.items} wishes={wishes} onToggle={toggle}/><Pagination page={page} total={Math.max(1,Math.ceil(state.data.total/PAGE_SIZE))} onPage={p=>{setState({kind:'loading'});setPage(p)}}/></>}<Wishlist items={wishes} onToggle={toggle}/></section></div></main>}<Footer/></>
}
