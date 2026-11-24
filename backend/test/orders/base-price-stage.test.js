// Ported from admin-dashboard/tests/base-price-stage.mjs. Assertions unchanged; grouped one rule per it().
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import config from '../../src/orders/lib/default-config.js';
import {newOrder,calculate,validateConfig,STAGES,BOARD,normalizeStage} from '../../src/orders/lib/domain.js';
import {singlePriceConfig} from '../../src/orders/lib/catalog.js';

describe('base prices and production stages', () => {
  let legacy, original, converted;

  it('has four production stages and maps the old Packing stage to QC', () => {
    assert.deepEqual(BOARD,['antrean','printing','jahit','qc']);assert.deepEqual(STAGES.find(x=>x[0]==='qc'),['qc','QC & Packing']);assert.ok(!STAGES.some(x=>x[0]==='packing'));assert.equal(normalizeStage('packing'),'qc');
  });

  it('charges one fixed unit price for jersey, pants and sets at every quantity boundary, with percent discount', () => {
    for(const quantity of [12,49,50,99,100,499,500,999,1000,2500]){const d=newOrder();d.items[0].qty=quantity;const r=calculate(d,config);assert.equal(r.rows[0].price,87000);assert.equal(r.total,quantity*87000);d.items[0].kind='pants';assert.equal(calculate(d,config).total,quantity*34000);d.items[0].kind='set';assert.equal(calculate(d,config).total,quantity*(87000+34000));d.discountType='percent';d.discount=10;assert.equal(calculate(d,config).total,Math.round(quantity*(87000+34000)*.9));}
  });

  it('converts old tiered settings to flat prices without mutating the stored settings', () => {
    legacy=structuredClone(config);delete legacy.pricingMode;for(const m of legacy.materials)for(const k of ['jersey','pants'])if(m[k]!==null)m[k]=[m[k],m[k]-1000,m[k]-2000,m[k]-3000,m[k]-4000];original=structuredClone(legacy);converted=singlePriceConfig(legacy);assert.equal(converted.pricingMode,'flat');assert.equal(converted.materials[0].jersey,87000);assert.equal(converted.materials.find(m=>m.id==='lotto').jersey,null);assert.deepEqual(legacy,original);validateConfig(converted);
  });

  it('keeps historical tiered prices for old snapshots, and a zero base price stays valid', () => {
    const d=newOrder();d.items[0].qty=1000;assert.equal(calculate(d,legacy).total,1000*83000,'Historical order snapshots keep their agreed unit price');assert.equal(calculate(d,converted).total,1000*87000);const zero=structuredClone(converted);zero.materials[0].jersey=0;assert.equal(calculate(d,zero).total,0,'A zero base price remains a valid available product');
  });
});
