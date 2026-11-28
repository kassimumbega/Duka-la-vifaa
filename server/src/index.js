import express from 'express';import cors from 'cors';import jwt from 'jsonwebtoken';import bcrypt from 'bcryptjs';import pg from 'pg';
pg.types.setTypeParser(1700,parseFloat);
const pool=new pg.Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DB_SSL==='true'?{rejectUnauthorized:false}:undefined});
if(process.env.NODE_ENV==='production'&&!process.env.JWT_SECRET)throw new Error('JWT_SECRET is required in production');
const SECRET=process.env.JWT_SECRET||'change-me';
const q=async(s,p,c=pool)=>(await c.query(s,p)).rows;
const app=express();app.use(cors({origin:process.env.CLIENT_ORIGIN||true}),express.json());
app.get('/health',(req,res)=>res.send('ok'));
const fail=(m,status=400)=>Object.assign(new Error(m),{status});
const h=f=>(req,res)=>f(req,res).catch(e=>res.status(e.status||400).json({error:e.message}));
const guard=roles=>(req,res,next)=>{try{const u=jwt.verify((req.headers.authorization||'').slice(7),SECRET);if(roles&&!roles.includes(u.role))return res.status(403).json({error:'Not allowed for your role'});req.user=u;next()}catch{res.status(401).json({error:'Please sign in'})}};
const any=guard(),adminOnly=guard(['admin']);
const audit=(c,u,a,e,id,o,n)=>q('insert into audit_logs(user_id,action,entity,entity_id,old_value,new_value) values($1,$2,$3,$4,$5,$6)',[u.id,a,e,String(id),o?JSON.stringify(o):null,n?JSON.stringify(n):null],c);
const tx=async f=>{const c=await pool.connect();try{await c.query('begin');const r=await f(c);await c.query('commit');return r}catch(e){await c.query('rollback');throw e}finally{c.release()}};
const hide=(u,o)=>{if(u.role!=='admin'){delete o.cost_price;delete o.unit_cost;delete o.cost}return o};
const STOCK='select p.*,coalesce(sum(m.qty),0)::float stock from products p left join stock_movements m on m.product_id=p.id';
const DAY="(created_at at time zone 'Africa/Dar_es_Salaam')::date";

app.post('/api/login',h(async(req,res)=>{const[u]=await q('select * from users where username=$1 and active',[req.body.username]);
 if(!u||!await bcrypt.compare(req.body.password||'',u.password_hash))throw fail('Wrong username or password',401);
 res.json({token:jwt.sign({id:u.id,role:u.role,name:u.name},SECRET,{expiresIn:'12h'}),user:{id:u.id,name:u.name,role:u.role}})}));

app.get('/api/dashboard',any,h(async(req,res)=>{
 const[today]=await q(`select coalesce(sum(total),0)::float total,count(*)::int count from sales where status='completed' and ${DAY}=(now() at time zone 'Africa/Dar_es_Salaam')::date`);
 const low=(await q(`${STOCK} group by p.id having p.active and coalesce(sum(m.qty),0)<=p.reorder_level order by p.name`)).map(p=>hide(req.user,p));
 const recent=await q('select m.id,m.type,m.qty::float qty,m.created_at,p.name product_name,u.name user_name from stock_movements m join products p on p.id=m.product_id join users u on u.id=m.user_id order by m.id desc limit 8');
 res.json({today,low,recent})}));

app.get('/api/products',any,h(async(req,res)=>res.json((await q(`${STOCK} group by p.id order by p.name`)).map(p=>hide(req.user,p)))));
app.get('/api/products/:id',any,h(async(req,res)=>{const[p]=await q(`${STOCK} where p.id=$1 group by p.id`,[req.params.id]);if(!p)throw fail('Product not found',404);
 const moves=await q('select m.*,m.qty::float qty,u.name user_name from stock_movements m join users u on u.id=m.user_id where product_id=$1 order by m.id desc limit 200',[p.id]);
 res.json({...hide(req.user,p),moves:moves.map(m=>hide(req.user,m))})}));
app.post('/api/products',any,h(async(req,res)=>{const b=req.body;if(!b.name||!b.unit)throw fail('Name and unit are required');
 res.json(await tx(async c=>{const[p]=await q('insert into products(name,category,unit,sell_price,cost_price,reorder_level) values($1,$2,$3,$4,$5,$6) returning *',[b.name,b.category||null,b.unit,b.sell_price||0,req.user.role==='admin'?b.cost_price||0:0,b.reorder_level||0],c);await audit(c,req.user,'create','product',p.id,null,p);return p}))}));
app.patch('/api/products/:id',any,h(async(req,res)=>{const f=['name','category','unit','sell_price','reorder_level','active'];if(req.user.role==='admin')f.push('cost_price');
 res.json(await tx(async c=>{const[o]=await q('select * from products where id=$1 for update',[req.params.id],c);const k=f.filter(x=>x in req.body);if(!o||!k.length)return o;
 const[n]=await q(`update products set ${k.map((x,i)=>`${x}=$${i+2}`).join(',')} where id=$1 returning *`,[o.id,...k.map(x=>req.body[x])],c);await audit(c,req.user,'update','product',o.id,o,n);return hide(req.user,n)}))}));

const move=type=>h(async(req,res)=>{const{product_id,qty,unit_cost,note}=req.body;const n=Number(qty);
 if(!n||(type==='in'&&n<0))throw fail('Enter a quantity');if(type==='adjust'&&!note)throw fail('A reason is required');
 res.json(await tx(async c=>{const cost=type==='in'&&req.user.role==='admin'&&unit_cost?Number(unit_cost):null;
 const[m]=await q('insert into stock_movements(product_id,type,qty,unit_cost,note,user_id) values($1,$2,$3,$4,$5,$6) returning *',[product_id,type,n,cost,note||null,req.user.id],c);
 if(cost)await q('update products set cost_price=$2 where id=$1',[product_id,cost],c);
 await audit(c,req.user,type==='in'?'stock_in':'adjust','product',product_id,null,m);return hide(req.user,m)}))});
app.post('/api/stock/in',any,move('in'));app.post('/api/stock/adjust',any,move('adjust'));

app.post('/api/sales',any,h(async(req,res)=>{const{id,items,payment_method}=req.body;if(!id||!items?.length)throw fail('Add at least one item');
 res.json(await tx(async c=>{const[ex]=await q('select * from sales where id=$1',[id],c);if(ex)return ex;let total=0;const lines=[];
 for(const it of items){const[p]=await q(`${STOCK} where p.id=$1 and p.active group by p.id`,[it.product_id],c);const n=Number(it.qty);
  if(!p||!(n>0))throw fail('Invalid item');if(p.stock<n)throw fail(`Not enough stock: ${p.name} (${p.stock} ${p.unit} left)`);lines.push({p,n});total+=p.sell_price*n}
 const[s]=await q('insert into sales(id,total,payment_method,user_id) values($1,$2,$3,$4) returning *',[id,total,payment_method||'cash',req.user.id],c);
 for(const{p,n}of lines){await q('insert into sale_items(sale_id,product_id,qty,price,cost) values($1,$2,$3,$4,$5)',[s.id,p.id,n,p.sell_price,p.cost_price],c);
  await q("insert into stock_movements(product_id,type,qty,sale_id,user_id) values($1,'sale',$2,$3,$4)",[p.id,-n,s.id,req.user.id],c)}
 await audit(c,req.user,'create','sale',s.id,null,s);return s}))}));
app.get('/api/sales',any,h(async(req,res)=>res.json(await q('select s.*,u.name user_name from sales s join users u on u.id=s.user_id order by s.created_at desc limit 200'))));
app.get('/api/sales/:id',any,h(async(req,res)=>{const[s]=await q('select s.*,u.name user_name from sales s join users u on u.id=s.user_id where s.id=$1',[req.params.id]);if(!s)throw fail('Sale not found',404);
 const items=await q('select i.*,i.qty::float qty,p.name,p.unit from sale_items i join products p on p.id=i.product_id where sale_id=$1',[s.id]);res.json({...s,items:items.map(i=>hide(req.user,i))})}));
app.post('/api/sales/:id/void',adminOnly,h(async(req,res)=>{const reason=req.body.reason;if(!reason)throw fail('A reason is required');
 res.json(await tx(async c=>{const[o]=await q('select * from sales where id=$1 for update',[req.params.id],c);if(!o||o.status==='voided')throw fail('This sale cannot be voided');
 const[n]=await q("update sales set status='voided',void_reason=$2,voided_by=$3,voided_at=now() where id=$1 returning *",[o.id,reason,req.user.id],c);
 await q("insert into stock_movements(product_id,type,qty,note,sale_id,user_id) select product_id,'void_reversal',qty,$2,sale_id,$3 from sale_items where sale_id=$1",[o.id,'Void: '+reason,req.user.id],c);
 await audit(c,req.user,'void','sale',o.id,o,n);return n}))}));

app.get('/api/reports',any,h(async(req,res)=>{const{from,to}=req.query;
 const days=await q(`select ${DAY} day,sum(total)::float total,count(*)::int count from sales where status='completed' and ${DAY} between $1 and $2 group by 1 order by 1 desc`,[from,to]);
 const products=await q(`select p.name,p.unit,sum(i.qty)::float qty,sum(i.qty*i.price)::float revenue,sum(i.qty*(i.price-i.cost))::float profit from sale_items i join sales s on s.id=i.sale_id join products p on p.id=i.product_id where s.status='completed' and (s.created_at at time zone 'Africa/Dar_es_Salaam')::date between $1 and $2 group by p.id order by revenue desc`,[from,to]);
 res.json({days,products:products.map(p=>{if(req.user.role!=='admin')delete p.profit;return p})})}));

app.get('/api/users',adminOnly,h(async(req,res)=>res.json(await q('select id,name,username,role,active from users order by name'))));
app.post('/api/users',adminOnly,h(async(req,res)=>{const b=req.body;if(!b.name||!b.username||(b.password||'').length<6)throw fail('Name, username and a 6+ character password are required');
 res.json(await tx(async c=>{const[u]=await q('insert into users(name,username,password_hash,role) values($1,$2,$3,$4) returning id,name,username,role,active',[b.name,b.username,await bcrypt.hash(b.password,10),b.role==='admin'?'admin':'editor'],c);await audit(c,req.user,'create','user',u.id,null,u);return u}))}));
app.patch('/api/users/:id',adminOnly,h(async(req,res)=>{const b=req.body;if(req.params.id===req.user.id&&b.active===false)throw fail('You cannot deactivate yourself');
 res.json(await tx(async c=>{const[o]=await q('select id,name,username,role,active from users where id=$1',[req.params.id],c);
 const[n]=await q('update users set role=coalesce($2,role),active=coalesce($3,active),password_hash=coalesce($4,password_hash) where id=$1 returning id,name,username,role,active',[o.id,b.role||null,b.active??null,b.password?await bcrypt.hash(b.password,10):null],c);await audit(c,req.user,'update','user',o.id,o,n);return n}))}));
app.get('/api/audit',adminOnly,h(async(req,res)=>res.json(await q('select a.*,u.name user_name from audit_logs a left join users u on u.id=a.user_id order by a.id desc limit 300'))));

if(!(await q('select 1 from users limit 1')).length){await q("insert into users(name,username,password_hash,role) values('Admin','admin',$1,'admin')",[await bcrypt.hash(process.env.ADMIN_PASSWORD||'admin123',10)]);console.log('Created admin / admin123 - change it')}
app.listen(process.env.PORT||4000,()=>console.log('API ready'));
