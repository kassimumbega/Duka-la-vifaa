import{Link}from'react-router-dom';import{useApi,tsh,when}from'../api';import{Page}from'../ui';
export default function Dashboard(){const{data:d,error}=useApi('/dashboard');if(!d)return<Page title="Dashboard" error={error}>Loading…</Page>;
 return<Page title="Dashboard"><div className="stats"><div><b>{tsh(d.today.total)}</b><span>Sales today · {d.today.count} sales</span></div><div><b>{d.low.length}</b><span>Items to reorder</span></div></div>
 <h2>Low stock</h2>{d.low.length?d.low.map(p=><Link key={p.id} className="row low" to={`/inventory/${p.id}`}><span>{p.name}</span><b className="warn">{p.stock} {p.unit}</b></Link>):<p className="muted">Every item is above its reorder level.</p>}
 <h2>Recent stock activity</h2>{d.recent.map(m=><div className="row" key={m.id}><span>{m.product_name}<small>{m.type.replace('_',' ')} · {m.user_name} · {when(m.created_at)}</small></span><b>{m.qty>0?'+':''}{m.qty}</b></div>)}</Page>}
