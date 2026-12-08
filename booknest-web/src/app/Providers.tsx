import {useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import {AuthContext,ThemeContext} from './context';
import type {ThemeValue} from './context';
import {backend,signIn,setTokens,tokens} from '../api/client';
import type {User} from '../api/client';
import {read,write} from '../lib/storage';
interface Props{children:ReactNode}
export function Providers({children}:Props){
 const [user,setUser]=useState<User|null>(null);
 const [theme,setTheme]=useState<ThemeValue['theme']>(()=>read('booknest-theme','system'));
 useEffect(()=>{let alive=true;const clear=()=>setUser(null);window.addEventListener('booknest-unauthorized',clear);if(tokens())backend<User>('/auth/me').then(u=>{if(alive)setUser(u)}).catch(()=>{if(alive)setTokens(null)});return()=>{alive=false;window.removeEventListener('booknest-unauthorized',clear)}},[]);
 useEffect(()=>write('booknest-theme',theme),[theme]);
 return <AuthContext.Provider value={{user,signIn:async(email,password)=>setUser(await signIn(email,password)),signOut:()=>{setTokens(null);setUser(null)}}}><ThemeContext.Provider value={{theme,setTheme}}><div className="theme-shell" data-theme={theme}>{children}</div></ThemeContext.Provider></AuthContext.Provider>
}
