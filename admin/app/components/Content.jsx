'use client';
// Website content (CMS, Tahap 5). Super admin only; the backend enforces it (403 for CS), the menu only hides it.
// Every save is a new revision (draft); "Terbitkan" makes the newest revision public; old revisions can be restored.
// Prices are not edited here: they are the order configuration in Pengaturan (single source for orders and the site).
import {useEffect, useState} from 'react';
import {Plus, Save, Send, EyeOff, Archive, ArchiveRestore, RotateCcw, ImagePlus, X, ArrowUp, ArrowDown, ExternalLink} from 'lucide-react';
import {api} from '../lib/client';
import {money, dateLabel} from '../lib/domain';
import {useApp, useData, Button, Field, TextField, Panel, PageHead, Badge, Empty, Loading, ErrorBox, Modal} from './ui';

const TABS = [
  ['product', 'Produk'], ['material', 'Bahan'], ['size_chart', 'Size chart'], ['portfolio', 'Portofolio'],
  ['contact', 'Kontak'], ['page', 'Halaman'], ['pricing', 'Harga'], ['preview', 'Pratinjau situs'],
];
const STATUS = {draft: ['Draf', 'amber'], published: ['Terbit', 'green'], changed: ['Ada perubahan', 'lime'], unpublished: ['Diturunkan', ''], archived: ['Arsip', '']};
const KINDS = ['Kategori', 'Produk Jadi', 'Pilihan Desain', 'Pilihan Motif', 'Referensi Kerah'];

// Field specs drive one generic form for every content type (kept in step with backend/src/content/schemas.ts).
const SPEC = {
  product: [
    ['name', 'Nama', 'text'], ['code', 'Kode', 'text'], ['kind', 'Jenis', 'select', KINDS], ['category', 'Kategori olahraga', 'text'],
    ['tagline', 'Tagline', 'text'], ['description', 'Deskripsi', 'textarea'], ['features', 'Fitur', 'list'], ['colors', 'Nama warna', 'list'],
    ['palette', 'Palet (#RRGGBB)', 'list'], ['homeLabel', 'Label di beranda', 'text'], ['featured', 'Tampil di beranda', 'check'],
    ['fullKit', 'Set lengkap (baju + celana)', 'check'], ['pairedSlug', 'Slug pasangan motif', 'text'], ['materialId', 'Bahan yang disarankan', 'material'],
    ['vectorFile', 'Berkas vektor SVG (statis website)', 'text'], ['images', 'Foto', 'images'],
  ],
  material: [['materialId', 'Bahan (dari Pengaturan harga)', 'material'], ['description', 'Deskripsi', 'textarea'], ['highlights', 'Keunggulan', 'list'], ['images', 'Foto', 'images']],
  size_chart: [['group', 'Kelompok', 'text'], ['note', 'Catatan', 'textarea'], ['rows', 'Ukuran (cm)', 'rows']],
  portfolio: [['title', 'Judul', 'text'], ['sport', 'Olahraga', 'text'], ['tag', 'Label', 'text'], ['date', 'Tanggal', 'date'], ['description', 'Deskripsi', 'textarea'], ['images', 'Foto', 'images']],
  contact: [['whatsapp', 'WhatsApp (angka, diawali 62)', 'text'], ['instagram', 'Instagram (tanpa @)', 'text'], ['email', 'Email', 'text'], ['address', 'Alamat', 'textarea'], ['hours', 'Jam layanan', 'textarea']],
  page: [['name', 'Nama halaman', 'text'], ['title', 'Judul', 'text'], ['intro', 'Pembuka', 'textarea'], ['hero', 'Foto utama', 'hero'], ['sections', 'Bagian teks', 'sections'], ['gallery', 'Galeri', 'gallery']],
};
const BLANK = {
  product: {code: '', name: '', kind: 'Pilihan Desain', category: '', tagline: '', description: '', features: [], colors: [], palette: [], homeLabel: '', featured: false, fullKit: false, pairedSlug: '', materialId: '', vectorFile: '', images: []},
  material: {materialId: '', description: '', highlights: [], images: []},
  size_chart: {group: '', unit: 'cm', note: '', rows: [{size: 'M', width: 50, length: 70}]},
  portfolio: {title: '', sport: '', tag: '', description: '', date: '', images: []},
  contact: {whatsapp: '62', instagram: '', email: '', address: '', hours: ''},
  page: {name: '', title: '', intro: '', hero: null, sections: [], gallery: []},
};
// List fields keep what is typed (spaces, empty lines) while editing; they are tidied only when saving.
const tidy = (type, data) => Object.fromEntries(Object.entries(data).map(([k, v]) => [k, SPEC[type].some(([f, , kind]) => f === k && kind === 'list') ? v.map((x) => x.trim()).filter(Boolean) : v]));
// The public website, for "Lihat di website" (a build-time setting of this static admin; not a secret).
const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_ORIGIN || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:8080')).replace(/\/+$/, '');
const SITE_PAGES = [['/', 'Beranda'], ['/katalog', 'Katalog'], ['/material', 'Material'], ['/size-chart', 'Size chart'], ['/how-to-order', 'Cara pesan'], ['/portofolio', 'Portofolio'], ['/contact', 'Kontak']];

// Opens the real website with the drafts, in a new tab. The token (max. 10 minutes, drafts only) goes in the URL;
// the website answers it with no-store + noindex + no-referrer. The tab is opened before the request so that the
// browser does not block it as a pop-up, and without an opener link back to the admin.
function ViewOnSite() {
  const [path, setPath] = useState('/');
  const [busy, setBusy] = useState(false);
  const {notify} = useApp();
  async function view() {
    const tab = window.open('about:blank', '_blank');
    if (tab) tab.opener = null;
    setBusy(true);
    try {
      const {token} = await api('content/preview-token', {method: 'POST', body: {}});
      const url = `${SITE_ORIGIN}${path}?preview=${encodeURIComponent(token)}`;
      if (tab) tab.location.replace(url); else notify('Tab baru diblokir browser. Izinkan pop-up untuk admin ini.');
    } catch (e) { tab?.close(); notify(e.message); }
    finally { setBusy(false); }
  }
  return <div className="actions">
    <select aria-label="Halaman yang dibuka" value={path} onChange={(e) => setPath(e.target.value)}>{SITE_PAGES.map(([p, label]) => <option key={p} value={p}>{label}</option>)}</select>
    <Button icon={ExternalLink} busy={busy} disabled={!SITE_ORIGIN} title={SITE_ORIGIN ? 'Buka website dengan draf (berlaku 10 menit)' : 'NEXT_PUBLIC_SITE_ORIGIN belum diatur saat build admin'} onClick={view}>Lihat di website</Button>
  </div>;
}

const titleOf = (type, d) => d.name || d.title || d.group || d.materialId || d.whatsapp || '(tanpa judul)';

export default function ContentAdmin({itemId}) {
  const [tab, setTab] = useState(0);
  const [revision, setRevision] = useState(0);
  const [creating, setCreating] = useState(null);
  const [busy, setBusy] = useState(false);
  const {notify} = useApp();
  const type = TABS[tab][0];
  const open = (id) => { setCreating(null); window.location.hash = '#konten/' + id; };
  const back = () => { window.location.hash = '#konten'; setRevision((r) => r + 1); };

  if (itemId) return <ItemEditor id={itemId} onBack={back}/>;
  if (creating) return <ItemEditor type={creating} onBack={() => { setCreating(null); setRevision((r) => r + 1); }} onCreated={open}/>;

  async function publishAll() {
    if (!window.confirm('Terbitkan semua draf dan perubahan yang belum terbit?')) return;
    setBusy(true);
    try { const r = await api('content/publish-drafts', {method: 'POST', body: {}}); notify(`${r.published} konten diterbitkan.`); setRevision((x) => x + 1); }
    catch (e) { notify(e.message); }
    finally { setBusy(false); }
  }

  return <>
    <PageHead title="Konten website" subtitle="Isi situs publik. Simpan sebagai draf, periksa di pratinjau, lalu terbitkan. Setiap versi tersimpan dan bisa dipulihkan.">
      <ViewOnSite/>
      <Button busy={busy} icon={Send} onClick={publishAll}>Terbitkan semua draf</Button>
    </PageHead>
    <div className="tabs" role="tablist" aria-label="Jenis konten">
      {TABS.map(([k, label], i) => <button key={k} type="button" role="tab" id={'content-tab-' + i} aria-selected={tab === i} aria-controls="content-tabpanel" tabIndex={tab === i ? 0 : -1} className={tab === i ? 'active' : ''} onClick={() => setTab(i)}
        onKeyDown={(e) => { const n = {ArrowRight: (i + 1) % TABS.length, ArrowLeft: (i - 1 + TABS.length) % TABS.length, Home: 0, End: TABS.length - 1}[e.key]; if (n === undefined) return; e.preventDefault(); setTab(n); document.getElementById('content-tab-' + n)?.focus(); }}>{label}</button>)}
    </div>
    <div role="tabpanel" id="content-tabpanel" aria-labelledby={'content-tab-' + tab} tabIndex={0} className="stack">
      {type === 'pricing' ? <PricingTab key={revision}/> : type === 'preview' ? <SitePreview key={revision}/> : <ItemList key={type + revision} type={type} onOpen={open} onNew={() => setCreating(type)}/>}
    </div>
  </>;
}

function ItemList({type, onOpen, onNew}) {
  const {data, error, loading} = useData('content?type=' + type);
  const items = data?.items ?? [];
  const single = type === 'contact';
  return <Panel title={TABS.find((t) => t[0] === type)[1]} action={!(single && items.length) && <Button kind="primary" icon={Plus} onClick={onNew}>Tambah</Button>}>
    <ErrorBox error={error}/>
    {loading && !data ? <Loading/> : !items.length ? <Empty title="Belum ada konten" text="Tambahkan konten pertama untuk jenis ini."/> :
      <div className="table-wrap"><table>
        <thead><tr><th>Judul</th><th>Slug</th><th>Status</th><th>Diubah</th><th><span className="sr-only">Aksi</span></th></tr></thead>
        <tbody>{items.map((it) => <tr key={it.id}>
          <td><strong>{titleOf(type, it.draft)}</strong>{type === 'product' && <small>{it.draft.kind}{it.draft.code ? ' · ' + it.draft.code : ''}</small>}</td>
          <td><code>{it.slug}</code></td>
          <td><Badge tone={STATUS[it.status][1]}>{STATUS[it.status][0]}</Badge></td>
          <td>{dateLabel(String(it.updatedAt).slice(0, 10))}</td>
          <td><Button kind="small" onClick={() => onOpen(it.id)}>Buka</Button></td>
        </tr>)}</tbody>
      </table></div>}
  </Panel>;
}

function ItemEditor({id, type: newType, onBack, onCreated}) {
  const {notify, setUnsaved} = useApp();
  const {data: loaded, error: loadError, loading, set: setLoaded} = useData(id ? 'content/' + id : 'me');
  const {data: boot} = useData('bootstrap');
  const [draft, setDraft] = useState(null);
  const [slug, setSlug] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const item = loaded?.item;
  const type = item?.type ?? newType;
  const data = draft ?? (id ? loaded?.draft : BLANK[newType]);
  const dirty = draft !== null;
  const materials = boot?.config?.materials ?? [];
  useEffect(() => { setUnsaved(dirty); return () => setUnsaved(false); }, [dirty, setUnsaved]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  if (id && loading && !loaded) return <Loading/>;
  if (id && loadError) return <><Button kind="text" onClick={onBack}>← Kembali</Button><ErrorBox error={loadError}/></>;
  if (!data) return <Loading/>;

  const run = async (fn, done) => {
    setBusy(true); setError('');
    try { const r = await fn(); if (done) notify(done); return r; }
    catch (e) { setError(e.message); return null; }
    finally { setBusy(false); }
  };
  const reload = async () => { setLoaded(await api('content/' + id)); setDraft(null); };

  async function save() {
    if (!id) {
      const r = await run(() => api('content', {method: 'POST', body: {type, slug, data: tidy(type, data)}}), 'Draf dibuat.');
      if (r) onCreated(r.item.id);
      return;
    }
    if (await run(() => api(`content/${id}/draft`, {method: 'PUT', body: {baseRevision: item.latestRevision, data: tidy(type, data)}}), 'Draf tersimpan.')) await reload();
  }
  const act = async (path, body, done, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    if (await run(() => api(`content/${id}/${path}`, {method: 'POST', body}), done)) await reload();
  };
  const archive = async (archived) => {
    if (archived && !window.confirm('Arsipkan? Konten ini tidak lagi tampil di situs.')) return;
    if (await run(() => api('content/' + id, {method: 'PATCH', body: {archived}}), archived ? 'Diarsipkan.' : 'Dikeluarkan dari arsip.')) await reload();
  };

  return <div className="stack">
    <Button kind="text" onClick={() => { if (!dirty || window.confirm('Perubahan belum disimpan. Tinggalkan?')) onBack(); }}>← Semua konten</Button>
    <PageHead eyebrow={TABS.find((t) => t[0] === type)[1].toUpperCase()} title={titleOf(type, data)}
      subtitle={item ? `Slug ${item.slug} · versi terbaru ${item.latestRevision}${item.publishedRevision ? ` · terbit versi ${item.publishedRevision}` : ' · belum terbit'}` : 'Konten baru'}>
      {item && <Badge tone={STATUS[item.status][1]}>{STATUS[item.status][0]}</Badge>}
    </PageHead>
    <ErrorBox error={error}/>
    {error && /diubah di tempat lain|versi yang lebih baru/.test(error) && <Button onClick={reload}>Muat ulang versi terbaru</Button>}
    <div className="order-layout">
      <div className="order-main stack">
        <Panel title="Isi">
          <div className="stack">
            {!id && <TextField label="Slug (alamat, huruf kecil dan tanda hubung)" required value={slug} pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={80} onChange={(e) => setSlug(e.target.value.toLowerCase())}/>}
            <Form spec={SPEC[type]} data={data} materials={materials} onChange={setDraft} disabled={item?.archived}/>
          </div>
        </Panel>
        <div className="actions wrap">
          <Button kind="primary" icon={Save} busy={busy} disabled={!dirty && !!id || item?.archived} onClick={save}>{id ? 'Simpan draf' : 'Buat draf'}</Button>
          {item && !item.archived && <Button icon={Send} busy={busy} disabled={dirty || item.status === 'published'} onClick={() => act('publish', {revision: item.latestRevision}, 'Diterbitkan.', `Terbitkan versi ${item.latestRevision}? Langsung tampil di situs.`)}>Terbitkan</Button>}
          {item?.publishedRevision && <Button icon={EyeOff} busy={busy} onClick={() => act('unpublish', {}, 'Tidak lagi tampil di situs.', 'Turunkan dari situs?')}>Batalkan terbit</Button>}
          {item && <Button kind={item.archived ? '' : 'danger subtle'} icon={item.archived ? ArchiveRestore : Archive} busy={busy} onClick={() => archive(!item.archived)}>{item.archived ? 'Keluarkan dari arsip' : 'Arsipkan'}</Button>}
        </div>
      </div>
      <aside className="order-side stack">
        <Panel title="Pratinjau draf"><ItemPreview type={type} data={data} materials={materials}/></Panel>
        {loaded?.revisions && <Panel title="Riwayat versi">
          <ol className="stack" aria-label="Riwayat versi">{loaded.revisions.map((r) => <li key={r.revision}>
            <strong>Versi {r.revision}</strong>{r.revision === item.publishedRevision && <> <Badge tone="green">Terbit</Badge></>}
            <small> {dateLabel(String(r.createdAt).slice(0, 10))}{r.createdBy ? ' · ' + r.createdBy : ''}{r.note ? ' · ' + r.note : ''}</small>
            {r.revision !== item.latestRevision && !item.archived && <Button kind="small" icon={RotateCcw} busy={busy}
              onClick={() => act('restore', {revision: r.revision, baseRevision: item.latestRevision}, `Versi ${r.revision} dipulihkan sebagai draf baru.`, `Pulihkan versi ${r.revision} sebagai draf baru? Terbitkan setelahnya agar tampil di situs.`)}>Pulihkan</Button>}
          </li>)}</ol>
        </Panel>}
      </aside>
    </div>
  </div>;
}

function Form({spec, data, materials, onChange, disabled}) {
  const set = (k, v) => onChange({...data, [k]: v});
  return <div className="stack">{spec.map(([k, label, kind, options]) => {
    const v = data[k];
    if (kind === 'text') return <TextField key={k} label={label} disabled={disabled} value={v} onChange={(e) => set(k, e.target.value)}/>;
    if (kind === 'date') return <TextField key={k} label={label} type="date" disabled={disabled} value={v} onChange={(e) => set(k, e.target.value)}/>;
    if (kind === 'textarea') return <Field key={k} label={label}><textarea rows={4} disabled={disabled} value={v} onChange={(e) => set(k, e.target.value)}/></Field>;
    if (kind === 'check') return <label key={k} className="check-inline"><input type="checkbox" disabled={disabled} checked={!!v} onChange={(e) => set(k, e.target.checked)}/><span>{label}</span></label>;
    if (kind === 'select') return <Field key={k} label={label}><select disabled={disabled} value={v} onChange={(e) => set(k, e.target.value)}>{options.map((o) => <option key={o}>{o}</option>)}</select></Field>;
    if (kind === 'material') return <Field key={k} label={label}><select disabled={disabled} value={v} onChange={(e) => set(k, e.target.value)}><option value="">—</option>{materials.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></Field>;
    if (kind === 'list') return <Field key={k} label={label} hint="Satu per baris."><textarea rows={3} disabled={disabled} value={v.join('\n')} onChange={(e) => set(k, e.target.value.split('\n'))}/></Field>;
    if (kind === 'images') return <ImagesField key={k} label={label} value={v} roles disabled={disabled} onChange={(x) => set(k, x)}/>;
    if (kind === 'gallery') return <ImagesField key={k} label={label} value={v} captions disabled={disabled} onChange={(x) => set(k, x)}/>;
    if (kind === 'hero') return <ImagesField key={k} label={label} value={v ? [v] : []} max={1} disabled={disabled} onChange={(x) => set(k, x[0] ? {mediaId: x[0].mediaId, role: 'main'} : null)}/>;
    if (kind === 'rows') return <RowsField key={k} label={label} value={v} disabled={disabled} onChange={(x) => set(k, x)}/>;
    if (kind === 'sections') return <SectionsField key={k} label={label} value={v} disabled={disabled} onChange={(x) => set(k, x)}/>;
    return null;
  })}</div>;
}

const move = (list, i, d) => { const n = [...list]; [n[i], n[i + d]] = [n[i + d], n[i]]; return n; };

function ImagesField({label, value, onChange, roles, captions, max = 12, disabled}) {
  const [picking, setPicking] = useState(false);
  const {data} = useData('media?ids=' + value.map((x) => x.mediaId).join(','));
  const byId = new Map((data?.items ?? []).map((m) => [m.id, m]));
  return <fieldset className="stack" disabled={disabled}>
    <legend>{label}</legend>
    {value.map((img, i) => { const m = byId.get(img.mediaId); return <div key={img.mediaId + i} className="actions wrap">
      {m ? <img src={m.variants[0].webp} alt={m.alt} width={96} height={Math.round(96 * m.height / m.width)}/> : <span className="muted">Gambar {img.mediaId.slice(0, 8)}…</span>}
      {roles && <select aria-label="Peran foto" value={img.role} onChange={(e) => onChange(value.map((x, j) => j === i ? {...x, role: e.target.value} : x))}><option value="main">Utama</option><option value="full">Gambar penuh</option><option value="detail">Detail</option></select>}
      {captions && <input aria-label="Keterangan foto" placeholder="Keterangan" maxLength={300} value={img.caption} onChange={(e) => onChange(value.map((x, j) => j === i ? {...x, caption: e.target.value} : x))}/>}
      <button type="button" className="icon-btn" aria-label="Naikkan" disabled={i === 0} onClick={() => onChange(move(value, i, -1))}><ArrowUp size={16}/></button>
      <button type="button" className="icon-btn" aria-label="Turunkan" disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))}><ArrowDown size={16}/></button>
      <button type="button" className="icon-btn danger" aria-label="Lepas foto" onClick={() => onChange(value.filter((_, j) => j !== i))}><X size={16}/></button>
    </div>; })}
    {value.length < max && <Button type="button" icon={ImagePlus} onClick={() => setPicking(true)}>Pilih foto</Button>}
    {picking && <MediaPicker onClose={() => setPicking(false)} onPick={(m) => { onChange([...value, captions ? {mediaId: m.id, caption: ''} : {mediaId: m.id, role: 'main'}]); setPicking(false); }}/>}
  </fieldset>;
}

function MediaPicker({onClose, onPick}) {
  const [page, setPage] = useState(1);
  const [rev, setRev] = useState(0);
  const {data, error, loading} = useData('media?page=' + page, rev);
  const [file, setFile] = useState(null);
  const [alt, setAlt] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  async function upload(e) {
    e.preventDefault(); setBusy(true); setErr('');
    try { const f = new FormData(); f.append('file', file); f.append('alt', alt); const r = await api('media', {method: 'POST', body: f}); onPick(r.media); }
    catch (x) { setErr(x.message); }
    finally { setBusy(false); setRev((n) => n + 1); }
  }
  return <Modal title="Pustaka media" wide onClose={onClose}>
    <div className="modal-body stack">
      <form className="actions wrap" onSubmit={upload}>
        <Field label="Unggah foto baru (JPG, PNG, WebP, AVIF; maks. 25 MB)"><input type="file" required accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => setFile(e.target.files?.[0] ?? null)}/></Field>
        <TextField label="Teks alternatif (wajib)" required minLength={3} maxLength={300} value={alt} onChange={(e) => setAlt(e.target.value)}/>
        <Button kind="primary" type="submit" busy={busy}>Unggah dan pakai</Button>
      </form>
      <ErrorBox error={err || error}/>
      {loading && !data ? <Loading/> : <div className="actions wrap" role="list" aria-label="Foto tersedia">{(data?.items ?? []).map((m) =>
        <button key={m.id} type="button" role="listitem" className="btn" onClick={() => onPick(m)} title={m.alt}>
          <img src={m.variants[0].webp} alt={m.alt} width={120} height={Math.round(120 * m.height / m.width)} loading="lazy"/>
        </button>)}</div>}
      {data && data.total > data.limit && <div className="actions"><Button disabled={page === 1} onClick={() => setPage(page - 1)}>Sebelumnya</Button><span>{page} / {Math.ceil(data.total / data.limit)}</span><Button disabled={page * data.limit >= data.total} onClick={() => setPage(page + 1)}>Berikutnya</Button></div>}
    </div>
  </Modal>;
}

function RowsField({label, value, onChange, disabled}) {
  const setRow = (i, k, v) => onChange(value.map((r, j) => j === i ? {...r, [k]: v} : r));
  return <fieldset className="stack" disabled={disabled}><legend>{label}</legend>
    <div className="table-wrap"><table><thead><tr><th>Ukuran</th><th>Lebar</th><th>Panjang</th><th><span className="sr-only">Aksi</span></th></tr></thead>
      <tbody>{value.map((r, i) => <tr key={i}>
        <td><input aria-label={`Ukuran baris ${i + 1}`} maxLength={10} value={r.size} onChange={(e) => setRow(i, 'size', e.target.value)}/></td>
        <td><input aria-label={`Lebar baris ${i + 1}`} type="number" min={1} max={300} value={r.width} onChange={(e) => setRow(i, 'width', Number(e.target.value))}/></td>
        <td><input aria-label={`Panjang baris ${i + 1}`} type="number" min={1} max={300} value={r.length} onChange={(e) => setRow(i, 'length', Number(e.target.value))}/></td>
        <td><button type="button" className="icon-btn danger" aria-label={`Hapus baris ${i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))}><X size={16}/></button></td>
      </tr>)}</tbody></table></div>
    <Button type="button" icon={Plus} onClick={() => onChange([...value, {size: '', width: 50, length: 70}])}>Tambah baris</Button>
  </fieldset>;
}

function SectionsField({label, value, onChange, disabled}) {
  const setAt = (i, k, v) => onChange(value.map((s, j) => j === i ? {...s, [k]: v} : s));
  return <fieldset className="stack" disabled={disabled}><legend>{label}</legend>
    {value.map((s, i) => <div key={i} className="panel stack">
      <div className="form-grid">
        <TextField label="Kunci (huruf kecil-tanda-hubung)" value={s.key} onChange={(e) => setAt(i, 'key', e.target.value.toLowerCase())}/>
        <TextField label="Judul bagian" value={s.heading} onChange={(e) => setAt(i, 'heading', e.target.value)}/>
      </div>
      <Field label="Isi"><textarea rows={3} value={s.body} onChange={(e) => setAt(i, 'body', e.target.value)}/></Field>
      <div className="actions">
        <button type="button" className="icon-btn" aria-label="Naikkan bagian" disabled={i === 0} onClick={() => onChange(move(value, i, -1))}><ArrowUp size={16}/></button>
        <button type="button" className="icon-btn" aria-label="Turunkan bagian" disabled={i === value.length - 1} onClick={() => onChange(move(value, i, 1))}><ArrowDown size={16}/></button>
        <Button type="button" kind="danger subtle" onClick={() => onChange(value.filter((_, j) => j !== i))}>Hapus bagian</Button>
      </div>
    </div>)}
    <Button type="button" icon={Plus} onClick={() => onChange([...value, {key: 'bagian-' + (value.length + 1), heading: '', body: ''}])}>Tambah bagian</Button>
  </fieldset>;
}

// Draft preview inside the admin ("Lihat di website" shows the real website with drafts). Text is
// rendered as React text nodes: never as HTML.
function ItemPreview({type, data, materials}) {
  const ids = [...(data.images ?? []), ...(data.hero ? [data.hero] : []), ...(data.gallery ?? [])].map((x) => x.mediaId);
  const {data: lib} = useData('media?ids=' + ids.join(','));
  const img = (id) => { const m = lib?.items?.find((x) => x.id === id); return m ? <img src={m.variants[Math.min(1, m.variants.length - 1)].webp} alt={m.alt} width={m.width} height={m.height} style={{width: '100%', height: 'auto'}}/> : null; };
  const para = (t) => t && t.split('\n').map((l, i) => <p key={i}>{l}</p>);
  if (type === 'product') return <div className="stack">{data.images[0] && img(data.images[0].mediaId)}<small>{[data.kind, data.code, data.category].filter(Boolean).join(' · ')}</small><h3>{data.name || 'Nama produk'}</h3>{data.tagline && <strong>{data.tagline}</strong>}{para(data.description)}{data.features.some((f) => f.trim()) && <ul>{data.features.filter((f) => f.trim()).map((f, i) => <li key={i}>{f}</li>)}</ul>}{!!data.palette.length && <div className="actions">{data.palette.filter((c) => c.trim()).map((c, i) => <span key={i} title={c} style={{display: 'inline-block', width: 22, height: 22, borderRadius: 6, background: /^#[0-9a-f]{6}$/i.test(c) ? c : 'transparent', border: '1px solid #ccc'}}/>)}</div>}</div>;
  if (type === 'material') { const m = materials.find((x) => x.id === data.materialId); return <div className="stack"><h3>{m?.name ?? 'Pilih bahan'}</h3>{m && <small>{(m.fabrics ?? []).join(', ')} · jersey {m.jersey == null ? '—' : money(m.jersey)} · celana {m.pants == null ? '—' : money(m.pants)}</small>}{para(data.description)}{data.images[0] && img(data.images[0].mediaId)}</div>; }
  if (type === 'size_chart') return <div className="table-wrap"><table><caption>{data.group}</caption><thead><tr><th>Ukuran</th><th>Lebar</th><th>Panjang</th></tr></thead><tbody>{data.rows.map((r, i) => <tr key={i}><td>{r.size}</td><td>{r.width} cm</td><td>{r.length} cm</td></tr>)}</tbody></table>{para(data.note)}</div>;
  if (type === 'portfolio') return <div className="stack">{data.images[0] && img(data.images[0].mediaId)}<h3>{data.title || 'Judul karya'}</h3><small>{[data.sport, data.tag, data.date].filter(Boolean).join(' · ')}</small>{para(data.description)}</div>;
  if (type === 'contact') return <div className="stack"><strong>WhatsApp: +{data.whatsapp}</strong>{data.instagram && <span>Instagram: @{data.instagram}</span>}{data.email && <span>{data.email}</span>}{para(data.address)}{para(data.hours)}</div>;
  if (type === 'page') return <div className="stack">{data.hero && img(data.hero.mediaId)}<h3>{data.title || data.name}</h3>{para(data.intro)}{data.sections.map((s) => <div key={s.key}>{s.heading && <strong>{s.heading}</strong>}{para(s.body)}</div>)}</div>;
  return null;
}

function SitePreview() {
  const {data, error, loading} = useData('content/preview');
  if (loading && !data) return <Loading/>;
  if (error) return <ErrorBox error={error}/>;
  const firstImg = (list) => list?.[0] && <img src={list[0].variants[0].webp} alt={list[0].alt} width={list[0].width} height={list[0].height} loading="lazy" style={{width: '100%', height: 'auto'}}/>;
  return <div className="stack">
    <div className="callout"><strong>Pratinjau draf</strong><span>Tampilan sederhana dari isi terbaru, termasuk draf yang belum terbit. Untuk melihat tampilan sebenarnya, pakai tombol Lihat di website di atas.</span></div>
    {data.contact && <Panel title="Kontak"><p>WhatsApp +{data.contact.whatsapp}{data.contact.instagram && ` · Instagram @${data.contact.instagram}`}</p></Panel>}
    <Panel title={`Bahan & harga · ${data.pricing.priceLabel}`}><div className="table-wrap"><table><thead><tr><th>Bahan</th><th>Kain</th><th>Jersey</th><th>Celana</th></tr></thead>
      <tbody>{data.materials.map((m) => <tr key={m.id}><td><strong>{m.name}</strong><small>{m.description}</small></td><td>{m.fabrics.join(', ')}</td><td>{m.jersey == null ? '—' : money(m.jersey)}</td><td>{m.pants == null ? '—' : money(m.pants)}</td></tr>)}</tbody></table></div></Panel>
    <Panel title={`Produk (${data.products.length})`}><div className="actions wrap" style={{alignItems: 'stretch'}}>{data.products.slice(0, 24).map((p) => <div key={p.slug} className="panel" style={{width: 180}}>{firstImg(p.images)}<strong>{p.name}</strong><small>{p.kind}</small></div>)}</div>{data.products.length > 24 && <p className="muted">dan {data.products.length - 24} lainnya.</p>}</Panel>
    <Panel title={`Portofolio (${data.portfolio.length})`}><div className="actions wrap">{data.portfolio.slice(0, 12).map((p) => <div key={p.slug} style={{width: 160}}>{firstImg(p.images)}<small>{p.title}</small></div>)}</div></Panel>
    <Panel title="Size chart">{data.sizeCharts.map((s) => <div key={s.slug} className="table-wrap"><table><caption>{s.group}</caption><tbody>{s.rows.map((r, i) => <tr key={i}><td>{r.size}</td><td>{r.width} × {r.length} cm</td></tr>)}</tbody></table></div>)}</Panel>
    <Panel title="Halaman">{Object.entries(data.pages).map(([k, p]) => <p key={k}><strong>{p.name}</strong>: {p.title || <span className="muted">(judul kosong)</span>} · {p.sections.length} bagian teks{p.hero ? ' · ada foto utama' : ''}</p>)}</Panel>
  </div>;
}

function PricingTab() {
  const {notify, setConfig} = useApp();
  const [rev, setRev] = useState(0);
  const {data: preview} = useData('content/preview', rev);
  const {data: boot} = useData('bootstrap', rev);
  const {data, error, loading} = useData('settings/revisions', rev);
  const [busy, setBusy] = useState(false);
  async function restore(r) {
    if (!window.confirm(`Pulihkan harga dari versi #${r.id} (${r.priceLabel})? Langsung berlaku untuk pesanan baru dan situs.`)) return;
    setBusy(true);
    try { const res = await api(`settings/revisions/${r.id}/restore`, {method: 'POST', body: {updatedAt: boot.config.updatedAt}}); setConfig(res.config); notify('Harga dipulihkan.'); setRev((n) => n + 1); }
    catch (e) { notify(e.message); }
    finally { setBusy(false); }
  }
  return <div className="stack">
    <div className="callout"><strong>Harga diatur di Pengaturan</strong><span>Satu sumber untuk pesanan dan situs: perubahan di Pengaturan langsung berlaku di keduanya, tanpa draf. Setiap penyimpanan tersimpan di bawah ini dan bisa dipulihkan.</span></div>
    <div><a className="btn" href="#pengaturan"><ExternalLink size={16}/>Buka Pengaturan harga</a></div>
    {preview && <Panel title={`Harga yang tampil di situs · ${preview.pricing.priceLabel}`}><div className="table-wrap"><table><thead><tr><th>Bahan</th><th>Jersey</th><th>Celana</th></tr></thead>
      <tbody>{preview.pricing.materials.map((m) => <tr key={m.id}><td>{m.name}</td><td>{m.jersey == null ? '—' : money(m.jersey)}</td><td>{m.pants == null ? '—' : money(m.pants)}</td></tr>)}</tbody></table></div>
      <p className="muted">Minimum order {preview.pricing.minOrder} pcs. Tambahan: {preview.pricing.extras.map((x) => `${x.label} ${money(x.price)}`).join(', ')}.</p></Panel>}
    <Panel title="Riwayat harga">
      <ErrorBox error={error}/>
      {loading && !data ? <Loading/> : !data?.revisions?.length ? <Empty title="Belum ada riwayat" text="Riwayat dimulai saat Pengaturan pertama kali disimpan."/> :
        <div className="table-wrap"><table><thead><tr><th>Versi</th><th>Waktu</th><th>Oleh</th><th>Pricelist</th><th>Catatan</th><th><span className="sr-only">Aksi</span></th></tr></thead>
          <tbody>{data.revisions.map((r, i) => <tr key={r.id}><td>#{r.id}</td><td>{new Date(r.createdAt).toLocaleString('id-ID')}</td><td>{r.createdBy ?? 'sistem'}</td><td>{r.priceLabel}</td><td>{r.note}</td>
            <td>{i > 0 && <Button kind="small" icon={RotateCcw} busy={busy} onClick={() => restore(r)}>Pulihkan</Button>}</td></tr>)}</tbody></table></div>}
    </Panel>
  </div>;
}
