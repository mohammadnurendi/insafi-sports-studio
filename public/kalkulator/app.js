(function(){'use strict';
const P=InsafiPricing,$=s=>document.querySelector(s),form=$('#orderForm'),sf=$('#settingsForm'),clone=x=>JSON.parse(JSON.stringify(x));
// Version 3 keys. The v2 keys held the old 4-class x 5-tier prices: they are ignored, never used as "last prices".
// From v2 only the invoice identity (merchant) is carried over, since it is not a price.
const CK='insafi-price-desk-v3-settings',OK='insafi-price-desk-v3-order',PK='insafi-price-desk-v3-prices',OLD_CK='insafi-price-desk-v2-settings';
const labels={jersey:'Jersey',pants:'Celana',set:'Jersey + celana'};
let pricing=null,config=P.defaults(),state=null,result,logoDraft='',timer;

const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
function persist(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}}
function upgradeConfig(c){if(!c||!c.merchant)return null;const d=P.defaults();return {...d,merchant:{...d.merchant,...c.merchant,email:c.merchant.email??d.merchant.email,logo:c.merchant.logo||d.merchant.logo}};}
{const c=upgradeConfig(read(CK))||upgradeConfig(read(OLD_CK));if(c&&!P.validateConfig(c).length)config=c;}

function toast(t){$('#toast').textContent=t;$('#toast').classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('visible'),4500);}
function errors(node,e){node.hidden=!e.length;node.textContent=e.join(' ');}
function download(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),15000);}
function el(tag,props={},...children){const n=document.createElement(tag);Object.assign(n,props);n.append(...children);return n;}
const dateTime=iso=>{try{return new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jakarta'}).format(new Date(iso));}catch{return iso;}};

// ---------- prices: from the website, else the last copy kept in this browser (marked as possibly outdated) ----------
async function loadPrices(){
  let notice='';
  try{
    const r=await fetch('harga.json',{cache:'no-store',credentials:'omit'});
    const body=await r.json();
    if(r.ok&&!P.validatePricing(body.pricing).length){
      persist(PK,{pricing:body.pricing,savedAt:new Date().toISOString()});
      return {pricing:body.pricing,notice:body.stale?'Website belum bisa menghubungi server harga: harga ini salinan terakhir website dan mungkin sudah usang. Cek lagi sebelum mengirim penawaran.':''};
    }
    notice='Harga dari website tidak bisa dipakai saat ini.';
  }catch{notice='Harga dari website tidak bisa dimuat (offline atau server bermasalah).';}
  const saved=read(PK);
  if(saved&&!P.validatePricing(saved.pricing).length)return {pricing:saved.pricing,notice:notice+' Memakai harga terakhir yang tersimpan di browser ini ('+dateTime(saved.savedAt)+'). Harga mungkin sudah usang.'};
  return {pricing:null,notice:notice+' Belum ada harga tersimpan di browser ini, jadi kalkulator belum bisa dipakai. Coba muat ulang saat online.'};
}

// ---------- form built from the price list ----------
function options(select,list){select.replaceChildren(...list.map(([value,label])=>el('option',{value,textContent:label})));}
function buildForm(){
  options(form.elements.materialId,pricing.materials.filter(m=>m.jersey!==null).map(m=>[m.id,m.name+' · '+P.money(m.jersey)]));
  options(form.elements.pantsMaterialId,pricing.materials.filter(m=>m.pants!==null).map(m=>[m.id,m.name+' · '+P.money(m.pants)]));
  options(form.elements.collarId,pricing.collars.map(c=>[c.id,c.name+(c.fee?' · +'+P.money(c.fee):' · gratis')]));
  $('#extrasFields').replaceChildren();
  for(const x of pricing.extras){if(x.id==='long')continue;const i=el('input',{type:'number',name:'extra-'+x.id,min:'0',step:'1',inputMode:'numeric'});i.setAttribute('aria-label','Jumlah '+x.label.toLowerCase());const l=el('label',{className:'extra-label'},el('span',{},el('strong',{textContent:x.label}),el('small',{textContent:'+'+P.money(x.price)+' / pcs'})),i);l.dataset.kind=P.extraKind(x.id);$('#extrasFields').append(l);}
  $('#sizeFields').replaceChildren();
  for(const f of pricing.sizeFees.filter(f=>f.price>0)){const i=el('input',{type:'number',name:'size-'+f.size,min:'0',step:'1',inputMode:'numeric'});i.setAttribute('aria-label','Jumlah ukuran '+f.size);$('#sizeFields').append(el('label',{},f.size,el('small',{textContent:'+'+P.money(f.price)}),i));}
  const long=pricing.extras.find(x=>x.id==='long');$('#sleevesCard').dataset.available=long?'1':'';$('#longRate').textContent=long?'+'+P.money(long.price)+' / pcs tangan panjang':'';
  $('#minOrderNote').textContent='Minimum '+pricing.minOrder+' pcs / desain';form.elements.qty.min=pricing.minOrder;
  $('#priceLabel').textContent=pricing.priceLabel||'Pricelist website';
  buildPriceTables();
}
// Fabric choices follow the jersey class; rebuilt only when the class changes so the chosen fabric stays selected.
let fabricsFor=null;
function fabrics(){const m=pricing.materials.find(x=>x.id===state.materialId),list=m?.fabrics||[],sel=form.elements.fabricName;if(fabricsFor!==state.materialId){options(sel,list.map(f=>[f,f]));fabricsFor=state.materialId;}if(list.includes(state.fabricName))sel.value=state.fabricName;else state.fabricName=sel.value||'';$('#fabricField').hidden=state.product==='pants'||!list.length;}
function buildPriceTables(){
  const table=(title,head,rows)=>el('div',{className:'table-scroll'},el('table',{},el('caption',{textContent:title}),el('thead',{},el('tr',{},...head.map(t=>{const th=el('th',{textContent:t});th.scope='col';return th;}))),el('tbody',{},...rows.map(r=>el('tr',{},...r.map((v,i)=>{if(i)return el('td',{textContent:v});const th=el('th',{textContent:v});th.scope='row';return th;}))))));
  $('#priceTables').replaceChildren(
    table('Harga dasar per pcs',['Kelas bahan','Jersey','Celana'],pricing.materials.map(m=>[m.name+(m.fabrics.length?' ('+m.fabrics.join(', ')+')':''),m.jersey===null?'—':P.money(m.jersey),m.pants===null?'—':P.money(m.pants)])),
    table('Tambahan per pcs',['Tambahan','Harga'],pricing.extras.map(x=>[x.label,P.money(x.price)])),
    table('Biaya ukuran per pcs',['Ukuran','Harga'],pricing.sizeFees.map(f=>[f.size,f.price?P.money(f.price):'tanpa tambahan'])),
    table('Kerah',['Model','Biaya per pcs'],pricing.collars.map(c=>[c.name,c.fee?P.money(c.fee):'gratis'])));
  $('#pricesSource').textContent=(pricing.priceLabel||'Pricelist')+' · minimum '+pricing.minOrder+' pcs';
}

// ---------- order state <-> form ----------
function fillOrder(){for(const [k,v] of Object.entries(state)){if(k==='extras')for(const [id,n] of Object.entries(v)){const i=form.elements[id==='long'?'long':'extra-'+id];if(i)i.value=n;}else if(k==='sizes')for(const [size,n] of Object.entries(v)){if(form.elements['size-'+size])form.elements['size-'+size].value=n;}else if(form.elements[k]&&k!=='fabricName')form.elements[k].value=v;}fabrics();}
function readOrder(){const num=i=>i.value===''?NaN:Number(i.value);for(const k of Object.keys(state)){if(k==='extras')for(const id of Object.keys(state.extras)){const i=form.elements[id==='long'?'long':'extra-'+id];if(i)state.extras[id]=Number(i.value||0);}else if(k==='sizes')for(const size of Object.keys(state.sizes))state.sizes[size]=Number(form.elements['size-'+size]?.value||0);else if(form.elements[k]){const i=form.elements[k];state[k]=i.type==='number'?num(i):i.value;}}fabrics();}
function restoreOrder(){const s=read(OK),fresh=P.initial(pricing);if(!s||typeof s!=='object')return fresh;const merged={...fresh,...s,extras:{...fresh.extras},sizes:{...fresh.sizes}};for(const id of Object.keys(fresh.extras))if(Number.isSafeInteger(s.extras?.[id]))merged.extras[id]=s.extras[id];for(const size of Object.keys(fresh.sizes))if(Number.isSafeInteger(s.sizes?.[size]))merged.sizes[size]=s.sizes[size];const ok=!P.calculate(merged,pricing).errors.length&&['customer','phone','address','invoiceNumber','invoiceDate','dueDate','note'].every(k=>typeof merged[k]==='string');return ok?merged:fresh;}

// ---------- settings (invoice identity only) ----------
for(const [key,label,max,multi] of [['name','Nama usaha',100,false],['contact','Kontak / telepon',200,false],['email','Email usaha',200,false],['address','Alamat usaha',500,true],['bank','Informasi rekening pembayaran',500,true],['footer','Pesan penutup invoice',500,true]]){const i=document.createElement(multi?'textarea':'input');i.name='merchant-'+key;i.maxLength=max;if(multi)i.rows=key==='bank'?3:2;else i.type='text';$('#merchantFields').append(el('label',{className:'spaced'},label,i));}
function logoPreview(){$('#logoPreview').hidden=!logoDraft;$('#logoEmpty').hidden=!!logoDraft;$('#removeLogo').hidden=!logoDraft;if(logoDraft)$('#logoPreview').src=logoDraft;else $('#logoPreview').removeAttribute('src');}
function fillSettings(){for(const k of ['name','contact','email','address','bank','footer'])sf.elements['merchant-'+k].value=config.merchant[k];logoDraft=config.merchant.logo;logoPreview();}
function readSettings(){const c=clone(config);for(const k of ['name','contact','email','address','bank','footer'])c.merchant[k]=sf.elements['merchant-'+k].value.trim();c.merchant.logo=logoDraft;return c;}
function saveSettings(){const c=readSettings(),e=P.validateConfig(c);errors($('#settingsErrors'),e);if(e.length){$('#settingsErrors').scrollIntoView({block:'center'});return false;}config=c;const saved=persist(CK,c);if(pricing)render();$('#settingsStatus').textContent=saved?'Identitas invoice tersimpan di browser ini. Ekspor untuk cadangan.':'Penyimpanan browser ditolak. Gunakan Ekspor pengaturan agar perubahan tidak hilang.';toast(saved?'Identitas invoice tersimpan.':'Pengaturan aktif selama sesi ini. Ekspor untuk menyimpan cadangan.');return true;}
function setPage(page){const s=page==='settings';$('#settingsPage').hidden=!s;$('#calculatorPage').hidden=s;document.querySelectorAll('[data-page]').forEach(b=>{b.classList.toggle('active',b.dataset.page===page);if(b.dataset.page===page)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});try{history.replaceState(null,'',s?'#pengaturan':'#kalkulator');}catch{}window.scrollTo(0,0);}

// ---------- summary ----------
function line(label,value,detail='',extra=''){const a=el('span',{textContent:label});if(detail)a.append(el('small',{textContent:detail}));return el('div',{className:'receipt-line '+extra},a,el('strong',{textContent:value}));}
function render(){
  const j=state.product!=='pants',p=state.product!=='jersey',set=state.product==='set',unit=set?'set':'pcs';
  $('#jerseyField').hidden=!j;$('#collarField').hidden=!j;$('#pantsField').hidden=!p;$('#sleevesCard').hidden=!j||!$('#sleevesCard').dataset.available;$('#extrasNote').hidden=!j;$('#sizeTargetField').hidden=!set;$('#unit').textContent=unit;fabrics();
  document.querySelectorAll('[data-kind]').forEach(e=>e.hidden=e.dataset.kind==='jersey'?!j:!p);
  document.querySelectorAll('[data-product]').forEach(b=>{b.classList.toggle('active',b.dataset.product===state.product);b.setAttribute('aria-pressed',b.dataset.product===state.product);});
  const long=state.extras.long??0,short=state.qty-long;$('#shortCount').textContent=Number.isInteger(short)&&short>=0?P.number(short)+' pcs':'—';
  $('#brandLogo').hidden=!config.merchant.logo;$('#wordmark').hidden=!!config.merchant.logo;if(config.merchant.logo)$('#brandLogo').src=config.merchant.logo;else $('#brandLogo').removeAttribute('src');
  const jm=pricing.materials.find(m=>m.id===state.materialId),pm=pricing.materials.find(m=>m.id===state.pantsMaterialId);
  $('#summaryType').textContent=labels[state.product].toUpperCase();$('#summaryName').textContent=state.customer.trim()||(set?'Jersey + celana':labels[state.product]+' '+((j?jm:pm)?.name||''));
  $('#tier').textContent=[j&&jm?'Jersey '+P.money(jm.jersey):'',p&&pm?'Celana '+P.money(pm.pants):''].filter(Boolean).join(' · ')||'—';$('#nextTier').textContent='Harga flat, tidak bergantung jumlah';
  result=P.calculate(state,pricing);const valid=!result.errors.length;errors($('#orderErrors'),result.errors);
  for(const id of ['downloadPdf','previewInvoice','copyQuote'])$('#'+id).disabled=!valid;$('#receipt').replaceChildren();
  if(!valid){$('#total').textContent='—';$('#summaryQty').textContent='Lengkapi data pesanan';$('#average').textContent='Periksa pesan di bawah.';$('#deposit').textContent='—';$('#remaining').textContent='—';$('#sizeSummary').textContent='';return;}
  const r=result;$('#summaryQty').textContent=P.number(state.qty)+' '+unit;
  for(const item of r.rows)$('#receipt').append(line(item.label,P.money(item.total),P.money(item.price)+' × '+P.number(item.qty)+' pcs'+(item.detail?' · '+item.detail:'')));
  $('#receipt').append(line('Subtotal produk',P.money(r.subtotal),'','subtotal'));if(r.discount)$('#receipt').append(line('Diskon'+(state.discountType==='percent'?' '+state.discount+'%':''),'−'+P.money(r.discount)));$('#receipt').append(line('Pajak '+state.taxRate+'%',P.money(r.tax)));$('#receipt').append(line('Ongkir',P.money(state.shipping)));
  $('#total').textContent=P.money(r.total);$('#average').textContent=P.money(r.perUnit)+' / '+unit+' termasuk pajak, di luar ongkir';$('#dpLabel').textContent='Target DP '+state.dp+'%';$('#deposit').textContent=P.money(r.deposit);$('#remaining').textContent=P.money(r.outstanding);
  $('#sizeSummary').textContent=P.number(state.qty-r.sizeCount)+' '+unit+' tanpa biaya ukuran · '+r.sizeCount+' '+unit+' ukuran tambahan';
  $('#saveStatus').textContent=persist(OK,state)?'Pesanan tersimpan di browser ini.':'Penyimpanan browser tidak tersedia; data hanya aktif selama sesi ini.';
}
function validateInvoice(){readOrder();render();const e=P.invoiceErrors(state,result);errors($('#orderErrors'),e);if(e.length){toast(e[0]);if(!state.customer.trim())form.elements.customer.focus();return false;}return true;}
function quote(){const r=result,lines=['PENAWARAN '+config.merchant.name.toUpperCase(),...(state.customer.trim()?['Pelanggan: '+state.customer.trim()]:[]),'Produk: '+labels[state.product],'Jumlah: '+P.number(state.qty)+' '+(state.product==='set'?'set':'pcs')+(pricing.priceLabel?' · '+pricing.priceLabel:'')];for(const item of r.rows)lines.push(item.label+': '+P.number(item.qty)+' × '+P.money(item.price)+' = '+P.money(item.total)+(item.detail?' ('+item.detail+')':''));lines.push('Subtotal: '+P.money(r.subtotal),'Diskon: '+P.money(r.discount),'Pajak '+state.taxRate+'%: '+P.money(r.tax),'Ongkir: '+P.money(state.shipping),'TOTAL: '+P.money(r.total),'Target DP '+state.dp+'%: '+P.money(r.deposit),'Pembayaran diterima: '+P.money(state.paid),'Sisa tagihan aktual: '+P.money(r.outstanding),'','Harga dasar termasuk desain dan packaging.');if(state.note.trim())lines.push('Catatan: '+state.note.trim());return lines.join('\n');}

// ---------- events ----------
form.addEventListener('submit',e=>e.preventDefault());
for(const event of ['input','change'])form.addEventListener(event,()=>{if(!pricing)return;readOrder();render();});
document.querySelectorAll('[data-product]').forEach(b=>b.addEventListener('click',()=>{if(!pricing)return;readOrder();state.product=b.dataset.product;render();}));
$('#minus').addEventListener('click',()=>{if(!pricing)return;readOrder();state.qty=Math.max(pricing.minOrder,(Number(state.qty)||pricing.minOrder)-1);fillOrder();render();});
$('#plus').addEventListener('click',()=>{if(!pricing)return;readOrder();state.qty=Math.min(1e6,(Number(state.qty)||pricing.minOrder-1)+1);fillOrder();render();});
$('#resetOrder').addEventListener('click',()=>{if(!pricing||!confirm('Reset data pesanan dan invoice saat ini?'))return;state=P.initial(pricing);fillOrder();render();toast('Pesanan baru siap diisi.');});
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>setPage(b.dataset.page)));$('#editPrices').addEventListener('click',()=>setPage('settings'));$('.brand').addEventListener('click',e=>{e.preventDefault();setPage('calculator');});window.addEventListener('hashchange',()=>setPage(location.hash==='#pengaturan'?'settings':'calculator'));
sf.addEventListener('submit',e=>{e.preventDefault();saveSettings();});$('#saveSettingsTop').addEventListener('click',saveSettings);sf.addEventListener('input',()=>$('#settingsStatus').textContent='Ada perubahan. Klik Simpan pengaturan agar diterapkan.');
$('#exportSettings').addEventListener('click',()=>{if(!saveSettings())return;download(new Blob([JSON.stringify({app:'insafi-price-desk',settings:config},null,2)],{type:'application/json'}),'Insafi-Pengaturan-'+P.today()+'.json');});
$('#importSettings').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>3200000)throw Error('File terlalu besar.');const parsed=JSON.parse(await file.text()),c=parsed.app==='insafi-price-desk'?upgradeConfig(parsed.settings):null,er=P.validateConfig(c);if(er.length)throw Error(er.join(' '));if(!confirm('Ganti identitas invoice dengan pengaturan dari file ini? Harga tetap mengikuti website.'))return;config=c;fillSettings();const saved=persist(CK,c);if(pricing)render();errors($('#settingsErrors'),[]);toast(saved?'Pengaturan berhasil diimpor.':'Diimpor untuk sesi ini; penyimpanan browser tidak tersedia.');}catch(err){toast('Impor gagal: '+err.message);}finally{e.target.value='';}});
$('#logoFile').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(!['image/png','image/jpeg'].includes(file.type)||file.size>2000000)throw Error('Gunakan PNG / JPG maksimal 2 MB.');const uri=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});await new Promise((resolve,reject)=>{const img=new Image();img.onload=resolve;img.onerror=()=>reject(Error('File gambar tidak terbaca.'));img.src=uri;});logoDraft=uri;logoPreview();toast('Logo siap. Simpan pengaturan untuk menerapkan.');}catch(err){toast(err.message);}finally{e.target.value='';}});
$('#removeLogo').addEventListener('click',()=>{logoDraft=P.defaults().merchant.logo;logoPreview();toast('Logo bawaan dipilih. Simpan untuk menerapkan.');});
$('#copyQuote').addEventListener('click',async()=>{if(!pricing||result.errors.length)return;const text=quote();try{await navigator.clipboard.writeText(text);toast('Penawaran disalin. Siap ditempel ke WhatsApp.');}catch{const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy');}catch{}t.remove();if(ok)toast('Penawaran disalin.');else{download(new Blob([text],{type:'text/plain;charset=utf-8'}),'Penawaran-Insafi.txt');toast('Penawaran diunduh sebagai file teks.');}}});
$('#previewInvoice').addEventListener('click',()=>{if(!validateInvoice())return;$('#invoicePreview').replaceChildren(InsafiInvoice.buildHTML(state,config,result));$('#printArea').replaceChildren(InsafiInvoice.buildHTML(state,config,result));$('#invoiceDialog').showModal();});
$('#closeInvoice').addEventListener('click',()=>$('#invoiceDialog').close());
$('#printInvoice').addEventListener('click',()=>{const old=document.title;document.title=state.invoiceNumber+' - '+state.customer;window.print();document.title=old;});
$('#downloadPdf').addEventListener('click',async()=>{if(!validateInvoice())return;const b=$('#downloadPdf');b.disabled=true;b.textContent='Menyiapkan PDF…';try{const bytes=await InsafiInvoice.makePDF(clone(state),clone(config),clone(result));download(new Blob([bytes],{type:'application/pdf'}),(state.invoiceNumber+'-'+state.customer).replace(/[^a-zA-Z0-9._-]/g,'-').slice(0,140)+'.pdf');toast('Invoice PDF siap diunduh.');}catch(err){toast('PDF gagal dibuat. Gunakan Pratinjau & cetak untuk menyimpan PDF.');console.error(err);}finally{b.disabled=false;b.textContent='Unduh invoice PDF';}});

// ---------- start ----------
fillSettings();setPage(location.hash==='#pengaturan'?'settings':'calculator');
for(const n of form.elements)n.disabled=true;
loadPrices().then(({pricing:p,notice})=>{
  $('#priceStatus').hidden=!notice;$('#priceStatus').textContent=notice;$('#priceStatus').classList.toggle('blocking',!p);
  if(!p){$('#priceLabel').textContent='Harga belum tersedia';$('#priceUpdated').textContent='';for(const id of ['downloadPdf','previewInvoice','copyQuote'])$('#'+id).disabled=true;$('#total').textContent='—';$('#priceTables').replaceChildren(el('p',{className:'fine muted',textContent:'Harga belum tersedia.'}));return;}
  pricing=p;for(const n of form.elements)n.disabled=false;
  $('#priceUpdated').textContent=notice?'Mungkin sudah usang':'Dari website · '+dateTime(new Date().toISOString());
  buildForm();state=restoreOrder();fillOrder();render();
});
})();
