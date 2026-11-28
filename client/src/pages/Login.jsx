import{useState}from'react';import{api,session}from'../api';
export default function Login({onLogin}){const[f,setF]=useState({username:'',password:''});const[err,setErr]=useState('');
 const go=async e=>{e.preventDefault();try{session.set(await api('/login',{body:f}));onLogin()}catch(x){setErr(x.message)}};
 return<form className="login" onSubmit={go}><h1>Duka la Vifaa</h1><p className="muted">Sign in to manage stock and sales.</p>
 <input placeholder="Username" autoCapitalize="none" value={f.username} onChange={e=>setF({...f,username:e.target.value})}/>
 <input type="password" placeholder="Password" value={f.password} onChange={e=>setF({...f,password:e.target.value})}/>{err&&<p className="err">{err}</p>}<button className="btn">Sign in</button></form>}
