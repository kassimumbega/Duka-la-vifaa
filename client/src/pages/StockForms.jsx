import{useState}from'react';import{useParams,useNavigate}from'react-router-dom';import{api,useApi,session}from'../api';import{Page}from'../ui';
function Form({kind}){const{id}=useParams();const nav=useNavigate();const{data:p}=useApi('/products/'+id);const admin=session.get().user.role==='admin';const adj=kind==='adjust';
 const[f,setF]=useState({qty:'',unit_cost:'',note:''});const[err,setErr]=useState('');
 const save=async e=>{e.preventDefault();try{await api('/stock/'+kind,{body:{...f,product_id:id}});nav(-1)}catch(x){setErr(x.message)}};
 return<Page title={adj?'Adjust stock':'Receive stock'} back error={err}><p>{p?`${p.name} · now ${p.stock} ${p.unit}`:'…'}</p><form onSubmit={save}>
 <label>{adj?'Change (use − to remove, e.g. -3)':'Quantity received'}</label><input type="number" inputMode="decimal" step="any" value={f.qty} onChange={e=>setF({...f,qty:e.target.value})}/>
 {!adj&&admin&&<><label>Cost per {p?.unit} (TSh)</label><input type="number" inputMode="decimal" value={f.unit_cost} onChange={e=>setF({...f,unit_cost:e.target.value})}/></>}
 <label>{adj?'Reason (damaged, lost, count correction)':'Supplier or note'}</label><input value={f.note} onChange={e=>setF({...f,note:e.target.value})}/><button className="btn">{adj?'Save adjustment':'Add to stock'}</button></form></Page>}
export const StockIn=()=><Form kind="in"/>;export const Adjust=()=><Form kind="adjust"/>;
