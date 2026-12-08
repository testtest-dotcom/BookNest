export interface User {id:number;email:string;role:'member'|'librarian'}
export interface Tokens {access_token:string;refresh_token:string}
export interface ErrorDetail {loc?: (string|number)[];msg?:string}
export class ApiError extends Error {
 constructor(public status:number,message:string,public details:ErrorDetail[]=[],public requestId=''){super(message)}
}
export function errorMessage(error:unknown):string{return error instanceof ApiError?error.message:'Нет соединения с сервером. Попробуйте снова.'}
export function tokens():Tokens|null{try{return JSON.parse(sessionStorage.getItem('booknest-tokens')||'null') as Tokens|null}catch{return null}}
export function setTokens(value:Tokens|null){if(value)sessionStorage.setItem('booknest-tokens',JSON.stringify(value));else sessionStorage.removeItem('booknest-tokens')}
const base='/api/v1';
let refreshing:Promise<boolean>|null=null;
async function refresh():Promise<boolean>{
 const t=tokens();if(!t)return false;
 try{const response=await fetch(base+'/auth/refresh',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({refresh_token:t.refresh_token})});if(!response.ok)return false;const next=await response.json() as Tokens;if(tokens()?.refresh_token!==t.refresh_token)return false;setTokens(next);return true}catch{return false}
}
export async function backend<T>(path:string,init:RequestInit={},retried=false):Promise<T>{
 const headers=new Headers(init.headers);headers.set('Accept','application/json');
 const t=tokens();if(t)headers.set('Authorization','Bearer '+t.access_token);
 const response=await fetch(base+path,{...init,headers});
 if(response.status===401&&!['/auth/token','/auth/register','/auth/refresh'].includes(path)){
  if(!retried&&t){if(!refreshing)refreshing=refresh().finally(()=>{refreshing=null});if(await refreshing)return backend<T>(path,init,true)}
  setTokens(null);window.dispatchEvent(new Event('booknest-unauthorized'));
 }
 if(!response.ok){const data=await response.json().catch(()=>({})) as {message?:string;details?:ErrorDetail[]};const fallback:Record<number,string>={401:'Требуется вход',403:'Недостаточно прав',404:'Запись не найдена',409:'Конфликт данных',422:'Проверьте введённые значения'};throw new ApiError(response.status,data.message||fallback[response.status]||'Ошибка сервера',Array.isArray(data.details)?data.details:[],response.headers.get('X-Request-ID')||'')}
 if(response.status===204)return undefined as T;
 return await response.json() as T;
}
export function json(method:string,data:unknown):RequestInit{return {method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}}
export async function signIn(email:string,password:string){const result=await backend<Tokens>('/auth/token',{method:'POST',body:new URLSearchParams({username:email,password})});setTokens(result);return backend<User>('/auth/me')}
export async function registerUser(email:string,password:string){return backend<User>('/auth/register',json('POST',{email,password}))}
