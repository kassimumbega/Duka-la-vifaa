import{useNavigate,Link}from'react-router-dom';
export function Page({title,back,action,children,error}){const nav=useNavigate();
 return<main><header>{back&&<button className="back" onClick={()=>nav(-1)} aria-label="Back">‹</button>}<h1>{title}</h1>{action}</header>{error&&<p className="err">{error}</p>}{children}</main>}
export const Fab=({to})=><Link to={to} className="fab" aria-label="Add">+</Link>;
