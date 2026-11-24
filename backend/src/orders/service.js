// Order, customer, payment, settings and file logic ported from the SQLite/D1 dashboard (admin-dashboard/app/lib/server.js).
// Business rules are unchanged; only the SQL dialect and the concurrency model differ (see db.ts).
// Kept as plain JS next to the pure logic in ./lib/*.js (also JS): the 150+ ported checks in test/orders are the safety net.
import DEFAULT_CONFIG from './lib/default-config.js';
import {currentConfig} from './lib/catalog.js';
import {formatInvoiceNumber} from './lib/invoice-number.js';
import {paymentGate,requiredPayment} from './lib/payment-rules.js';
import {productionReadiness} from './lib/order-edit.js';
import {calculate,validateOrder,validateConfig,clean,fail,money,STAGES,normalizeStage,today,addDays,validDate} from './lib/domain.js';

export {fail,STAGES};

const clone=x=>JSON.parse(JSON.stringify(x));
const now=()=>new Date().toISOString();
const uid=()=>crypto.randomUUID();
const byteLength=s=>Buffer.byteLength(s,'utf8');

const paidSql='COALESCE((SELECT SUM(amount) FROM payments p WHERE p.order_id=o.id AND p.voided_at IS NULL),0)';
// JSON_VALUE returns the unquoted scalar ('true'/'false' for booleans); SQLite's json_extract returned 1/0.
const flagOff=path=>`COALESCE(JSON_VALUE(o.data,'${path}'),'false')<>'true'`;
// '\' is the default LIKE escape in MariaDB, so no ESCAPE clause (a literal '\' would not even parse here).
const searchLike=s=>'%'+s.replace(/[\\%_]/g,'\\$&')+'%';

// ---------- settings ----------
export async function getConfig(db){
  const row=await db.prepare("SELECT `value`,updated_at FROM settings WHERE `key`='config'").first();
  return currentConfig(row?{...JSON.parse(row.value),updatedAt:row.updated_at}:clone(DEFAULT_CONFIG));
}

// An order keeps the prices it was created with; merchant details never go into the snapshot.
function pricingSnapshot(config){
  const c=clone(config);
  c.merchant={name:'Insafi Sports',contact:'',email:'',address:'',bank:'',footer:'',logo:''};
  c.team=config.team.map(x=>({id:x.id,name:x.name,role:x.role,active:x.active}));
  return c;
}

export async function saveSettings(db,body){
  const c=currentConfig(validateConfig(body)),current=await getConfig(db);
  if(c.updatedAt!==current.updatedAt)fail('Pengaturan telah diubah di perangkat lain. Muat ulang.',409);
  c.updatedAt=now();
  const exists=await db.prepare("SELECT `key` FROM settings WHERE `key`='config'").first();
  // MariaDB has no UPDATE ... RETURNING: success is "one row changed".
  const saved=exists
    ?await db.prepare("UPDATE settings SET `value`=?,updated_at=? WHERE `key`='config' AND updated_at=?").bind(JSON.stringify(c),c.updatedAt,current.updatedAt).run()
    :await db.prepare("INSERT IGNORE INTO settings(`key`,`value`,updated_at) VALUES('config',?,?)").bind(JSON.stringify(c),c.updatedAt).run();
  if(!saved.meta.changes)fail('Pengaturan baru saja berubah. Muat ulang.',409);
  await activityStmt(db,'Pengaturan diperbarui',c.priceLabel).run();
  return {config:c};
}

// ---------- shared helpers ----------
const activityStmt=(db,title,detail='',orderId=null)=>db.prepare('INSERT INTO activity(id,order_id,title,detail,created_at) VALUES(?,?,?,?,?)').bind(uid(),orderId,title,detail,now());
const customerById=(db,id)=>db.prepare('SELECT * FROM customers WHERE id=?').bind(id).first();

async function orderRow(db,id){
  const r=await db.prepare(`SELECT o.*,${paidSql} AS paid FROM orders o WHERE o.id=? AND o.deleted_at IS NULL`).bind(id).first();
  if(!r)fail('Pesanan tidak ditemukan.',404);
  return r;
}

function summary(r){
  const d=JSON.parse(r.data),snap=d.pricingSnapshot||DEFAULT_CONFIG,paid=Number(r.paid||0);
  return {
    id:r.id,ref:r.ref,invoiceRef:r.invoice_ref,customerId:r.customer_id,customerName:r.customer_name,
    contact:d.customer?.contact||'',phone:d.customer?.phone||'',stage:normalizeStage(r.stage),
    orderDate:r.order_date,targetFinish:r.target_finish,targetShip:r.target_ship,dueDate:d.dueDate||'',
    qty:r.qty,total:r.total,paid,outstanding:r.total-paid,pic:d.pic||'',flags:d.flags||{},
    readiness:productionReadiness(d,{paid,total:r.total}),production:d.production||{},shippingInfo:d.shippingInfo||{},
    completedAt:d.completedAt||'',updatedAt:r.updated_at,version:r.version,
    items:d.items.map(i=>({
      kind:i.kind,label:i.label,qty:i.qty,fabricName:i.fabricName||'',
      material:[snap.materials.find(m=>m.id===i.materialId)?.name,i.fabricName].filter(Boolean).join(' · '),
      pantsMaterial:snap.materials.find(m=>m.id===i.pantsMaterialId)?.name||'',
      long:i.extras?.long||0,collar:snap.collars.find(c=>c.id===i.collarId)?.name||'',
    })),
  };
}

export async function orderDetail(db,id){
  const row=await orderRow(db,id),data=JSON.parse(row.data),paid=Number(row.paid);
  data.stage=normalizeStage(row.stage);data.invoiceRef=row.invoice_ref;
  const payments=await db.prepare('SELECT * FROM payments WHERE order_id=? ORDER BY date DESC,created_at DESC').bind(id).all();
  const ids=data.attachmentIds||[];
  const attachments=ids.length
    ?(await db.prepare('SELECT id,name,mime,bytes,kind,created_at FROM attachments WHERE deleted_at IS NULL AND id IN ('+ids.map(()=>'?').join(',')+')').bind(...ids).all()).results
    :[];
  return {
    ...summary(row),data,
    result:{...calculate(data,data.pricingSnapshot),outstanding:row.total-paid,status:row.total===paid?'LUNAS':paid>0?'DIBAYAR SEBAGIAN':'BELUM DIBAYAR'},
    payments:payments.results,
    attachments:attachments.map(a=>({...a,url:'/api/admin/files/'+a.id})),
  };
}

// Daily counter. The row stays locked by this transaction until it commits, so the value read back is ours.
async function nextRef(db,config){
  const day=today().replaceAll('-','');
  for(let attempt=0;attempt<100;attempt++){
    const value=await db.transaction(async tx=>{
      await tx.prepare('INSERT INTO counters(`key`,`value`) VALUES(?,1) ON DUPLICATE KEY UPDATE `value`=`value`+1').bind('orders-'+day).run();
      return (await tx.prepare('SELECT `value` FROM counters WHERE `key`=?').bind('orders-'+day).first()).value;
    });
    const ref=`ORD-${day.slice(2)}-${String(value).padStart(3,'0')}`,invoice=formatInvoiceNumber(today(),value,config.invoiceNumbering);
    const used=await db.prepare('SELECT id FROM orders WHERE ref=? OR invoice_ref=?').bind(ref,invoice).first();
    if(!used)return {ref,invoice};
  }
  fail('Tidak dapat membuat nomor invoice unik. Periksa format di Pengaturan.',409);
}

// ---------- orders ----------
/** @param {string|null} [id] existing order id; omit to create */
export async function saveOrder(db,payload,id=null,options={}){
  const actorRole=options.actorRole??null;
  const cfg=await getConfig(db),existing=id?await orderRow(db,id):null;
  if(existing&&Number(payload.version)!==existing.version)fail('Pesanan sudah diubah di perangkat lain. Muat ulang sebelum menyimpan.',409);
  const prev=existing?JSON.parse(existing.data):null;
  const snapshot=existing&&!payload.refreshPrices?prev.pricingSnapshot:pricingSnapshot(cfg);
  const raw=payload.data;
  if(!raw||typeof raw!=='object')fail('Isi data pesanan.');
  const data={...raw,stage:normalizeStage(raw.stage),pricingSnapshot:snapshot};
  delete data.id;delete data.version;
  if(data.stage==='selesai')data.completedAt=existing?.stage==='selesai'?(prev.completedAt||existing.updated_at):now();else delete data.completedAt;

  const result=validateOrder(data,snapshot),paid=Number(existing?.paid||0);
  // A free order is a super-admin decision; CS may keep working on one a super admin already approved.
  if(actorRole==='cs'&&result.total===0&&Number(existing?.total)!==0)fail('Total pesanan Rp0 hanya bisa disetujui super admin.',403);
  const gate=paymentGate(data.stage,result.total,paid);
  if(!gate.allowed)fail((['dikirim','selesai'].includes(data.stage)?'Pembayaran harus lunas sebelum dikirim atau diselesaikan.':'DP minimal 50% diperlukan untuk masuk produksi.')+' Kekurangan '+money(gate.shortfall)+'.');
  if(data.stage==='selesai'&&paid<result.total)fail('Lunasi pembayaran sebelum menyelesaikan pesanan.');
  if(data.stage==='dikirim'&&!clean(data.shippingInfo?.courier,100))fail('Isi ekspedisi/pengiriman terlebih dahulu.');
  if(result.total<paid)fail('Total baru lebih kecil dari pembayaran yang telah diterima. Koreksi pembayaran terlebih dahulu.');
  if(data.stage==='batal'&&paid>0)fail('Order dengan pembayaran aktif tidak dapat dibatalkan. Periksa catatan pembayarannya terlebih dahulu.');
  for(const fileId of data.attachmentIds){
    if(!await db.prepare('SELECT id FROM attachments WHERE id=? AND deleted_at IS NULL').bind(fileId).first())fail('Lampiran tidak ditemukan. Unggah kembali desain.');
  }

  if(data.customerId!=null&&data.customerId!==''&&typeof data.customerId!=='string')fail('Pelanggan tidak valid.');
  let customerId=data.customerId||null,customer=null;
  if(customerId){customer=await customerById(db,customerId);if(!customer)fail('Pelanggan tidak ditemukan.');}
  else customerId=uid();
  data.customerId=customerId;

  const orderId=id||uid(),date=now();
  const refs=existing?{ref:existing.ref,invoice:existing.invoice_ref}:await nextRef(db,cfg);
  if(clean(data.invoiceRef,100)&&data.invoiceRef!==refs.invoice)fail('Nomor invoice terkunci dan dibuat otomatis. Ubah format untuk invoice baru melalui Pengaturan.');
  data.invoiceRef=refs.invoice;
  const doc=JSON.stringify(data);
  if(byteLength(doc)>1800000)fail('Data pesanan terlalu besar. Maksimal 1,8 MB.',413);

  const statements=[];
  if(!customer)statements.push(db.prepare('INSERT INTO customers(id,name,contact,phone,address,email,note,category,version,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,1,?,?)').bind(customerId,clean(data.customer.name,100),clean(data.customer.contact,200),clean(data.customer.phone,200),clean(data.customer.address,1000),clean(data.customer.email,200),'','Tim olahraga',date,date));
  if(existing){
    // Re-checks version and payments inside the order-row lock, so a payment or edit that slipped in since the
    // read above makes this change nothing (and we answer 409) instead of silently overwriting.
    statements.push(db.prepare(`UPDATE orders SET invoice_ref=?,customer_id=?,customer_name=?,order_date=?,target_finish=?,target_ship=?,stage=?,qty=?,subtotal=?,total=?,data=?,version=version+1,updated_at=? WHERE id=? AND version=? AND ?>=COALESCE((SELECT SUM(amount) FROM payments WHERE order_id=? AND voided_at IS NULL),0) AND (?<>'batal' OR COALESCE((SELECT SUM(amount) FROM payments WHERE order_id=? AND voided_at IS NULL),0)=0) AND ?<=COALESCE((SELECT SUM(amount) FROM payments WHERE order_id=? AND voided_at IS NULL),0)`)
      .bind(refs.invoice,customerId,clean(data.customer.name,100),data.orderDate,data.targetFinish||'',data.targetShip||'',data.stage,result.qty,result.subtotal,result.total,doc,date,id,existing.version,result.total,id,data.stage,id,requiredPayment(data.stage,result.total),id));
  }else{
    statements.push(db.prepare('INSERT INTO orders(id,ref,invoice_ref,customer_id,customer_name,order_date,target_finish,target_ship,stage,qty,subtotal,total,data,version,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,1,?,?)')
      .bind(orderId,refs.ref,refs.invoice,customerId,clean(data.customer.name,100),data.orderDate,data.targetFinish||'',data.targetShip||'',data.stage,result.qty,result.subtotal,result.total,doc,date,date));
  }
  statements.push(activityStmt(db,data.stage==='selesai'&&existing?.stage!=='selesai'?'Pesanan selesai':existing?'Pesanan diperbarui':'Pesanan baru',`${data.customer.name} · ${refs.ref}`,orderId));

  // A new customer is inserted first, which shifts the order statement from index 0 to 1.
  const orderStatement=customer?0:1;
  await db.transaction(async tx=>{
    for(const [i,s] of statements.entries()){
      const r=await tx.prepare(s.sql).bind(...s.args).run();
      // Refused by the guarded UPDATE: throw inside the transaction so the customer and activity rows roll back too.
      if(existing&&i===orderStatement&&!r.meta.changes)fail('Pesanan atau pembayaran telah berubah. Muat ulang data.',409);
    }
  },existing?id:undefined);
  return {order:await orderDetail(db,orderId),previousStage:existing?.stage||null,previousTotal:existing?Number(existing.total):null,ref:refs.ref};
}

export async function deleteOrder(db,id){
  const o=await orderRow(db,id);
  if(o.paid>0)fail('Pesanan dengan pembayaran aktif tidak dapat dihapus.');
  const changed=await db.transaction(async tx=>{
    const r=await tx.prepare('UPDATE orders SET deleted_at=?,version=version+1 WHERE id=? AND deleted_at IS NULL AND COALESCE((SELECT SUM(amount) FROM payments WHERE order_id=? AND voided_at IS NULL),0)=0').bind(now(),id,id).run();
    if(r.meta.changes)await activityStmt(tx,'Pesanan dihapus',o.ref,id).run();
    return r.meta.changes;
  },id);
  if(!changed)fail('Pembayaran baru masuk. Muat ulang pesanan.');
  return {ok:true,ref:o.ref};
}

export async function changeStage(db,id,input){
  const o=await orderRow(db,id),d=JSON.parse(o.data);
  input.stage=normalizeStage(input.stage);d.stage=input.stage;
  if(input.stage==='antrean'&&['baru','brief'].includes(o.stage)){
    const readiness=productionReadiness(d,{paid:Number(o.paid||0),total:o.total});
    if(!readiness.canQueue)fail('Belum bisa masuk antrean: '+readiness.missing.map(x=>x.label).join('; '));
    d.flags={...d.flags,ready:true};
  }
  if(input.stage==='selesai'&&o.paid<o.total)fail('Lunasi pembayaran sebelum menyelesaikan pesanan.');
  if(input.stage==='dikirim'&&o.paid<o.total)fail('Pembayaran harus lunas sebelum dikirim.');
  if(input.stage==='dikirim'&&!clean(d.shippingInfo?.courier,100))fail('Isi ekspedisi/pengiriman di detail pesanan terlebih dahulu.');
  return saveOrder(db,{data:d,version:input.version},id);
}

export async function completeOrder(db,id,input){
  const o=await orderRow(db,id);
  if(Number(input.version)!==o.version)fail('Pesanan sudah diubah di perangkat lain. Muat ulang sebelum menyelesaikan.',409);
  if(o.stage!=='dikirim')fail('Pesanan harus berstatus Dikirim sebelum diselesaikan.');
  if(o.paid<o.total)fail('Lunasi pembayaran sebelum menyelesaikan pesanan.');
  const d=JSON.parse(o.data),date=input.deliveredDate;
  if(!validDate(date)||date>today()||date<(d.shippingInfo?.sentDate||o.order_date))fail('Tanggal diterima harus valid, tidak mendahului tanggal kirim/order, dan tidak melebihi hari ini.');
  d.stage='selesai';d.shippingInfo={...d.shippingInfo,deliveredDate:date};
  return saveOrder(db,{data:d,version:input.version},id);
}

export async function duplicateOrder(db,id,options={}){
  const o=await orderRow(db,id),d=JSON.parse(o.data),date=today();
  Object.assign(d,{orderDate:date,invoiceDate:date,invoiceRef:'',fixedDate:'',targetFinish:'',targetShip:'',dueDate:'',stage:'baru',
    flags:{designConfirmed:false,sizesComplete:false,specConfirmed:false,ready:false},
    shippingInfo:{courier:'',tracking:'',sentDate:'',deliveredDate:''}});
  return saveOrder(db,{data:d},null,options);
}

function orderWhere(url){
  const clauses=['o.deleted_at IS NULL'],params=[];
  const q=clean(url.searchParams.get('q')||'',120);
  if(q){
    clauses.push("(o.ref LIKE ? OR o.invoice_ref LIKE ? OR o.customer_name LIKE ? OR JSON_VALUE(o.data,'$.customer.phone') LIKE ?)");
    params.push(...Array(4).fill(searchLike(q)));
  }
  if(url.searchParams.get('excludeCancelled')==='1')clauses.push("o.stage<>'batal'");
  const stage=normalizeStage(url.searchParams.get('stage'));
  if(stage==='active')clauses.push("o.stage NOT IN ('selesai','batal')");
  else if(stage){
    if(!STAGES.some(([k])=>k===stage))fail('Filter status tidak valid.');
    if(stage==='qc')clauses.push("o.stage IN ('qc','packing')");
    else{clauses.push('o.stage=?');params.push(stage);}
  }
  const customerId=url.searchParams.get('customerId');
  if(customerId){clauses.push('o.customer_id=?');params.push(customerId);}
  const pic=url.searchParams.get('pic');
  if(pic){clauses.push("JSON_VALUE(o.data,'$.pic')=?");params.push(pic);}
  for(const [key,op] of [['from','>='],['to','<=']]){
    const d=url.searchParams.get(key);
    if(d){
      if(!validDate(d))fail('Filter tanggal tidak valid.');
      const field=url.searchParams.get('dateField');
      const column=field==='order'?'o.order_date':field==='ship'?'o.target_ship':'o.target_finish';
      clauses.push(`${column}${op}?`);params.push(d);
    }
  }
  const payment=url.searchParams.get('payment');
  if(payment==='paid')clauses.push(paidSql+'>=o.total');
  if(payment==='unpaid')clauses.push(paidSql+'=0 AND o.total>0');
  if(payment==='partial')clauses.push(paidSql+'>0 AND '+paidSql+'<o.total');
  if(payment==='outstanding')clauses.push(paidSql+'<o.total');
  if(url.searchParams.get('blocked')==='1')clauses.push(`(${flagOff('$.flags.sizesComplete')} OR ${flagOff('$.flags.designConfirmed')})`);
  return {sql:clauses.join(' AND '),params};
}

export async function listOrders(db,url){
  const {sql,params}=orderWhere(url);
  const page=Math.min(1e6,Math.max(1,parseInt(url.searchParams.get('page')||'1')||1)),limit=Math.min(200,Math.max(1,parseInt(url.searchParams.get('limit')||'20')||20));
  const count=await db.prepare(`SELECT COUNT(*) AS n FROM orders o WHERE ${sql}`).bind(...params).first();
  const sort=url.searchParams.get('sort')==='deadline'?"CASE WHEN o.target_finish='' THEN 1 ELSE 0 END,o.target_finish ASC,o.created_at DESC":'o.created_at DESC';
  const list=await db.prepare(`SELECT o.*,${paidSql} AS paid FROM orders o WHERE ${sql} ORDER BY ${sort} LIMIT ? OFFSET ?`).bind(...params,limit,(page-1)*limit).all();
  return {items:list.results.map(summary),total:count.n,page,limit};
}

export async function dashboard(db){
  const d=today(),week=addDays(d,7);
  const open="stage NOT IN ('selesai','batal')";
  const counts=await db.prepare(`SELECT COUNT(*) AS allOrders,
      SUM(CASE WHEN ${open} THEN 1 ELSE 0 END) AS active,
      SUM(CASE WHEN stage='baru' THEN 1 ELSE 0 END) AS newOrders,
      SUM(CASE WHEN stage='selesai' THEN 1 ELSE 0 END) AS completed,
      SUM(CASE WHEN ${open} AND target_finish<>'' AND target_finish<? THEN 1 ELSE 0 END) AS overdue,
      SUM(CASE WHEN ${open} AND target_ship>=? AND target_ship<=? THEN 1 ELSE 0 END) AS dueWeek,
      SUM(CASE WHEN ${open} AND (COALESCE(JSON_VALUE(data,'$.flags.sizesComplete'),'false')<>'true' OR COALESCE(JSON_VALUE(data,'$.flags.designConfirmed'),'false')<>'true') THEN 1 ELSE 0 END) AS blocked
    FROM orders WHERE deleted_at IS NULL`).bind(d,d,week).first();
  const finance=await db.prepare(`SELECT COALESCE(SUM(o.total),0) AS invoiced,COALESCE(SUM(${paidSql}),0) AS received,
      COALESCE(SUM(GREATEST(0,o.total-${paidSql})),0) AS outstanding,
      COALESCE(SUM(CASE WHEN ${paidSql}<o.total THEN 1 ELSE 0 END),0) AS unpaidCount
    FROM orders o WHERE o.deleted_at IS NULL AND o.stage<>'batal'`).first();
  const groups=await db.prepare('SELECT stage,COUNT(*) AS n FROM orders WHERE deleted_at IS NULL GROUP BY stage').all();
  const priority=await db.prepare(`SELECT o.*,${paidSql} AS paid FROM orders o WHERE o.deleted_at IS NULL AND o.stage NOT IN ('selesai','batal') ORDER BY CASE WHEN o.target_ship='' THEN 1 ELSE 0 END,o.target_ship ASC LIMIT 8`).all();
  const recent=await db.prepare('SELECT * FROM activity ORDER BY created_at DESC LIMIT 8').all();
  const customerCount=await db.prepare('SELECT COUNT(*) AS n FROM customers').first();
  return {
    counts:Object.fromEntries(Object.entries(counts).map(([k,v])=>[k,v||0])),
    finance,
    stages:groups.results.reduce((totals,g)=>{const s=normalizeStage(g.stage);totals[s]=(totals[s]||0)+g.n;return totals;},{}),
    priority:priority.results.map(summary),activity:recent.results,customers:customerCount.n,today:d,
  };
}

// ---------- customers ----------
const pageOf=url=>({
  limit:Math.min(200,Math.max(1,parseInt(url.searchParams.get('limit')||'20')||20)),
  page:Math.min(1e6,Math.max(1,parseInt(url.searchParams.get('page')||'1')||1)),
});

export async function listCustomers(db,url){
  const q=searchLike(clean(url.searchParams.get('q')||'',120)),{limit,page}=pageOf(url),category=clean(url.searchParams.get('category')||'',100);
  const where='(c.name LIKE ? OR c.contact LIKE ? OR c.phone LIKE ?)'+(category?' AND c.category=?':'');
  const args=category?[q,q,q,category]:[q,q,q];
  const total=await db.prepare(`SELECT COUNT(*) AS n FROM customers c WHERE ${where}`).bind(...args).first();
  const items=await db.prepare(`SELECT c.*,(SELECT COUNT(*) FROM orders o WHERE o.customer_id=c.id AND o.deleted_at IS NULL) AS order_count,(SELECT MAX(order_date) FROM orders o WHERE o.customer_id=c.id AND o.deleted_at IS NULL) AS last_order FROM customers c WHERE ${where} ORDER BY c.updated_at DESC LIMIT ? OFFSET ?`).bind(...args,limit,(page-1)*limit).all();
  return {items:items.results,total:total.n,page,limit};
}

export async function createCustomer(db,c){
  if(!clean(c.name,100))fail('Nama pelanggan wajib diisi.');
  const id=uid(),date=now();
  await db.prepare('INSERT INTO customers(id,name,contact,phone,address,email,note,category,version,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,1,?,?)').bind(id,clean(c.name,100),clean(c.contact,200),clean(c.phone,200),clean(c.address,1000),clean(c.email,200),clean(c.note,3000),clean(c.category,100)||'Tim olahraga',date,date).run();
  return {customer:await customerById(db,id)};
}

export async function customerDetail(db,id){
  const old=await customerById(db,id);
  if(!old)fail('Pelanggan tidak ditemukan.',404);
  return {customer:old,orders:await listOrders(db,new URL('http://x/orders?customerId='+encodeURIComponent(id)+'&limit=20'))};
}

export async function updateCustomer(db,id,c){
  const old=await customerById(db,id);
  if(!old)fail('Pelanggan tidak ditemukan.',404);
  if(Number(c.version)!==old.version)fail('Data pelanggan telah berubah. Muat ulang.',409);
  if(!clean(c.name,100))fail('Nama pelanggan wajib diisi.');
  const changed=await db.prepare('UPDATE customers SET name=?,contact=?,phone=?,address=?,email=?,note=?,category=?,version=version+1,updated_at=? WHERE id=? AND version=?').bind(clean(c.name,100),clean(c.contact,200),clean(c.phone,200),clean(c.address,1000),clean(c.email,200),clean(c.note,3000),clean(c.category,100)||'Tim olahraga',now(),id,c.version).run();
  if(!changed.meta.changes)fail('Data pelanggan telah berubah.',409);
  return {customer:await customerById(db,id)};
}

export async function deleteCustomer(db,id){
  if(!await customerById(db,id))fail('Pelanggan tidak ditemukan.',404);
  const used=await db.prepare('SELECT COUNT(*) AS n FROM orders WHERE customer_id=?').bind(id).first();
  if(used.n)fail('Pelanggan memiliki riwayat pesanan dan tidak dapat dihapus.');
  await db.prepare('DELETE FROM customers WHERE id=?').bind(id).run();
  return {ok:true};
}

export async function search(db,q){
  q=clean(q||'',120);
  if(q.length<2)return {orders:[],customers:[]};
  const orders=await listOrders(db,new URL('http://x/orders?q='+encodeURIComponent(q)+'&limit=6'));
  const like=searchLike(q);
  const customers=await db.prepare('SELECT id,name,contact,phone FROM customers WHERE name LIKE ? OR phone LIKE ? LIMIT 6').bind(like,like).all();
  return {orders:orders.items,customers:customers.results};
}

// ---------- payments ----------
export async function listPayments(db,url){
  const q=searchLike(clean(url.searchParams.get('q')||'',120)),{limit,page}=pageOf(url);
  const where='(o.customer_name LIKE ? OR o.invoice_ref LIKE ?)';
  const count=await db.prepare('SELECT COUNT(*) AS n FROM payments p JOIN orders o ON o.id=p.order_id WHERE '+where).bind(q,q).first();
  const rows=await db.prepare('SELECT p.*,o.ref,o.invoice_ref,o.customer_name FROM payments p JOIN orders o ON o.id=p.order_id WHERE '+where+' ORDER BY p.date DESC,p.created_at DESC LIMIT ? OFFSET ?').bind(q,q,limit,(page-1)*limit).all();
  return {items:rows.results,total:count.n,page,limit};
}

export async function recordPayment(db,p){
  if(typeof p.id!=='string'||!/^[a-zA-Z0-9-]{20,80}$/.test(p.id))fail('ID pembayaran tidak valid.');
  if(!Number.isSafeInteger(p.amount)||p.amount<=0||p.amount>1e12||!validDate(p.date))fail('Isi jumlah pembayaran dan tanggal yang valid.');
  // Ids must be strings: MariaDB compares a number with a VARCHAR id numerically (0 matches every id starting a-f).
  if(typeof p.orderId!=='string'||!p.orderId||p.orderId.length>80)fail('Pesanan tidak valid.');
  if(p.proofId!=null&&p.proofId!==''&&typeof p.proofId!=='string')fail('Bukti pembayaran tidak valid.');
  const replay=async existing=>{
    if(existing.order_id!==p.orderId||Number(existing.amount)!==p.amount)fail('ID pembayaran sudah digunakan.',409);
    return {order:await orderDetail(db,p.orderId),replayed:true};
  };
  const existing=await db.prepare('SELECT * FROM payments WHERE id=?').bind(p.id).first();
  if(existing)return replay(existing);
  const order=await orderRow(db,p.orderId);
  if(order.stage==='batal')fail('Tidak dapat mencatat pembayaran untuk order dibatalkan.');
  if(p.proofId&&!await db.prepare('SELECT id FROM attachments WHERE id=? AND deleted_at IS NULL').bind(p.proofId).first())fail('Bukti pembayaran tidak ditemukan.');
  let duplicate=null;
  try{
    // Under the order-row lock the remaining balance cannot change while we check and insert, so two simultaneous
    // payments can never both fit into the same balance.
    await db.transaction(async tx=>{
      // Re-check the id under the lock: a simultaneous copy of this payment that committed first is a replay,
      // not an overpayment (otherwise a double-clicked "Lunasi" reports an error for money that was recorded).
      duplicate=await tx.prepare('SELECT * FROM payments WHERE id=?').bind(p.id).first();
      if(duplicate)return;
      const o=await tx.prepare('SELECT total,stage FROM orders WHERE id=? AND deleted_at IS NULL').bind(p.orderId).first();
      if(!o||o.stage==='batal')fail('Pembayaran melebihi sisa tagihan atau data telah berubah.');
      const paid=Number((await tx.prepare('SELECT COALESCE(SUM(amount),0) AS s FROM payments WHERE order_id=? AND voided_at IS NULL').bind(p.orderId).first()).s);
      if(p.amount>o.total-paid)fail('Pembayaran melebihi sisa tagihan atau data telah berubah.');
      await tx.prepare('INSERT INTO payments(id,order_id,amount,date,method,note,proof_id,created_at) VALUES(?,?,?,?,?,?,?,?)').bind(p.id,p.orderId,p.amount,p.date,clean(p.method,100)||'Transfer',clean(p.note,1000),p.proofId||null,now()).run();
      await activityStmt(tx,'Pembayaran diterima',`${order.customer_name} · ${p.amount}`,p.orderId).run();
    },p.orderId);
    if(duplicate)return replay(duplicate);
  }catch(e){
    // Same id sent twice at once: the second one is a replay of the first, not an error.
    if(e.code==='ER_DUP_ENTRY'){const again=await db.prepare('SELECT * FROM payments WHERE id=?').bind(p.id).first();if(again)return replay(again);}
    throw e;
  }
  return {order:await orderDetail(db,p.orderId),replayed:false,customerName:order.customer_name};
}

export async function voidPayment(db,paymentId){
  const p=await db.prepare('SELECT * FROM payments WHERE id=?').bind(paymentId).first();
  if(!p)fail('Pembayaran tidak ditemukan.',404);
  const po=await orderRow(db,p.order_id);
  if(po.stage==='selesai')fail('Ubah status order dari Selesai sebelum mengoreksi pembayaran.');
  if(p.voided_at)return {order:await orderDetail(db,p.order_id),already:true};
  let already=false;
  await db.transaction(async tx=>{
    const cur=await tx.prepare('SELECT amount,voided_at FROM payments WHERE id=?').bind(paymentId).first();
    const o=await tx.prepare('SELECT stage,total FROM orders WHERE id=?').bind(p.order_id).first();
    const paid=Number((await tx.prepare('SELECT COALESCE(SUM(amount),0) AS s FROM payments WHERE order_id=? AND voided_at IS NULL').bind(p.order_id).first()).s);
    if(cur.voided_at){already=true;return;} // a simultaneous void committed first
    if(o.stage==='selesai'||paid-Number(cur.amount)<requiredPayment(o.stage,o.total))fail('Koreksi ini membuat pembayaran di bawah syarat status saat ini. Kembalikan pesanan ke Brief & data terlebih dahulu.');
    await tx.prepare('UPDATE payments SET voided_at=? WHERE id=? AND voided_at IS NULL').bind(now(),paymentId).run();
    await activityStmt(tx,'Catatan pembayaran dibatalkan',String(p.amount),p.order_id).run();
  },p.order_id);
  return {order:await orderDetail(db,p.order_id),amount:p.amount,orderRef:po.ref,already};
}

// ---------- files (private) ----------
const MAX_IMAGE=25*1024*1024,MAX_PDF=10*1024*1024;
const ascii=(b,from,to)=>String.fromCharCode(...b.subarray(from,to));
// The real type comes from the file's own bytes, never from the browser-declared MIME.
function sniffType(b){
  if(b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47)return 'image/png';
  if(b[0]===0xff&&b[1]===0xd8&&b[2]===0xff)return 'image/jpeg';
  if(ascii(b,0,5)==='%PDF-')return 'application/pdf';
  if(ascii(b,0,4)==='RIFF'&&ascii(b,8,12)==='WEBP')return 'image/webp';
  return null;
}

export async function uploadFile(db,store,{name,declaredType,bytes,kind}){
  kind=clean(kind||'design',30);
  const type=sniffType(bytes);
  if(!type||(declaredType&&declaredType!==type))fail('Isi file tidak sesuai formatnya.');
  if(kind==='design'&&!type.startsWith('image/'))fail('Gunakan PNG/JPG/WebP untuk desain, atau PDF untuk bukti pembayaran.');
  if(bytes.length>(type==='application/pdf'?MAX_PDF:MAX_IMAGE))fail(type==='application/pdf'?'Maksimal ukuran PDF 10 MB.':'Maksimal ukuran gambar 25 MB.',413);
  const id=uid(),key='attachments/'+id;
  await store.put(id,bytes);
  await db.prepare('INSERT INTO attachments(id,name,mime,bytes,kind,storage_key,created_at) VALUES(?,?,?,?,?,?,?)').bind(id,clean(name,200),type,bytes.length,kind,key,now()).run();
  return {file:{id,name,mime:type,bytes:bytes.length,kind,url:'/api/admin/files/'+id}};
}

export async function fileMeta(db,id){
  const a=await db.prepare('SELECT * FROM attachments WHERE id=? AND deleted_at IS NULL').bind(id).first();
  if(!a)fail('File tidak ditemukan.',404);
  return a;
}
