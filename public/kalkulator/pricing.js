(function(g){'use strict';
// Price rules of the internal calculator. Prices, classes, extras, size fees and collars come from the website's price
// list (GET /kalkulator/harga.json = the CMS / order configuration). The arithmetic mirrors the order system
// (backend/src/orders/lib/domain.js calculate) for one design: tests/website/calculator-parity.test.ts compares both.
// Only the invoice identity (merchant, bank, logo) is kept locally in the browser.
const SIZES=['XS','S','M','L','XL','XXL','3XL','4XL','5XL'];
const money=n=>'Rp '+new Intl.NumberFormat('id-ID',{maximumFractionDigits:0}).format(n),number=n=>new Intl.NumberFormat('id-ID').format(n);
const today=()=>{const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;};
const int=(n,max=1e9)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0&&n<=max;
const text=(v,max)=>typeof v==='string'&&v.length<=max;
// "printing" is the pants extra; every other extra applies to the jersey (as in the order system).
const extraKind=id=>id==='printing'?'pants':'jersey';

/** Checks the price list from the server (untrusted JSON). Returns a list of problems; empty = usable. */
function validatePricing(p){
  if(!p||typeof p!=='object')return ['Daftar harga tidak terbaca.'];const e=[];
  if(!int(p.minOrder,1000)||p.minOrder<1)e.push('Minimum order tidak valid.');
  if(!text(p.priceLabel,100))e.push('Nama pricelist tidak valid.');
  const ok=(list,max,fn)=>Array.isArray(list)&&list.length<=max&&list.every(fn);
  if(!ok(p.materials,20,m=>m&&text(m.id,50)&&text(m.name,100)&&ok(m.fabrics,30,f=>text(f,100))&&(m.jersey===null||int(m.jersey))&&(m.pants===null||int(m.pants))))e.push('Daftar bahan tidak valid.');
  else if(!p.materials.some(m=>m.jersey!==null))e.push('Belum ada kelas jersey yang dijual.');
  if(!ok(p.extras,10,x=>x&&text(x.id,50)&&text(x.label,60)&&int(x.price)))e.push('Harga tambahan tidak valid.');
  if(!ok(p.sizeFees,9,x=>x&&SIZES.includes(x.size)&&int(x.price)))e.push('Biaya ukuran tidak valid.');
  if(!ok(p.collars,20,x=>x&&text(x.id,50)&&text(x.name,100)&&int(x.fee))||!p.collars.length)e.push('Daftar kerah tidak valid.');
  return e;
}
/** Local invoice identity. Version 3: prices are no longer stored here. */
function defaults(){return {version:3,invoiceTemplate:'reference2026',merchant:{name:'Insafi Sportswear',contact:'',email:'',address:'',bank:'',footer:'TERIMA KASIH ATAS KERJA SAMA ANDA!',logo:g.INSAFI_DEFAULT_LOGO||''}};}
function validateConfig(c){const e=[];if(!c||c.version!==3)return ['Format pengaturan tidak sesuai.'];if(!c.merchant||['name','contact','address','bank','footer','logo'].some(k=>typeof c.merchant[k]!=='string')||!c.merchant.name.trim())e.push('Nama usaha dan identitas tidak valid.');else{for(const [k,max] of [['name',100],['contact',200],['address',500],['bank',500],['footer',500]])if(c.merchant[k].length>max)e.push('Identitas usaha terlalu panjang.');if(c.merchant.logo&&(!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(c.merchant.logo)||c.merchant.logo.length>2800000))e.push('Logo harus PNG/JPG maksimal 2 MB.');}if(c.merchant?.email!==undefined&&(typeof c.merchant.email!=='string'||c.merchant.email.length>200))e.push('Email usaha tidak valid.');return e;}
/** A new order for this price list: first jersey class and fabric, first pants class, first (free) collar. */
function initial(p){const d=today(),jersey=p.materials.find(m=>m.jersey!==null),pants=p.materials.find(m=>m.pants!==null);return {product:'jersey',materialId:jersey?.id??'',fabricName:jersey?.fabrics[0]??'',pantsMaterialId:pants?.id??'',qty:p.minOrder,collarId:p.collars[0]?.id??'',extras:Object.fromEntries(p.extras.map(x=>[x.id,0])),sizes:Object.fromEntries(p.sizeFees.filter(x=>x.price>0).map(x=>[x.size,0])),sizeTarget:'jersey',discountType:'rupiah',discount:0,shipping:0,taxRate:0,dp:50,paid:0,customer:'',phone:'',address:'',invoiceNumber:'INV/'+d.replaceAll('-','')+'-001',invoiceDate:d,dueDate:'',note:''};}

function calculate(s,p){
  let e=validatePricing(p);if(e.length)return {errors:e};
  if(!s||!['jersey','pants','set'].includes(s.product))return {errors:['Pilih produk.']};
  const q=s.qty,j=s.product!=='pants',pa=s.product!=='jersey';
  if(!int(q,1e6)||q<p.minOrder)e.push('Jumlah pesanan minimal '+p.minOrder+' pcs untuk satu desain dan bahan yang sama.');
  const jm=p.materials.find(m=>m.id===s.materialId),pm=p.materials.find(m=>m.id===s.pantsMaterialId),collar=p.collars.find(x=>x.id===s.collarId);
  if(j&&(!jm||jm.jersey===null))e.push('Pilih bahan jersey yang tersedia.');
  if(j&&jm&&jm.fabrics.length&&!jm.fabrics.includes(s.fabricName))e.push('Pilih jenis kain yang sesuai kelas bahan.');
  if(pa&&(!pm||pm.pants===null))e.push('Pilih bahan celana yang tersedia.');
  if(j&&!collar)e.push('Pilih model kerah.');
  const counts=s.extras||{};
  for(const x of p.extras)if((extraKind(x.id)==='jersey'?j:pa)&&!int(counts[x.id]??0,int(q,1e6)?q:0))e.push('Jumlah '+x.label.toLowerCase()+' harus antara 0 dan '+q+' pcs.');
  const sizes=s.sizes||{},sizeTotal=Object.values(sizes).reduce((a,b)=>a+(Number(b)||0),0);
  if(Object.entries(sizes).some(([k,v])=>!SIZES.includes(k)||!int(v,1e6)))e.push('Jumlah ukuran tambahan tidak valid.');else if(sizeTotal>q)e.push('Total ukuran tambahan melebihi pesanan.');
  if(!['jersey','pants','both'].includes(s.sizeTarget))e.push('Penerapan biaya ukuran tidak valid.');
  if(!['rupiah','percent'].includes(s.discountType)||!Number.isFinite(s.discount)||s.discount<0||(s.discountType==='percent'?s.discount>100:!int(s.discount,1e12)))e.push('Diskon tidak valid; persentase maksimal 100%.');
  if(!Number.isFinite(s.taxRate)||s.taxRate<0||s.taxRate>100)e.push('Pajak harus antara 0–100%.');
  if(!int(s.shipping))e.push('Ongkir harus rupiah bulat mulai 0.');
  if(!Number.isFinite(s.dp)||s.dp<0||s.dp>100)e.push('DP harus antara 0–100%.');
  if(!int(s.paid,1e15))e.push('Pembayaran diterima tidak valid.');
  if(e.length)return {errors:e};
  const rows=[],add=(label,qty,price,detail='')=>{if(qty)rows.push({label,qty,price,total:qty*price,detail});};
  const long=j?(counts.long??0):0;
  if(j)add('Jersey '+jm.name+(s.fabricName?' · '+s.fabricName:''),q,jm.jersey,(q-long)+' pendek / '+long+' panjang · '+collar.name);
  if(pa)add('Celana '+pm.name,q,pm.pants);
  for(const x of p.extras)if((extraKind(x.id)==='jersey'?j:pa)&&counts[x.id])add(x.label,counts[x.id],x.price);
  if(j&&collar.fee)add('Kerah '+collar.name,q,collar.fee);
  const mult=s.product==='set'&&s.sizeTarget==='both'?2:1;
  for(const f of p.sizeFees)if(f.price&&sizes[f.size])add('Ukuran '+f.size,sizes[f.size],f.price*mult,s.product==='set'?'Biaya pada '+(s.sizeTarget==='both'?'jersey dan celana':s.sizeTarget==='pants'?'celana':'jersey'):'');
  const subtotal=rows.reduce((a,r)=>a+r.total,0),discount=s.discountType==='percent'?Math.round(subtotal*s.discount/100):s.discount;
  if(discount>subtotal)return {errors:['Diskon melebihi subtotal produk.']};
  const taxableBase=subtotal-discount,tax=Math.round(taxableBase*s.taxRate/100),total=taxableBase+tax+s.shipping;
  if(s.paid>total)return {errors:['Pembayaran diterima melebihi total invoice.']};
  return {errors:[],rows,subtotal,discount,tax,taxableBase,total,deposit:Math.round(total*s.dp/100),outstanding:total-s.paid,short:q-long,sizeCount:sizeTotal,perUnit:Math.round((subtotal-discount+tax)/q),status:total-s.paid===0?'LUNAS':s.paid>0?'DIBAYAR SEBAGIAN':'BELUM DIBAYAR'};
}
function invoiceErrors(s,r){const e=[...r.errors];if(!s.customer.trim())e.push('Isi nama pelanggan untuk membuat invoice.');if(!s.invoiceNumber.trim())e.push('Isi nomor invoice.');const date=x=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;const d=new Date(x+'T00:00:00Z');return !isNaN(d.valueOf())&&d.toISOString().slice(0,10)===x;};if(!date(s.invoiceDate))e.push('Tanggal invoice tidak valid.');if(s.dueDate&&(!date(s.dueDate)||s.dueDate<s.invoiceDate))e.push('Jatuh tempo harus pada atau setelah tanggal invoice.');return e;}
const api={SIZES,extraKind,money,number,today,defaults,initial,validatePricing,validateConfig,calculate,invoiceErrors};g.InsafiPricing=api;if(typeof module!=='undefined')module.exports=api;
})(globalThis);
