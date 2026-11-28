import{useApi,when}from'../api';import{Page}from'../ui';
export default function Audit(){const{data,error}=useApi('/audit');
 return<Page title="Audit log" back error={error}>{(data||[]).map(a=><div className="row" key={a.id}><span>{a.action} {a.entity}<small>{a.user_name||'system'} · {when(a.created_at)}</small></span></div>)}</Page>}
