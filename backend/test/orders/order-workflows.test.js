// Ported from admin-dashboard/tests/order-workflows.mjs. Assertions unchanged; grouped one rule per it().
// The sleeve-edit steps build on each other, so they share `d` and `i` and run in order.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {newItem,newOrder,calculate} from '../../src/orders/lib/domain.js';
import {setLongSleeves,setSizeCount,setItemQuantity,sizeTotals,sizesComplete,productionReadiness} from '../../src/orders/lib/order-edit.js';
import config from '../../src/orders/lib/default-config.js';

describe('order editing workflows', () => {
  let d=newOrder(),i=d.items[0];i.qty=24;i.sizes.find(s=>s.size==='M').short=24;

  it('setting long sleeves moves pieces from short to long without changing the total', () => {
    const before=structuredClone(i);i=setLongSleeves(i,8);assert.equal(before.sizes.find(s=>s.size==='M').short,24);assert.deepEqual(sizeTotals(i),{short:16,long:8,qty:0});assert.equal(i.sizes.find(s=>s.size==='M').long,8);assert.equal(i.qty,24);assert.ok(sizesComplete(i));
    i=setLongSleeves(i,0);assert.deepEqual(sizeTotals(i),{short:24,long:0,qty:0});assert.ok(sizesComplete(i));
  });

  it('editing one size count rebalances the long-sleeve target', () => {
    i=setSizeCount(i,i.sizes.findIndex(s=>s.size==='L'),'long',8);assert.deepEqual(sizeTotals(i),{short:16,long:8,qty:0});assert.equal(i.extras.long,8);assert.ok(sizesComplete(i));
    i=setSizeCount(i,i.sizes.findIndex(s=>s.size==='M'),'short',20);assert.deepEqual(sizeTotals(i),{short:20,long:4,qty:0});assert.equal(i.extras.long,4);assert.ok(sizesComplete(i));
  });

  it('clamps invalid long-sleeve counts to 0..quantity', () => {
    i=setLongSleeves(i,999);assert.equal(i.extras.long,24);assert.deepEqual(sizeTotals(i),{short:0,long:24,qty:0});i=setLongSleeves(i,-2);assert.equal(i.extras.long,0);
  });

  it('a partially filled long-sleeve row does not double count, and long sleeves are charged once', () => {
    let empty=newItem();empty.qty=24;empty=setLongSleeves(empty,8);empty=setSizeCount(empty,2,'long',3);assert.equal(empty.extras.long,8,'A partially filled long sleeve row must not double count the overall target');assert.equal(sizeTotals(empty).long,3);d.items=[empty];assert.equal(calculate(d,config).long,8);assert.equal(calculate(d,config).total,24*87000+80000);
  });

  it('quantity cannot drop below the sizes already entered; raising it makes sizes incomplete', () => {
    assert.throws(()=>setItemQuantity(i,12),/Kurangi rincian ukuran/);i=setItemQuantity(i,30);assert.equal(i.qty,30);assert.equal(sizesComplete(i),false);
  });

  it('production queue requires design file, complete sizes and confirmed specs', () => {
    d=newOrder();d.items[0].qty=24;let r=productionReadiness(d);assert.equal(r.canQueue,false);assert.ok(r.missing.some(x=>x.key==='designFile'));assert.ok(r.missing.some(x=>x.key.startsWith('sizes-')&&x.label.includes('0/24')));assert.ok(r.missing.some(x=>x.key==='specConfirmed'));
    d.items[0].sizes.find(s=>s.size==='M').short=24;d.attachmentIds=['test-image'];d.flags={designConfirmed:true,sizesComplete:true,specConfirmed:true,ready:false};assert.equal(productionReadiness(d).canQueue,true,'The queue action can mark ready when the real prerequisite confirmations are complete');d.flags.specConfirmed=false;assert.equal(productionReadiness(d).canQueue,false);
  });

  it('400 repeated edits keep the split, per-size quantities and pricing consistent', () => {
    d=newOrder();d.items[0].qty=24;d.items[0].sizes[2].short=24;for(let n=0;n<400;n++){const row=n%9,key=n%2?'short':'long';d.items[0]=n%3?setSizeCount(d.items[0],row,key,(n*7)%25):setLongSleeves(d.items[0],(n*11)%25);const t=sizeTotals(d.items[0]);assert.ok(t.short+t.long<=24);assert.ok(t.long<=d.items[0].extras.long);assert.ok(t.short<=24-d.items[0].extras.long);calculate(d,config);}
  });
});
