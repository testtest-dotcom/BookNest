import {createContext,useContext} from 'react';
export interface AuthValue {user:string|null;signIn:(name:string)=>void;signOut:()=>void}
export interface ThemeValue {theme:'system'|'light'|'dark';setTheme:(theme:ThemeValue['theme'])=>void}
export const AuthContext=createContext<AuthValue|null>(null);
export const ThemeContext=createContext<ThemeValue|null>(null);
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error('AuthProvider missing');return value}
export function useTheme(){const value=useContext(ThemeContext);if(!value)throw new Error('ThemeProvider missing');return value}
