import{useState,useEffect,useCallback}from'react';
const BASE=import.meta.env.VITE_API||'http://localhost:4000';
export const session={get:()=>JSON.parse(localStorage.getItem('s')||'null'),set:v=>localStorage.setItem('s',JSON.stringify(v)),clear:()=>localStorage.removeItem('s')};
export async function api(path,{method,body}={}){const s=session.get();
 const r=await fetch(BASE+'/api'+path,{method:method||(body?'POST':'GET'),headers:{'Content-Type':'application/json',...(s&&{Authorization:'Bearer '+s.token})},body:body&&JSON.stringify(body)});
 const d=await r.json().catch(()=>({}));if(r.status===401&&path!=='/login'){session.clear();location.href='/login'}if(!r.ok)throw new Error(d.error||'Something went wrong');return d}
export function useApi(path){const[data,setData]=useState(null);const[error,setError]=useState('');
 const load=useCallback(()=>api(path).then(d=>{setData(d);setError('')}).catch(e=>setError(e.message)),[path]);useEffect(()=>{load()},[load]);return{data,error,reload:load}}
export const tsh=n=>'TSh '+Number(n||0).toLocaleString('en-US');
export const when=d=>new Date(d).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
