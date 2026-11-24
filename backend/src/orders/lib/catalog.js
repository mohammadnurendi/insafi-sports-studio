import {numberingSettings} from './invoice-number.js';
export const JERSEY_TIERS=[
{id:'reguler',name:'Reguler',fabrics:['Milano','Brazil','Waffle']},
{id:'premium',name:'Premium',fabrics:['Dropneedle','Embosh Straw','Embosh Topo','Rabbit','Smash']},
{id:'pro',name:'Pro',fabrics:['Oscar','Jacquard Plankton','Microcool','Microzen']}
];
export function singlePriceConfig(config){return {...config,pricingMode:'flat',materials:config.materials.map(m=>({...m,jersey:Array.isArray(m.jersey)?m.jersey[0]:m.jersey,pants:Array.isArray(m.pants)?m.pants[0]:m.pants}))};}
export function currentConfig(config){const c=singlePriceConfig(config),find=id=>c.materials.find(m=>m.id===id);if(c.catalogVersion===2)return {...c,invoiceNumbering:numberingSettings(c.invoiceNumbering)};const sources=[find('reguler'),find('premium'),find('pro')||find('microcool')||find('top')];const fallback=[{jersey:87000,pants:34000},{jersey:92000,pants:37000},{jersey:102000,pants:43000}];const materials=JERSEY_TIERS.map((tier,i)=>({...fallback[i],...sources[i],...tier,jersey:fallback[i].jersey,fabrics:[...tier.fabrics],description:tier.fabrics.join(', '),active:sources[i]?.active??true}));const extra=c.materials.filter(m=>m.jersey===null&&!materials.some(x=>x.id===m.id));return {...c,catalogVersion:2,materials:[...materials,...extra],invoiceNumbering:numberingSettings(c.invoiceNumbering)};}
