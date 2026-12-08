import {useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import {AuthContext,ThemeContext} from './context';
import type {ThemeValue} from './context';
import {read,write} from '../lib/storage';
interface Props{children:ReactNode}
export function Providers({children}:Props){
 const [user,setUser]=useState<string|null>(()=>read('booknest-demo-user',null));
 const [theme,setTheme]=useState<ThemeValue['theme']>(()=>read('booknest-theme','system'));
 useEffect(()=>write('booknest-demo-user',user),[user]);
 useEffect(()=>write('booknest-theme',theme),[theme]);
 return <AuthContext.Provider value={{user,signIn:setUser,signOut:()=>setUser(null)}}><ThemeContext.Provider value={{theme,setTheme}}><div className="theme-shell" data-theme={theme}>{children}</div></ThemeContext.Provider></AuthContext.Provider>
}
