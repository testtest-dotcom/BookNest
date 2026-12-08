import {useAuth} from '../app/context';
import {Link,NavLink} from 'react-router-dom';
import type {Book,Filters,Genre,Sort} from '../types';
import {Badge,Button,Cover,EmptyState} from './Common';
interface FiltersPanelProps{filters:Filters;onChange:(f:Filters)=>void;onReset:()=>void}
export function FiltersPanel({filters,onChange,onReset}:FiltersPanelProps){
 return <aside className="filter-panel"><h2>Поиск и фильтры</h2><form onSubmit={e=>e.preventDefault()}>
 <label htmlFor="query">Название или автор</label><input id="query" type="search" value={filters.query} onChange={e=>onChange({...filters,query:e.target.value})}/>
 <label htmlFor="genre">Жанр</label><select id="genre" value={filters.genre} onChange={e=>onChange({...filters,genre:e.target.value as Genre})}><option value="">Все жанры</option><option value="fiction">Роман</option><option value="fantasy">Фантастика</option><option value="science">Наука</option><option value="history">История</option><option value="mystery">Детектив</option></select>
 <label htmlFor="sort">Сортировка</label><select id="sort" value={filters.sort} onChange={e=>onChange({...filters,sort:e.target.value as Sort})}><option value="title">Название А–Я</option><option value="new">Сначала новые</option><option value="rating">По рейтингу</option></select>
 <label><input type="checkbox" checked={filters.available} onChange={e=>onChange({...filters,available:e.target.checked})}/> Только доступные онлайн</label><Button onClick={onReset}>Сбросить</Button></form></aside>
}
interface CardProps{book:Book;wished:boolean;onToggle:(b:Book)=>void}
export function BookCard({book,wished,onToggle}:CardProps){return <article className="book-card"><figure><Cover src={book.cover} title={book.title}/></figure><h3>{book.title}</h3><p>{book.author}</p><p>{book.year??'Не указан'} · {book.rating?.toFixed(1)??'Без рейтинга'}</p><Badge>{book.genre}</Badge><Badge>{book.available?'Доступна онлайн':'Нет открытого доступа'}</Badge><Link to={'/books/'+encodeURIComponent(book.id.replace('/works/',''))}>Подробнее</Link><Button onClick={()=>onToggle(book)}>{wished?'Убрать из списка':'Хочу прочитать'}</Button></article>}
interface ListProps{items:Book[];wishes:Book[];onToggle:(b:Book)=>void}
export function BookList({items,wishes,onToggle}:ListProps){return <div className="book-grid">{items.map(book=><BookCard key={book.id} book={book} wished={wishes.some(b=>b.id===book.id)} onToggle={onToggle}/>)}</div>}
interface WishProps{items:Book[];onToggle:(b:Book)=>void}
export function Wishlist({items,onToggle}:WishProps){return <section id="wishlist"><h2>Мой список <Badge>{items.length}</Badge></h2>{items.length?<ul>{items.map(b=><li key={b.id}>{b.title} <Button onClick={()=>onToggle(b)}>Убрать</Button></li>)}</ul>:<EmptyState text="Список пока пуст."/>}</section>}
interface PaginationProps{page:number;total:number;onPage:(p:number)=>void}
export function Pagination({page,total,onPage}:PaginationProps){return <nav aria-label="Страницы каталога"><Button disabled={page<=1} onClick={()=>onPage(page-1)}>Назад</Button> Страница {page} из {total} <Button disabled={page>=total} onClick={()=>onPage(page+1)}>Вперёд</Button></nav>}
interface HeaderProps{count:number}
export function Header({count}:HeaderProps){const {user}=useAuth();return <header className="site-header"><Link className="brand" to="/books">BookNest</Link><nav><NavLink to="/books" end>Каталог</NavLink>{user?.role==='librarian'&&<NavLink to="/books/new">Добавить книгу</NavLink>}<NavLink to="/wishlist">Мой список {count}</NavLink><NavLink to="/login">Вход</NavLink><NavLink to="/loan">Выдача</NavLink></nav></header>}
export function Footer(){return <footer className="site-footer">BookNest · Учебный проект · 2026</footer>}
