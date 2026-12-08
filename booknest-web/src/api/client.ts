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