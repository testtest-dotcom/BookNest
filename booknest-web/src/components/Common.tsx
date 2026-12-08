import type {ButtonHTMLAttributes,ReactNode} from 'react';
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>{children:ReactNode}
export function Button({children,type='button',...props}:ButtonProps){return <button type={type} {...props}>{children}</button>}
interface BadgeProps{children:ReactNode}
export function Badge({children}:BadgeProps){return <span className="badge">{children}</span>}
interface SpinnerProps{text:string}
export function Spinner({text}:SpinnerProps){return <p className="notice" role="status">{text}</p>}
interface EmptyStateProps{text:string}
export function EmptyState({text}:EmptyStateProps){return <p className="notice" role="status">{text}</p>}
interface ErrorBoxProps{message:string;onRetry:()=>void}
export function ErrorBox({message,onRetry}:ErrorBoxProps){return <div className="notice" role="alert"><p>{message}</p><Button onClick={onRetry}>Повторить</Button></div>}
interface CoverProps{src:string|null;title:string}
export function Cover({src,title}:CoverProps){return <img src={src||'/assets/cover.svg'} alt={'Обложка: '+title} loading="lazy" onError={e=>{if(!e.currentTarget.src.endsWith('/assets/cover.svg'))e.currentTarget.src='/assets/cover.svg'}}/>}
