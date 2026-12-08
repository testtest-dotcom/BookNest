import {useEffect,useState} from 'react';
import {getBook} from '../api/books';
import {errorMessage} from '../api/client';
import type {BookDetail,LoadState} from '../types';
import {Badge,Button,Cover,EmptyState,ErrorBox,Spinner} from './Common';
interface DetailProps{id:string}
export function Detail({id}:DetailProps){
 const [state,setState]=useState<LoadState<BookDetail>>({kind:'loading'});
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{const c=new AbortController();getBook(id,c.signal).then(data=>{if(!c.signal.aborted)setState({kind:'success',data})}).catch((e:unknown)=>{if(!c.signal.aborted)setState({kind:'error',message:errorMessage(e)})});return()=>c.abort()},[id,attempt]);
 return <main className="page"><a href="/">← Каталог</a>{state.kind==='loading'?<Spinner text="Загружаем книгу…"/>:state.kind==='error'?<ErrorBox message={state.message} onRetry={()=>{setState({kind:'loading'});setAttempt(n=>n+1)}}/>:state.kind==='empty'?<EmptyState text="Книга не найдена"/>:<article><h1>{state.data.title}</h1><Cover src={state.data.cover} title={state.data.title}/><p>{state.data.author} · {state.data.year}</p><Badge>{state.data.genre}</Badge><p>{state.data.description}</p></article>}</main>
}
export function LoanForm(){const [message,setMessage]=useState('');return <main className="page"><h1>Заявка на выдачу</h1><form onSubmit={e=>{e.preventDefault();setMessage('Заявка принята локально.')}}><label htmlFor="reader">Имя</label><input id="reader" required/><label htmlFor="email">Почта</label><input id="email" type="email" required/><label htmlFor="book">Книга</label><input id="book" required/><label htmlFor="days">Срок, дней</label><input id="days" type="number" min="1" max="30" required/><Button type="submit">Отправить заявку</Button><p role="status">{message}</p></form></main>}
