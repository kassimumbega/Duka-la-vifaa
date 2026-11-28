import{Link}from'react-router-dom';import{useParams}from'react-router-dom';import{api,useApi,tsh,when}from'../api';import{Page}from'../ui';
export default function ProductDetail(){const{id}=useParams();const{data:p,error,reload}=useApi('/products/'+id);if(!p)return<Page title="Product" back error={error}>Loading…</Page>;
 const toggle=async()=>{await api('/products/'+id,{method:'PATCH',body:{active:!p.active}});reload()};
 return<Page title={p.name} back error={error}><div className="stats"><div><b>{p.stock} {p.unit}</b><span>In stock{p.stock<=p.reorder_level?' · reorder now':''}</span></div><div><b>{tsh(p.sell_price)}</b><span>per {p.unit}</span></div></div>
 {p.cost_price!==undefined&&<p className="muted">Cost {tsh(p.cost_price)} · Reorder at {p.reorder_level}</p>}
 <div className="btns"><Link className="btn" to="stock-in">Receive stock</Link><Link className="btn alt" to="adjust">Adjust stock</Link><Link className="btn alt" to="edit">Edit details</Link><button className="btn alt" onClick={toggle}>{p.active?'Deactivate':'Reactivate'}</button></div>
 <h2>Stock activity</h2>{p.moves.map(m=><div className="row" key={m.id}><span>{m.type.replace('_',' ')}<small>{m.user_name} · {when(m.created_at)}{m.note?' · '+m.note:''}</small></span><b className={m.qty<0?'bad':''}>{m.qty>0?'+':''}{m.qty}</b></div>)}</Page>}
