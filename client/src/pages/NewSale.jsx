import{useState}from'react';import{useNavigate}from'react-router-dom';import{api,useApi,tsh}from'../api';import{Page}from'../ui';
export default function NewSale(){const{data}=useApi('/products');const nav=useNavigate();const[s,setS]=useState('');const[cart,setCart]=useState({});const[pay,setPay]=useState('cash');const[err,setErr]=useState('');
 const prods=(data||[]).filter(p=>p.active);const ids=Object.keys(cart);const total=ids.reduce((t,i)=>t+cart[i]*prods.find(p=>p.id===i).sell_price,0);
 const list=s?prods.filter(p=>p.name.toLowerCase().includes(s.toLowerCase())):[];
 const done=async()=>{try{const sale=await api('/sales',{body:{id:crypto.randomUUID(),payment_method:pay,items:ids.map(i=>({product_id:i,qty:cart[i]}))}});nav('/sales/'+sale.id,{replace:true})}catch(x){setErr(x.message)}};
 return<Page title="New sale" back error={err}><input placeholder="Search product to add" value={s} onChange={e=>setS(e.target.value)}/>
 {list.map(p=><button key={p.id} className="row" style={{width:'100%',border:0,font:'inherit',textAlign:'left'}} onClick={()=>{setCart({...cart,[p.id]:cart[p.id]||1});setS('')}}><span>{p.name}<small>{tsh(p.sell_price)} / {p.unit}</small></span><b>{p.stock} left</b></button>)}
 <h2>Items</h2>{!ids.length&&<p className="muted">Search above and tap a product to add it.</p>}
 {ids.map(i=>{const p=prods.find(x=>x.id===i);return<div className="row" key={i}><span>{p.name}<small>{tsh(p.sell_price*cart[i])}</small></span><input className="qty" type="number" inputMode="decimal" step="any" value={cart[i]} onChange={e=>setCart({...cart,[i]:e.target.value})}/><button className="back" onClick={()=>{const c={...cart};delete c[i];setCart(c)}} aria-label="Remove">×</button></div>})}
 <h2>Payment</h2><select value={pay} onChange={e=>setPay(e.target.value)}><option value="cash">Cash</option><option value="mobile_money">Mobile money</option></select>
 <button className="btn" disabled={!ids.length} onClick={done}>Complete sale · {tsh(total)}</button></Page>}
