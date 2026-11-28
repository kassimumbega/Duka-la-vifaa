import{Link,useParams}from'react-router-dom';import{api,useApi,tsh,when,session}from'../api';import{Page,Fab}from'../ui';
export function Sales(){const{data,error}=useApi('/sales');
 return<Page title="Sales" error={error}>{(data||[]).map(s=><Link key={s.id} to={'/sales/'+s.id} className={`row ${s.status==='voided'?'off':''}`}><span>{tsh(s.total)}<small>{s.user_name} · {when(s.created_at)} · {s.payment_method.replace('_',' ')}</small></span>{s.status==='voided'&&<b className="bad">Voided</b>}</Link>)}
 {data&&!data.length&&<p className="muted">No sales yet. Tap + to record one.</p>}<Fab to="/sales/new"/></Page>}
export function SaleDetail(){const{id}=useParams();const{data:s,error,reload}=useApi('/sales/'+id);const admin=session.get().user.role==='admin';
 if(!s)return<Page title="Sale" back error={error}>Loading…</Page>;
 const voidIt=async()=>{const reason=prompt('Why is this sale being voided?');if(reason)try{await api(`/sales/${id}/void`,{body:{reason}});reload()}catch(x){alert(x.message)}};
 return<Page title={tsh(s.total)} back error={error}><p className="muted">{s.user_name} · {when(s.created_at)} · {s.payment_method.replace('_',' ')}</p>
 {s.status==='voided'&&<p className="err">Voided: {s.void_reason}</p>}{s.items.map(i=><div className="row" key={i.id}><span>{i.name}<small>{i.qty} {i.unit} × {tsh(i.price)}</small></span><b>{tsh(i.qty*i.price)}</b></div>)}
 {admin&&s.status==='completed'&&<button className="btn danger" onClick={voidIt}>Void this sale</button>}</Page>}
