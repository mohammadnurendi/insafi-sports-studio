// Ported from admin-dashboard/tests/business-rules.mjs. Assertions unchanged; grouped one rule per it().
// The steps share one order (`o`) and run in order; a failure is reported under its rule instead of hiding the rest.
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import {makeHarness} from './legacy-harness.ts';
import {newOrder,today} from '../../src/orders/lib/domain.js';import {JERSEY_TIERS,currentConfig} from '../../src/orders/lib/catalog.js';import {formatInvoiceNumber,validNumbering} from '../../src/orders/lib/invoice-number.js';import defaults from '../../src/orders/lib/default-config.js';

describe('order business rules (ported dashboard suite)', () => {
  let call,pool,close;
  let config,file,o,originalInvoice,half,first,forged,beforeDone,paidBefore,versionBefore,invoiceBefore,completionCopy;
  const testPay=amount=>({id:crypto.randomUUID(),orderId:o.id,amount,date:today(),method:'Transfer'});
  before(async()=>{({call,pool,close}=await makeHarness());});
  after(()=>close());

  it('exposes exactly the three jersey material tiers', async () => {
    ({config}=await call('bootstrap'));assert.deepEqual(config.materials.filter(m=>m.jersey!==null).map(m=>({id:m.id,name:m.name,fabrics:m.fabrics})),JERSEY_TIERS);
  });

  it('a new order owes exactly half the total (rounded up) as DP', async () => {
    const f=new FormData();f.append('kind','design');f.append('file',new File([new Uint8Array([137,80,78,71,13,10,26,10])],'qa.png',{type:'image/png'}));({file}=await call('files','POST',f,201));
    let d=newOrder();d.customer.name='Payment boundary QA';d.items[0].qty=13;d.items[0].sizes[2].short=13;d.flags={designConfirmed:true,sizesComplete:true,specConfirmed:true,ready:false};d.attachmentIds=[file.id];d.shipping=1;({order:o}=await call('orders','POST',{data:d},201));originalInvoice=o.invoiceRef;half=Math.ceil(o.total/2);assert.equal(o.readiness.payment.shortfall,half);
  });

  it('cannot enter the production queue without DP', async () => {
    await call('orders/'+o.id+'/stage','PATCH',{stage:'antrean',version:o.version},400);
  });

  it('the client cannot forge the invoice number', async () => {
    forged=structuredClone(o.data);forged.invoiceRef='FORGED-001';await call('orders/'+o.id,'PUT',{data:forged,version:o.version},400);
  });

  it('one rupiah short of 50% still blocks the queue', async () => {
    first=testPay(half-1);({order:o}=await call('payments','POST',first,201));await call('orders/'+o.id+'/stage','PATCH',{stage:'antrean',version:o.version},400);
  });

  it('forging ready/stage/dp in the order data cannot bypass the DP rule', async () => {
    forged=structuredClone(o.data);forged.flags.ready=true;forged.stage='printing';forged.dp=1;await call('orders/'+o.id,'PUT',{data:forged,version:o.version},400);
  });

  it('exactly 50% DP allows queueing and marks the order ready', async () => {
    ({order:o}=await call('payments','POST',testPay(1),201));assert.equal(o.paid,half);assert.equal(o.readiness.canQueue,true);({order:o}=await call('orders/'+o.id+'/stage','PATCH',{stage:'antrean',version:o.version}));assert.equal(o.flags.ready,true);
  });

  it('voiding a payment that would drop a queued order below DP is refused', async () => {
    await call('payments/'+first.id,'DELETE',{},400);assert.equal((await call('orders/'+o.id)).order.paid,half);
  });

  it('raising the total so the paid DP falls below 50% is refused while in production', async () => {
    forged=structuredClone(o.data);forged.shipping+=2;await call('orders/'+o.id,'PUT',{data:forged,version:o.version},400);
  });

  it('cannot ship before full payment, by stage change or by editing the data', async () => {
    await call('orders/'+o.id+'/stage','PATCH',{stage:'dikirim',version:o.version},400);
    forged=structuredClone(o.data);forged.stage='dikirim';forged.shippingInfo.courier='JNE';await call('orders/'+o.id,'PUT',{data:forged,version:o.version},400);
  });

  it('ships once fully paid; payments of a shipped order cannot be voided; the invoice number never changes', async () => {
    forged=structuredClone(o.data);forged.shippingInfo.courier='JNE';({order:o}=await call('orders/'+o.id,'PUT',{data:forged,version:o.version}));({order:o}=await call('payments','POST',testPay(o.outstanding),201));({order:o}=await call('orders/'+o.id+'/stage','PATCH',{stage:'dikirim',version:o.version}));assert.equal(o.stage,'dikirim');await call('payments/'+first.id,'DELETE',{},400);assert.equal(o.invoiceRef,originalInvoice);
  });

  it('completion checks the version and the delivery date (real, not future, not before sending)', async () => {
    beforeDone=await call('dashboard');
    await call('orders/'+o.id+'/complete','POST',{version:o.version-1,deliveredDate:today()},409);
    await call('orders/'+o.id+'/complete','POST',{version:o.version,deliveredDate:'2026-02-30'},400);
    await call('orders/'+o.id+'/complete','POST',{version:o.version,deliveredDate:'2099-12-31'},400);
    forged=structuredClone(o.data);forged.shippingInfo.sentDate=today();({order:o}=await call('orders/'+o.id,'PUT',{data:forged,version:o.version}));
    // One day before the stored send date (not before 'today'), so a WIB midnight during the test cannot make it valid.
    const yesterday=new Date(o.data.shippingInfo.sentDate+'T12:00:00Z');yesterday.setUTCDate(yesterday.getUTCDate()-1);
    await call('orders/'+o.id+'/complete','POST',{version:o.version,deliveredDate:yesterday.toISOString().slice(0,10)},400);
  });

  it('completing keeps payments and invoice, sets the dates and bumps the version', async () => {
    paidBefore=o.paid;versionBefore=o.version;invoiceBefore=o.invoiceRef;
    ({order:o}=await call('orders/'+o.id+'/complete','POST',{version:o.version,deliveredDate:today()}));
    assert.equal(o.stage,'selesai');assert.equal(o.shippingInfo.deliveredDate,today());assert.ok(o.completedAt);assert.equal(o.data.completedAt,o.completedAt);assert.equal(o.paid,paidBefore);assert.equal(o.invoiceRef,invoiceBefore);assert.equal(o.version,versionBefore+1);
  });

  it('a completed order leaves the active lists and priorities; received money and activity stay', async () => {
    assert.equal((await call('orders?stage=active')).items.some(x=>x.id===o.id),false);
    assert.equal((await call('orders?stage=dikirim')).items.some(x=>x.id===o.id),false);
    assert.equal((await call('orders?stage=selesai')).items.some(x=>x.id===o.id),true);
    const afterDone=await call('dashboard');assert.equal(afterDone.counts.active,beforeDone.counts.active-1);assert.equal(afterDone.counts.completed,beforeDone.counts.completed+1);assert.equal(afterDone.priority.some(x=>x.id===o.id),false);assert.equal(afterDone.finance.received,beforeDone.finance.received);assert.ok(afterDone.activity.some(x=>x.title==='Pesanan selesai'&&x.order_id===o.id));
  });

  it('a completed order cannot be completed again and its payments cannot be voided', async () => {
    await call('orders/'+o.id+'/complete','POST',{version:versionBefore,deliveredDate:today()},409);
    await call('orders/'+o.id+'/complete','POST',{version:o.version,deliveredDate:today()},400);
    await call('payments/'+first.id,'DELETE',{},400);
  });

  it('a duplicate starts uncompleted; an unpaid order cannot complete even if its row says shipped', async () => {
    completionCopy=(await call('orders/'+o.id+'/duplicate','POST',{},201)).order;assert.equal(completionCopy.completedAt,'');assert.equal(completionCopy.shippingInfo.deliveredDate,'');await call('orders/'+completionCopy.id+'/complete','POST',{version:completionCopy.version,deliveredDate:today()},400);
    // A legacy inconsistent shipped row with unpaid balance must still be rejected.
    await pool.query("UPDATE orders SET stage='dikirim' WHERE id=?",[completionCopy.id]);
    await call('orders/'+completionCopy.id+'/complete','POST',{version:completionCopy.version,deliveredDate:today()},400);
    {const [[row]]=await pool.query('SELECT stage FROM orders WHERE id=?',[completionCopy.id]);assert.equal(row.stage,'dikirim');}
  });

  it('the fabric must belong to the chosen material; premium uses its own price', async () => {
    let badMaterial=newOrder();badMaterial.customer.name='Wrong fabric QA';badMaterial.items[0].materialId='premium';badMaterial.items[0].fabricName='Milano';await call('orders','POST',{data:badMaterial},400);badMaterial.items[0].fabricName='Dropneedle';const {order:premium}=await call('orders','POST',{data:badMaterial},201);assert.equal(premium.result.rows[0].price,92000);assert.match(premium.result.rows[0].label,/Premium.*Dropneedle/);
  });

  it('settings with a fourth jersey tier are rejected', async () => {
    const invalid=structuredClone(config);invalid.materials.push({id:'fourth',name:'Fourth',jersey:100000,pants:null,active:true,fabrics:['Other']});await call('settings','PUT',invalid,400);
  });

  it('invoice number formats are validated and bounded in length', () => {
    assert.equal(validNumbering({prefix:'IS',separator:'-',dateFormat:'YYMMDD',digits:4}),true);assert.equal(validNumbering({prefix:'IS X',digits:9}),false);assert.equal(formatInvoiceNumber('2026-11-24',7,{prefix:'IS',separator:'-',dateFormat:'YYMMDD',digits:4}),'IS-261124-0007');assert.equal(formatInvoiceNumber('2026-11-24',7,{digits:100000000}).length<50,true);
  });

  it('old catalog settings upgrade to the three current tiers', () => {
    const legacy=structuredClone(defaults);delete legacy.catalogVersion;legacy.materials=legacy.materials.filter(m=>m.id!=='pro');legacy.materials.push({id:'top',name:'Top Tier',jersey:95000,pants:39000},{id:'microcool',name:'Microcool',jersey:102000,pants:43000});const upgraded=currentConfig(legacy);assert.deepEqual(upgraded.materials.filter(m=>m.jersey!==null).map(m=>m.id),['reguler','premium','pro']);assert.equal(upgraded.materials.find(m=>m.id==='pro').jersey,102000);
  });
});
