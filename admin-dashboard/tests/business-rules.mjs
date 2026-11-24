import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';
import {handleRequest,hashPassword} from '../app/lib/server.js';import {newOrder,today} from '../app/lib/domain.js';import {JERSEY_TIERS,currentConfig} from '../app/lib/catalog.js';import {formatInvoiceNumber,validNumbering} from '../app/lib/invoice-number.js';import defaults from '../app/lib/default-config.js';
const sql=new DatabaseSync(':memory:');sql.exec('PRAGMA foreign_keys=ON');sql.exec(readFileSync(new URL('../drizzle/0000_lean_nomad.sql',import.meta.url),'utf8'));
class Stmt{constructor(q,a=[]){this.q=q;this.a=a;}bind(...a){return new Stmt(this.q,a);}async all(){return {results:sql.prepare(this.q).all(...this.a),meta:{changes:Number(sql.prepare('select changes() n').get().n)}};}async first(){return sql.prepare(this.q).get(...this.a)||null;}async run(){const r=sql.prepare(this.q).run(...this.a);return {results:[],meta:{changes:Number(r.changes)}};}}
const DB={prepare:q=>new Stmt(q),batch:async list=>{sql.exec('BEGIN');try{const r=[];for(const s of list)r.push(/RETURNING/i.test(s.q)?await s.all():await s.run());sql.exec('COMMIT');return r;}catch(e){sql.exec('ROLLBACK');throw e;}}};let cookie='',checks=0;const env={DB,INITIAL_PASSWORD_HASH:await hashPassword('Disposable-rule-test'),BUCKET:{put:async()=>{}}};
async function call(path,method='GET',body,status=200){const headers={origin:'https://qa.insafi',cookie};if(!(body instanceof FormData))headers['content-type']='application/json';const r=await handleRequest(new Request('https://qa.insafi/api/'+path,{method,headers,body:body===undefined?undefined:body instanceof FormData?body:JSON.stringify(body)}),env);const b=await r.json();assert.equal(r.status,status,`${method} ${path}: ${JSON.stringify(b).slice(0,300)}`);if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];checks++;return b;}
await call('auth/login','POST',{password:'Disposable-rule-test'});const {config}=await call('bootstrap');assert.deepEqual(config.materials.filter(m=>m.jersey!==null).map(m=>({id:m.id,name:m.name,fabrics:m.fabrics})),JERSEY_TIERS);
const f=new FormData();f.append('kind','design');f.append('file',new File([new Uint8Array([137,80,78,71,13,10,26,10])],'qa.png',{type:'image/png'}));const {file}=await call('files','POST',f,201);
let d=newOrder();d.customer.name='Payment boundary QA';d.items[0].qty=13;d.items[0].sizes[2].short=13;d.flags={designConfirmed:true,sizesComplete:true,specConfirmed:true,ready:false};d.attachmentIds=[file.id];d.shipping=1;let {order:o}=await call('orders','POST',{data:d},201);const originalInvoice=o.invoiceRef,half=Math.ceil(o.total/2);assert.equal(o.readiness.payment.shortfall,half);
const testPay=amount=>({id:crypto.randomUUID(),orderId:o.id,amount,date:today(),method:'Transfer'});
await call('orders/'+o.id+'/stage','PATCH',{stage:'antrean',version:o.version},400);
let forged=structuredClone(o.data);forged.invoiceRef='FORGED-001';await call('orders/'+o.id,'PUT',{data:forged,version:o.version},400);
const first=testPay(half-1);({order:o}=await call('payments','POST',first,201));await call('orders/'+o.id+'/stage','PATCH',{stage:'antrean',version:o.version},400);
forged=structuredClone(o.data);forged.flags.ready=true;forged.stage='printing';forged.dp=1;await call('orders/'+o.id,'PUT',{data:forged,version:o.version},400);
({order:o}=await call('payments','POST',testPay(1),201));assert.equal(o.paid,half);assert.equal(o.readiness.canQueue,true);({order:o}=await call('orders/'+o.id+'/stage','PATCH',{stage:'antrean',version:o.version}));assert.equal(o.flags.ready,true);
await call('payments/'+first.id,'DELETE',{},400);assert.equal((await call('orders/'+o.id)).order.paid,half);
forged=structuredClone(o.data);forged.shipping+=2;await call('orders/'+o.id,'PUT',{data:forged,version:o.version},400);
await call('orders/'+o.id+'/stage','PATCH',{stage:'dikirim',version:o.version},400);
forged=structuredClone(o.data);forged.stage='dikirim';forged.shippingInfo.courier='JNE';await call('orders/'+o.id,'PUT',{data:forged,version:o.version},400);
forged=structuredClone(o.data);forged.shippingInfo.courier='JNE';({order:o}=await call('orders/'+o.id,'PUT',{data:forged,version:o.version}));({order:o}=await call('payments','POST',testPay(o.outstanding),201));({order:o}=await call('orders/'+o.id+'/stage','PATCH',{stage:'dikirim',version:o.version}));assert.equal(o.stage,'dikirim');await call('payments/'+first.id,'DELETE',{},400);assert.equal(o.invoiceRef,originalInvoice);
// Completing a shipped order removes it from active work while retaining finance/history.
const beforeDone=await call('dashboard');
await call('orders/'+o.id+'/complete','POST',{version:o.version-1,deliveredDate:today()},409);
await call('orders/'+o.id+'/complete','POST',{version:o.version,deliveredDate:'2026-02-30'},400);
await call('orders/'+o.id+'/complete','POST',{version:o.version,deliveredDate:'2099-12-31'},400);
forged=structuredClone(o.data);forged.shippingInfo.sentDate=today();({order:o}=await call('orders/'+o.id,'PUT',{data:forged,version:o.version}));
const yesterday=new Date(today()+'T12:00:00Z');yesterday.setUTCDate(yesterday.getUTCDate()-1);
await call('orders/'+o.id+'/complete','POST',{version:o.version,deliveredDate:yesterday.toISOString().slice(0,10)},400);
const paidBefore=o.paid,versionBefore=o.version,invoiceBefore=o.invoiceRef;
({order:o}=await call('orders/'+o.id+'/complete','POST',{version:o.version,deliveredDate:today()}));
assert.equal(o.stage,'selesai');assert.equal(o.shippingInfo.deliveredDate,today());assert.ok(o.completedAt);assert.equal(o.data.completedAt,o.completedAt);assert.equal(o.paid,paidBefore);assert.equal(o.invoiceRef,invoiceBefore);assert.equal(o.version,versionBefore+1);
assert.equal((await call('orders?stage=active')).items.some(x=>x.id===o.id),false);
assert.equal((await call('orders?stage=dikirim')).items.some(x=>x.id===o.id),false);
assert.equal((await call('orders?stage=selesai')).items.some(x=>x.id===o.id),true);
const afterDone=await call('dashboard');assert.equal(afterDone.counts.active,beforeDone.counts.active-1);assert.equal(afterDone.counts.completed,beforeDone.counts.completed+1);assert.equal(afterDone.priority.some(x=>x.id===o.id),false);assert.equal(afterDone.finance.received,beforeDone.finance.received);assert.ok(afterDone.activity.some(x=>x.title==='Pesanan selesai'&&x.order_id===o.id));
await call('orders/'+o.id+'/complete','POST',{version:versionBefore,deliveredDate:today()},409);
await call('orders/'+o.id+'/complete','POST',{version:o.version,deliveredDate:today()},400);
await call('payments/'+first.id,'DELETE',{},400);
const completionCopy=(await call('orders/'+o.id+'/duplicate','POST',{},201)).order;assert.equal(completionCopy.completedAt,'');assert.equal(completionCopy.shippingInfo.deliveredDate,'');await call('orders/'+completionCopy.id+'/complete','POST',{version:completionCopy.version,deliveredDate:today()},400);
// A legacy inconsistent shipped row with unpaid balance must still be rejected.
sql.prepare("UPDATE orders SET stage='dikirim' WHERE id=?").run(completionCopy.id);
await call('orders/'+completionCopy.id+'/complete','POST',{version:completionCopy.version,deliveredDate:today()},400);
assert.equal(sql.prepare('SELECT stage FROM orders WHERE id=?').get(completionCopy.id).stage,'dikirim');

let badMaterial=newOrder();badMaterial.customer.name='Wrong fabric QA';badMaterial.items[0].materialId='premium';badMaterial.items[0].fabricName='Milano';await call('orders','POST',{data:badMaterial},400);badMaterial.items[0].fabricName='Dropneedle';const {order:premium}=await call('orders','POST',{data:badMaterial},201);assert.equal(premium.result.rows[0].price,92000);assert.match(premium.result.rows[0].label,/Premium.*Dropneedle/);
const invalid=structuredClone(config);invalid.materials.push({id:'fourth',name:'Fourth',jersey:100000,pants:null,active:true,fabrics:['Other']});await call('settings','PUT',invalid,400);
assert.equal(validNumbering({prefix:'IS',separator:'-',dateFormat:'YYMMDD',digits:4}),true);assert.equal(validNumbering({prefix:'IS X',digits:9}),false);assert.equal(formatInvoiceNumber('2026-11-24',7,{prefix:'IS',separator:'-',dateFormat:'YYMMDD',digits:4}),'IS-261124-0007');assert.equal(formatInvoiceNumber('2026-11-24',7,{digits:100000000}).length<50,true);
const legacy=structuredClone(defaults);delete legacy.catalogVersion;legacy.materials=legacy.materials.filter(m=>m.id!=='pro');legacy.materials.push({id:'top',name:'Top Tier',jersey:95000,pants:39000},{id:'microcool',name:'Microcool',jersey:102000,pants:43000});const upgraded=currentConfig(legacy);assert.deepEqual(upgraded.materials.filter(m=>m.jersey!==null).map(m=>m.id),['reguler','premium','pro']);assert.equal(upgraded.materials.find(m=>m.id==='pro').jersey,102000);
console.log(`PASS: ${checks} API checks for exact 50% DP boundary, stage bypass prevention, full-payment shipping, safe payment corrections, invoice locking, three material tiers, fabric validation, completion validation, active/history/dashboard updates and retained payments.`);
