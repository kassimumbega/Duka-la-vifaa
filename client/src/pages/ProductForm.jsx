import{useState,useEffect}from'react';import{useParams,useNavigate}from'react-router-dom';import{api,session}from'../api';import{Page}from'../ui';
const F=[['name','Name (e.g. Bati za kawaida futi 10)','text'],['category','Category','text'],['sell_price','Selling price (TSh)','number'],['cost_price','Cost price (TSh)','number',1],['reorder_level','Reorder level','number']];
export default function ProductForm(){const{id}=useParams();const nav=useNavigate();const admin=session.get().user.role==='admin';
 const[f,setF]=useState({name:'',category:'',unit:'piece',sell_price:'',cost_price:'',reorder_level:''});const[err,setErr]=useState('');
 useEffect(()=>{id&&api('/products/'+id).then(p=>setF(o=>({...o,...p})))},[id]);
 const save=async e=>{e.preventDefault();try{const body={...f};id?await api('/products/'+id,{method:'PATCH',body}):await api('/products',{body});nav(id?-1:'/inventory')}catch(x){setErr(x.message)}};
 return<Page title={id?'Edit product':'New product'} back error={err}><form onSubmit={save}>
 {F.filter(x=>!x[3]||admin).map(([k,l,t])=><div key={k}><label>{l}</label><input type={t} inputMode={t==='number'?'decimal':undefined} step="any" value={f[k]??''} onChange={e=>setF({...f,[k]:e.target.value})}/></div>)}
 <label>Unit</label><select value={f.unit} onChange={e=>setF({...f,unit:e.target.value})}>{['piece','kg','packet','roll','metre','litre'].map(u=><option key={u}>{u}</option>)}</select><button className="btn">Save product</button></form></Page>}
