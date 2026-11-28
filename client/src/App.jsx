import{useState}from'react';import{Routes,Route,Navigate,NavLink,Link}from'react-router-dom';import{session}from'./api';import{Page}from'./ui';
import Login from'./pages/Login';import Dashboard from'./pages/Dashboard';import Inventory from'./pages/Inventory';import ProductDetail from'./pages/ProductDetail';import ProductForm from'./pages/ProductForm';
import{StockIn,Adjust}from'./pages/StockForms';import NewSale from'./pages/NewSale';import{Sales,SaleDetail}from'./pages/Sales';import Reports from'./pages/Reports';import{Users,UserForm}from'./pages/Users';import Audit from'./pages/Audit';
function More({user,onLogout}){return<Page title="More"><div className="row"><span>{user.name}<small>{user.role}</small></span></div>
 {user.role==='admin'&&<><Link className="row" to="/users">Users</Link><Link className="row" to="/audit">Audit log</Link></>}<button className="btn alt" onClick={onLogout}>Sign out</button></Page>}
export default function App(){const[s,setS]=useState(session.get());const user=s?.user;
 if(!user)return<Routes><Route path="*" element={<Login onLogin={()=>setS(session.get())}/>}/></Routes>;
 const admin=user.role==='admin',A=el=>admin?el:<Navigate to="/"/>;
 return<><Routes>
  <Route path="/" element={<Dashboard/>}/><Route path="/inventory" element={<Inventory/>}/><Route path="/inventory/new" element={<ProductForm/>}/>
  <Route path="/inventory/:id" element={<ProductDetail/>}/><Route path="/inventory/:id/edit" element={<ProductForm/>}/>
  <Route path="/inventory/:id/stock-in" element={<StockIn/>}/><Route path="/inventory/:id/adjust" element={<Adjust/>}/>
  <Route path="/sales" element={<Sales/>}/><Route path="/sales/new" element={<NewSale/>}/><Route path="/sales/:id" element={<SaleDetail/>}/>
  <Route path="/reports" element={<Reports/>}/><Route path="/more" element={<More user={user} onLogout={()=>{session.clear();setS(null)}}/>}/>
  <Route path="/users" element={A(<Users/>)}/><Route path="/users/new" element={A(<UserForm/>)}/><Route path="/audit" element={A(<Audit/>)}/><Route path="*" element={<Navigate to="/"/>}/></Routes>
  <nav className="tabs">{[['/','Dashboard'],['/inventory','Inventory'],['/sales','Sales'],['/reports','Reports'],['/more','More']].map(([to,l])=><NavLink key={to} to={to} end={to==='/'}>{l}</NavLink>)}</nav></>}
