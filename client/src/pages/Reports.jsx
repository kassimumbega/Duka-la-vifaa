import{useState}from'react';import{useApi,tsh,session}from'../api';import{Page}from'../ui';
const iso=d=>d.toISOString().slice(0,10);
export default function Reports(){const[to,setTo]=useState(iso(new Date()));const[from,setFrom]=useState(iso(new Date(Date.now()-29*864e5)));const{data,error}=useApi(`/reports?from=${from}&to=${to}`);const admin=session.get().user.role==='admin';
 return<Page title="Reports" error={error}><div className="btns"><div><label>From</label><input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></div><div><label>To</label><input type="date" value={to} onChange={e=>setTo(e.target.value)}/></div></div>
 <h2>Daily sales</h2>{data?.days.map(d=><div className="row" key={d.day}><span>{String(d.day).slice(0,10)}<small>{d.count} sales</small></span><b>{tsh(d.total)}</b></div>)}
 <h2>By product{admin?' (with profit)':''}</h2>{data?.products.map(p=><div className="row" key={p.name}><span>{p.name}<small>{p.qty} {p.unit} sold · {tsh(p.revenue)}</small></span>{admin&&<b>{tsh(p.profit)}</b>}</div>)}
 {data&&!data.days.length&&<p className="muted">No sales in this period.</p>}</Page>}
