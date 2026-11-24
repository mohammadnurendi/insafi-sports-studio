// Ported from admin-dashboard/tests/integration.mjs. Assertions unchanged; grouped one rule per it().
// The steps share one order (`o`) and run in order; a failure is reported under its rule instead of hiding the rest.
// Not ported (obsolete): the single-password login, its cookie attributes and the old rate limit; see auth.test.ts.
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import {makeHarness} from './legacy-harness.ts';
import {newOrder,newItem,calculate,today} from '../../src/orders/lib/domain.js';

describe('order API (ported dashboard integration suite)', () => {
  let call,pool,close;
  let config,d,o,pid,p,queuedDone,bulkSaved;
  before(async()=>{({call,pool,close}=await makeHarness());});
  after(()=>close());

  it('refuses order access without a session', async () => {
    await call('orders','GET',undefined,401,{as:'none'});
  });

  it('creates an order with long-sleeve surcharge; total, outstanding and paid start right', async () => {
    ({config}=await call('bootstrap'));assert.equal(config.minOrder,12);
    d=newOrder();d.customer={name:'Garuda QA',contact:'Test PIC',phone:'081234567890',address:'Bandung',email:''};d.items[0].qty=24;d.items[0].extras.long=8;d.items[0].sizes.find(s=>s.size==='M').short=16;d.items[0].sizes.find(s=>s.size==='L').long=8;({order:o}=await call('orders','POST',{data:d},201));assert.equal(o.total,24*87000+8*10000);assert.equal(o.outstanding,o.total);assert.equal(o.paid,0);
  });

  it('search, filters and dashboard find the order; % is matched literally', async () => {
    assert.equal((await call('orders?q=Garuda')).total,1);assert.equal((await call('orders?q=%25')).total,0);assert.equal((await call('search?q=Garuda')).orders.length,1);assert.equal((await call('dashboard')).counts.active,1);
  });

  it('cannot queue production without a final design file', async () => {
    assert.ok(o.readiness.missing.some(x=>x.key==='designFile'));const blocked=await call('orders/'+o.id+'/stage','PATCH',{stage:'antrean',version:o.version},400);assert.match(blocked.error,/Unggah gambar desain final/);
  });

  it('rejects sizes marked complete that do not add up', async () => {
    let bad=structuredClone(o.data);bad.flags.sizesComplete=true;bad.items[0].sizes[0].short=1;await call('orders/'+o.id,'PUT',{data:bad,version:o.version},400);
  });

  it('accepts a private design upload and links it to the order', async () => {
    const f=new FormData();f.append('kind','design');f.append('file',new File([new Uint8Array([137,80,78,71,13,10,26,10])],'test.png',{type:'image/png'}));const {file}=await call('files','POST',f,201);assert.ok(file.id);await call('files/'+file.id);d=structuredClone(o.data);d.attachmentIds=[file.id];d.flags={designConfirmed:true,sizesComplete:true,specConfirmed:true,ready:true};d.stage='brief';({order:o}=await call('orders/'+o.id,'PUT',{data:d,version:o.version}));assert.equal(o.stage,'brief');
  });

  it('rejects an edit with a stale version (409)', async () => {
    await call('orders/'+o.id,'PUT',{data:d,version:o.version-1},409);
  });

  it('converts old tiered settings; new prices reach an existing order only when refreshed', async () => {
    const storedLegacy=structuredClone(config);delete storedLegacy.pricingMode;for(const m of storedLegacy.materials)for(const type of ['jersey','pants'])if(m[type]!==null)m[type]=[m[type],m[type]-1000,m[type]-2000,m[type]-3000,m[type]-4000];await pool.query("INSERT INTO settings(`key`,`value`,updated_at) VALUES('config',?,?)",[JSON.stringify(storedLegacy),storedLegacy.updatedAt]);({config}=await call('bootstrap'));assert.equal(config.pricingMode,'flat');assert.equal(config.materials[0].jersey,87000);config.materials[0].jersey=99000;({config}=await call('settings','PUT',config));const oldTotal=o.total;({order:o}=await call('orders/'+o.id,'PUT',{data:o.data,version:o.version}));assert.equal(o.total,oldTotal);({order:o}=await call('orders/'+o.id,'PUT',{data:o.data,version:o.version,refreshPrices:true}));assert.equal(o.total,24*99000+80000);
  });

  it('records a payment once (idempotent replay), refuses overpay, and an unpaid order cannot finish or be deleted', async () => {
    pid=crypto.randomUUID();p={id:pid,orderId:o.id,amount:1000000,date:today(),method:'Transfer',note:'DP'};({order:o}=await call('payments','POST',p,201));assert.equal(o.paid,1000000);const freshFinance=(await call('orders/'+o.id)).order;assert.equal(freshFinance.paid,1000000);assert.ok(freshFinance.payments.some(x=>x.id===pid));assert.equal((await call('payments','POST',p)).replayed,true);await call('payments','POST',{...p,id:crypto.randomUUID(),amount:o.total},400);assert.equal((await call('orders?payment=partial')).total,1);await call('orders/'+o.id+'/stage','PATCH',{stage:'selesai',version:o.version},400);await call('orders/'+o.id,'DELETE',{},400);
    let d2=structuredClone(o.data);d2.stage='selesai';await call('orders/'+o.id,'PUT',{data:d2,version:o.version},400);
  });

  it('voiding a payment recalculates paid; paying in full clears the balance', async () => {
    ({order:o}=await call('payments/'+pid,'DELETE',{}));assert.equal(o.paid,0);({order:o}=await call('payments','POST',{...p,id:crypto.randomUUID(),amount:o.total},201));assert.equal(o.outstanding,0);assert.equal((await call('dashboard')).finance.received,o.total);
  });

  it('a paid order completes; its duplicate starts unpaid with a new ref; a customer with orders cannot be deleted', async () => {
    ({order:o}=await call('orders/'+o.id+'/stage','PATCH',{stage:'selesai',version:o.version}));assert.equal(o.stage,'selesai');const {order:copy}=await call('orders/'+o.id+'/duplicate','POST',{},201);assert.equal(copy.paid,0);assert.equal(copy.stage,'baru');assert.notEqual(copy.ref,o.ref);const customer=await call('customers/'+o.customerId);assert.equal(customer.orders.total,2);await call('customers/'+o.customerId,'DELETE',{},400);await call('orders/'+copy.id,'DELETE',{});assert.equal((await call('orders')).total,1);
  });

  it('mixed items count toward the minimum; long sleeves per item stay within its quantity', () => {
    let mix=newOrder();mix.customer.name='Mixed';mix.items[0].qty=6;const v=newItem();v.qty=6;v.collarId='polo';mix.items.push(v);assert.equal(calculate(mix,config).qty,12);mix.items[0].extras.long=7;assert.throws(()=>calculate(mix,config),/0–6/);
  });

  it('paginates the payments list', async () => {
    assert.equal((await call('payments?limit=1&page=1')).items.length,1);assert.equal((await call('payments?limit=1&page=2')).items.length,1);
  });

  it('queueing needs the 50% DP; once paid, the order enters the queue marked ready', async () => {
    const queuedDraft=structuredClone(o.data);queuedDraft.stage='brief';queuedDraft.invoiceRef='';queuedDraft.flags.ready=false;const {order:queuedNew}=await call('orders','POST',{data:queuedDraft},201);assert.equal(queuedNew.readiness.canQueue,false);assert.ok(queuedNew.readiness.missing.some(x=>x.key==='dp'));await call('payments','POST',{id:crypto.randomUUID(),orderId:queuedNew.id,amount:Math.ceil(queuedNew.total/2),date:today(),method:'Transfer'},201);({order:queuedDone}=await call('orders/'+queuedNew.id+'/stage','PATCH',{stage:'antrean',version:queuedNew.version}));assert.equal(queuedDone.stage,'antrean');assert.equal(queuedDone.flags.ready,true);
  });

  it('the old Packing stage is merged into QC in filters, dashboard and order data', async () => {
    const qcData=structuredClone(queuedDone.data);qcData.stage='brief';qcData.invoiceRef='';const {order:qcNew}=await call('orders','POST',{data:qcData},201);await call('payments','POST',{id:crypto.randomUUID(),orderId:qcNew.id,amount:Math.ceil(qcNew.total/2),date:today(),method:'Transfer'},201);await call('orders/'+qcNew.id+'/stage','PATCH',{stage:'packing',version:qcNew.version});await pool.query("UPDATE orders SET stage='packing',data=JSON_SET(data,'$.stage','packing') WHERE id=?",[queuedDone.id]);const merged=await call('orders?stage=qc');assert.equal(merged.total,2);assert.ok(merged.items.every(x=>x.stage==='qc'));assert.equal((await call('orders?stage=packing')).total,2);const grouped=(await call('dashboard')).stages;assert.equal(grouped.qc,2);assert.equal(grouped.packing,undefined);assert.equal((await call('orders/'+queuedDone.id)).order.data.stage,'qc');
  });

  it('bulk orders use the flat price with percent discount', async () => {
    const bulk=newOrder();bulk.customer.name='Bulk flat QA';bulk.items[0].qty=1000;bulk.discountType='percent';bulk.discount=10;({order:bulkSaved}=await call('orders','POST',{data:bulk},201));assert.equal(bulkSaved.total,1000*99000*.9);assert.equal(bulkSaved.result.rows[0].price,99000);
  });

  it('invoice numbers cannot be edited, follow the configured format, and existing ones never change', async () => {
    const changedInvoice=structuredClone(bulkSaved.data);changedInvoice.invoiceRef='EDIT-999';await call('orders/'+bulkSaved.id,'PUT',{data:changedInvoice,version:bulkSaved.version},400);let numbered=(await call('bootstrap')).config;numbered.invoiceNumbering={prefix:'IS',separator:'-',dateFormat:'YYMMDD',digits:4};await call('settings','PUT',numbered);const nextData=newOrder();nextData.customer.name='Number QA';const {order:nextOrder}=await call('orders','POST',{data:nextData},201);assert.match(nextOrder.invoiceRef,/^IS-\d{6}-\d{4}$/);assert.equal((await call('orders/'+o.id)).order.invoiceRef,o.invoiceRef);
  });
});
