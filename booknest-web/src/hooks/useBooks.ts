import {useEffect,useState} from 'react';
import type {Filters,LoadState,SearchResult} from '../types';
import {searchBooks} from '../api/books';
import {errorMessage} from '../api/client';
import {useDebounce} from './useDebounce';
export function useBooks(filters:Filters,page:number,enabled=true){
 const delayed=useDebounce(filters);
 const [attempt,setAttempt]=useState(0);
 const [result,setResult]=useState<{key:string;state:LoadState<SearchResult>}|null>(null);
 const key=JSON.stringify([filters,page,attempt]);
 const settled=delayed===filters;
 useEffect(()=>{
   if(!enabled||!settled)return;
   const controller=new AbortController();
   searchBooks(delayed,page,controller.signal).then(data=>{
     if(!controller.signal.aborted)setResult({key,state:data.items.length?{kind:'success',data}:{kind:'empty'}});
   }).catch((error:unknown)=>{
     if(!controller.signal.aborted)setResult({key,state:{kind:'error',message:errorMessage(error)}});
   });
   return()=>controller.abort();
 },[delayed,page,key,settled,enabled]);
 const state:LoadState<SearchResult>=settled&&result?.key===key?result.state:{kind:'loading'};
 return {state,retry:()=>setAttempt(n=>n+1)};
}
