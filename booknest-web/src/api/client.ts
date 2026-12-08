export class ApiError extends Error {
  constructor(public status:number){super('HTTP '+status)}
}
export async function request<T>(path:string,params:Record<string,string>,signal:AbortSignal):Promise<T>{
  const url=new URL(path,'https://openlibrary.org');
  url.search=new URLSearchParams(params).toString();
  const response=await fetch(url,{signal,headers:{Accept:'application/json'}});
  if(!response.ok)throw new ApiError(response.status);
  return await response.json() as T;
}
export function errorMessage(error:unknown):string {
  return error instanceof ApiError ? 'Ошибка сервера: '+error.status : 'Нет соединения с сетью или запрос заблокирован.';
}
export interface User {id:number;email:string;role:'member'|'librarian'}
export interface Tokens {access_token:string;refresh_token:string}
export function tokens():Tokens|null{try{return JSON.parse(sessionStorage.getItem('booknest-tokens')||'null') as Tokens|null}catch{return null}}
export function setTokens(value:Tokens|null){if(value)sessionStorage.setItem('booknest-tokens',JSON.stringify(value));else sessionStorage.removeItem('booknest-tokens')}
export async function backend<T>(path:string,init:RequestInit={}):Promise<T>{
 const headers=new Headers(init.headers);headers.set('Accept','application/json');
 const token=tokens();if(token)headers.set('Authorization','Bearer '+token.access_token);
 const response=await fetch('/api/v1'+path,{...init,headers});
 if(!response.ok){if(response.status===401&&!path.startsWith('/auth/')){setTokens(null);window.dispatchEvent(new Event('booknest-unauthorized'))}throw new ApiError(response.status)}
 if(response.status===204)return undefined as T;
 return await response.json() as T
}
export async function signIn(email:string,password:string){const result=await backend<Tokens>('/auth/token',{method:'POST',body:new URLSearchParams({username:email,password})});setTokens(result);return backend<User>('/auth/me')}
export async function registerUser(email:string,password:string){return backend<User>('/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})})}
