import{useState}from'react';import{Link}from'react-router-dom';import{useApi,tsh}from'../api';import{Page,Fab}from'../ui';
export default function Inventory(){const{data,error}=useApi('/products');const[s,setS]=useState('');const[low,setLow]=useState(false);
 const list=(data||[]).filter(p=>p.name.toLowerCase().includes(s.toLowerCase())&&(!low||p.stock<=p.reorder_level));
 return<Page title="Inventory" error={error}><input placeholder="Search products" value={s} onChange={e=>setS(e.target.value)}/>
 <label><input type="checkbox" style={{width:'auto',marginRight:8}} checked={low} onChange={e=>setLow(e.target.checked)}/>Low stock only</label>
 {list.map(p=><Link key={p.id} to={`/inventory/${p.id}`} className={`row ${p.active?'':'off'} ${p.stock<=p.reorder_level?'low':''}`}><span>{p.name}<small>{tsh(p.sell_price)} / {p.unit}{p.active?'':' · inactive'}</small></span><b>{p.stock} {p.unit}</b></Link>)}
 {data&&!list.length&&<p className="muted">No products match. Tap + to add one.</p>}<Fab to="/inventory/new"/></Page>}
