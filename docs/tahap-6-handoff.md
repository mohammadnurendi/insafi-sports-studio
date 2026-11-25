# Tahap 6: serah terima dan laporan akhir

## Laporan akhir revisi lingkup — 25 November 2026

Revisi terakhir hanya mengerjakan nomor **1 dan 2** dari daftar temuan di bawah. Daftar temuan lama dipertahankan
sebagai rekaman; status akhirnya mengikuti bagian ini. Cabang `tahap-6-website-api`; tidak ada commit/push.

### Hasil revisi

- Skema website menerima ID harga bebas 1–50 karakter, 40 bahan, 40 kerah, 30 kain per bahan, dan harga sampai
  1.000.000.000. Batas ini berlaku juga pada daftar bahan lengkap, tambahan, ukuran, dan biaya kerah.
- `configTextProblem` menolak lebih dari 30 kain per bahan, termasuk konfigurasi lama (v1).
- Alur sumber diverifikasi: `orders.getConfig` memanggil `currentConfig`, yang memanggil `singlePriceConfig`;
  array lima harga diratakan sebelum `publicPricing`. Tes menguji proyeksi batas maksimum (termasuk `Pro_2`),
  penolakan nilai di luar batas, dan konversi array harga menjadi angka.
- Bentuk respons backend yang ditolak skema menghasilkan `console.error` yang jelas tanpa mencetak payload.
- Cache memakai stale-while-revalidate: salinan memori langsung dikembalikan sementara satu revalidasi berjalan
  di latar. Hanya cache kosong menunggu. ETag/304, interval 10 detik, salinan disk, fallback dan 503 tetap diuji.

### Verifikasi nyata

| Pemeriksaan | Hasil |
| --- | --- |
| Typecheck website (perintah handoff) | Lulus |
| Typecheck backend | Lulus |
| `npm run build` | Lulus, keluaran `.output/server/index.mjs` |
| `npm run test:website` setelah build | **31/31 lulus**, tanpa skip |
| `npm test` backend | **198/198 lulus**, tanpa skip; `.env.test`, DB **insafi_test** dikonfirmasi sebelum tes |
| `npm run lint` admin | **Gagal: 4 error, 40 warning**; masalah lama `react-hooks/set-state-in-effect`: `AdminApp.jsx:21,47`, `FinanceDialog.jsx:10`, `OrderEditor.jsx:14` |
| `Content.jsx` dalam lint penuh | **0 error**, 4 warning |
| `ZodError` di `.output/public/assets/*.js` | **0 file** |
| Browser Edge headless, Playwright-core, hasil build via `scripts/start.mjs` | **16/16 kombinasi lulus**: `/`, `/material`, `/katalog`, `/kalkulator` × 390/768/1280/1920 px; HTTP 200, tidak overflow horizontal, **0 error konsol/pageerror** |
| Path terlarang | `git status --short -- admin-dashboard/ public/media/order/` kosong |

Browser menggunakan fixture payload backend, tanpa mengakses DB dev, dan placeholder foto `/media` agar uji layout
tidak bergantung pada server media. Bukti lokal di `.cache/browser-results.json` dan `.cache/browser-*.png` (diabaikan Git).
Screenshot material/kalkulator 390 px diperiksa. Kalkulator menampilkan 12 × 87.000 = 1.044.000 dari fixture API.
Tidak ada rekaman visual sebelum sesi lama yang tersedia untuk perbandingan piksel sebelum/sesudah; angka browser
lama di bagian Status adalah catatan handoff, bukan tes yang dijalankan ulang. Uji browser singkat ini tidak mengulang
unduh PDF, semua interaksi kalkulator, integrasi media nyata, atau pratinjau draf melalui UI admin; preview tetap diuji
oleh suite backend dan website. Tidak ada review subagent baru; empat review terdahulu sudah tercatat selesai di handoff.

### Temuan yang ditunda ke Tahap 7

Nomor **3–7 ditunda ke Tahap 7**, sesuai revisi pemilik, tanpa implementasi pada sesi ini:

3. Bucket rate limit preview bersama dan penerusan IP klien/X-Real-IP dari nginx.
4. Live region `#priceStatus` kalkulator dan pengaturan `hidden`.
5. Label terlihat, teks tab baru, dan alasan tombol nonaktif pada `ViewOnSite` admin.
6. Key kain MaterialGuide, pengurutan baris ukuran, dan pembuangan cookie di dev proxy.
7. Pemeriksaan/perbaikan cache header untuk aset 404. Pemeriksaan nomor ini tidak dijalankan.

Masalah lama lint admin, optimasi hero, CSP, dan paket Lovable tetap mengikuti catatan arsitektur; tidak diperbaiki di sini.

### Ringkasan keseluruhan Tahap 6 dari handoff dan sumber saat ini

Website dan kalkulator membaca harga/konten API dengan validasi server, ETag, fallback memori/disk, 503, header keamanan,
preview draf dan target Node. Review terdahulu sudah memisahkan zod dari bundle browser, memperbaiki fallback alt/nama
tekstur, sizes dialog, aksesibilitas harga kosong dan scroll tabel. Revisi ini menyelesaikan temuan 1–2 saja.

Penghapusan yang sudah ada saat sesi dimulai: `src/components/CollarGuide.tsx`, `PriceGuide.tsx`, `ui/chart.tsx`;
`src/lib/catalogue.ts`, `collars.ts`, `complete-kits.ts`, `expanded-collection.ts`, `featured-selection.ts`,
`hero-images.ts`, `insafi-data.ts`, `material-textures.ts`, `original-collars.ts`, `product-photos.ts`, `quotation.ts`;
serta `vercel.json`. Dependensi `recharts` sudah tidak tercantum di package.json. Tidak ada file dihapus oleh revisi ini.

Tes source-rules lulus: tidak ada resource gambar/skrip/font/CSS pihak ketiga pada sumber yang dipindai; navigasi
WhatsApp/Instagram dan namespace SVG bukan resource luar. Inventaris URL per file dan daftar lengkap file berubah
dicatat di bagian lampiran di akhir dokumen ini. Inventaris mengecualikan library vendor dan folder order yang dilarang.

Teks tertanam tanpa slot CMS tetap: fallback judul/eyebrow/pembuka, FAQ, fase/foto cara pesan, keterangan foto detail,
teknik logo, footer/CTA/formulir kontak, label kelompok kerah, dan petunjuk pengukuran. Tidak dibuat slot CMS baru.

TODO pemilik: salin langkah halaman `order` yang diinginkan ke CMS; arsipkan empat produk Kategori; masukkan biaya
kancing sebagai opsi kerah bila masih berlaku; set `NEXT_PUBLIC_SITE_ORIGIN` dan `PREVIEW_TOKEN_SECRET` acak minimal
32 byte saat menyiapkan lingkungan tujuan. Deploy dan pekerjaan Tahap 7 tidak dimulai.

File yang disentuh revisi ini: `src/lib/content-schema.ts`, `src/server/content-cache.ts`,
`backend/src/content/pricing.ts`, `tests/website/content-cache.test.ts`, dan dokumen handoff ini.
File lain pada Git status adalah kondisi awal pekerjaan Tahap 6, bukan perubahan baru sesi ini.

---

Tugas: `docs/prompt-tahap-6.md`. Cabang lokal `tahap-6-website-api`. **Belum ada commit/push; jangan commit/push tanpa izin
pemilik.** Jangan sentuh `admin-dashboard/`, `public/media/order/`, DB dev `insafi` (uji pakai `insafi_test`, `.env.test`).
Jangan cetak isi `.env`/password/TOTP. PowerShell 5.1: tanpa `&&`. Setelah selesai: laporan akhir, lalu STOP (tanpa Tahap 7).

## Status

Semua fitur Tahap 6 sudah dibuat dan diuji (backend 198/198, website 28/28, kalkulator browser 23/23, rute 7×4 lebar,
pratinjau e2e 12/12). Empat review independen sudah selesai; sebagian perbaikan sudah diterapkan, sisanya di bawah.

### Perbaikan review yang SUDAH diterapkan (typecheck + 19 tes unit lulus; `npm run build` + `npm run test:website` BELUM diulang)
- zod keluar dari bundle browser: skema + `parsePublicContent` dipindah ke `src/lib/content-schema.ts`;
  `src/lib/site-content.ts` hanya `import type`/`export type`. Server dan `tests/website/content-cache.test.ts` mengimpor
  dari `content-schema.ts`. Cek setelah build: `grep -c ZodError .output/public/assets/*.js` harus 0.
- `MaterialGuide.tsx`: nama/alt tekstur tidak pernah kosong (fallback `Tekstur N` / `Foto tekstur …`); `sizes` dialog
  `(max-width: 880px) 100vw, 850px`.
- `PriceTable.tsx`: "—" diberi `sr-only` "tidak tersedia"; spasi sebelum `<small>` kain. `styles.css`: `.price-table` `overflow-x:auto`.

### Sisa yang HARUS dikerjakan (temuan sudah diverifikasi nyata)
1. **Kritis: skema website lebih ketat dari backend.** `backend/src/orders/lib/domain.js` `validateConfig` menerima ID
   bahan/kerah bebas ≤50 karakter, ≤40 bahan, ≤40 kerah, harga ≤1e9; katalog v2: ≤30 kain per tier. Website
   (`src/lib/content-schema.ts`): `slug`, max 20, harga ≤1e8, kain ≤20. Akibat: simpan Pengaturan yang sah → website diam-diam
   memakai salinan lama (atau 503 bila belum ada salinan). Rencana:
   - Longgarkan `pricingMaterial`/`collars` di content-schema: `id: z.string().min(1).max(50)`, `materials`/`collars` `.max(40)`,
     `fabrics` `.max(30)`, harga pricing `≤1_000_000_000`.
   - Backend `configTextProblem` (`backend/src/content/pricing.ts`) juga menolak >30 kain per bahan (v1 tidak membatasi).
   - Harga bertingkat (array 5) tidak sampai ke website: `orders.getConfig` → `currentConfig` → `singlePriceConfig`
     meratakannya. Verifikasi itu, lalu tambah tes di `tests/website/` yang mengimpor `backend/src/content/pricing.ts`
     `publicPricing` dengan config batas maksimum (40 bahan, 30 kain, ID `Pro_2`, harga 1e9) dan memastikan
     `parsePublicContent` lulus.
   - Tambahkan `console.error` yang jelas di `src/server/content-cache.ts` saat bentuk respons ditolak (sudah `warn`).
2. **Cache memblokir tiap 10 detik** (`src/server/content-cache.ts` `get()` meng-`await inFlight` walau `entry` ada):
   ubah ke stale-while-revalidate (ada entry → revalidasi di latar, langsung kembalikan entry; hanya tunggu bila belum ada
   entry). Sesuaikan tes cache.
3. **Rate limit pratinjau bersama** (security, medium): website memanggil `/api/public/content/preview` dari 127.0.0.1,
   jadi semua pengunjung satu bucket 60/menit. Teruskan `x-forwarded-for` = `X-Real-IP` dari nginx
   (`getRequestHeader`) di `src/server/content.server.ts` `fetchPreviewContent` (backend `trustProxy: '127.0.0.1'`).
   Catat di `docs/architecture-plan.md` Tahap 7: nginx wajib `proxy_set_header X-Real-IP $remote_addr` ke website.
4. Kalkulator `#priceStatus` (`public/kalkulator/app.js:126`, `index.html`): jangan toggle `hidden` bersamaan dengan
   teks (live region tidak dibacakan). Biarkan elemen selalu ada, sembunyikan bila kosong via CSS `:empty` padding 0.
5. Admin `admin/app/components/Content.jsx` `ViewOnSite`: select "Halaman yang dibuka" diberi label terlihat
   (`Field` dari `ui.jsx`); teks "(tab baru)" `sr-only`; alasan tombol nonaktif sebagai teks terlihat, bukan `title`.
6. Opsional kecil: `MaterialGuide` `key={item}` kain → pakai index; `getSizeSuggestion` urutkan baris per `width`;
   dev proxy `/api/public` buang cookie (`headers: { cookie: '' }` di `vite.config.ts`).
7. Cek `curl -I http://127.0.0.1:<port>/assets/tidakada.js` setelah build: bila 404 membawa `immutable`, beri `no-store`.

### Diterima / dicatat saja (bukan perbaikan Tahap 6)
- Hero `public/assets/heroes/insafi-hero-model.png` 2,2 MB (LCP) sudah ada sejak commit `e166c7d`: TODO pemilik (AVIF/WebP).
- Satu chunk JS 545 KB (tanpa code splitting) dan `framer-motion` tak terpakai: sudah ada sebelum Tahap 6.
- Token pratinjau bisa masuk ke `/_serverFn?payload=` bila loader jalan di klien: respons `no-store`, log nginx `$uri`. Diterima.
- Tidak ada CSP: kandidat Tahap 7.

## Verifikasi setelah perbaikan
```powershell
node backend/node_modules/typescript/bin/tsc --noEmit -p tsconfig.json
npm run build ; npm run test:website
cd backend ; npm test            # 198+ lulus, pakai insafi_test
cd admin ; npm run lint          # Content.jsx 0 error
```
Uji browser (Playwright-core + Edge) ada di scratchpad sesi lama dan mungkin sudah hilang; uji ulang manual minimal
`/`, `/material`, `/katalog`, `/kalkulator` di lebar 390/768/1280/1920 (tanpa overflow, 0 error konsol).

## Laporan akhir (isi yang diminta prompt)
Apa yang dibangun; angka tes asli; perbandingan browser sebelum/sesudah; temuan review + nasibnya; file dihapus (termasuk
`src/components/ui/chart.tsx` + dependensi recharts); hasil URL eksternal per file; teks tertanam tanpa slot CMS; TODO pemilik
(langkah halaman order di CMS, arsipkan 4 produk Kategori, biaya kancing, `NEXT_PUBLIC_SITE_ORIGIN`, `PREVIEW_TOKEN_SECRET`
≥32 byte acak); daftar file berubah; konfirmasi `git status` bersih untuk `admin-dashboard/` dan `public/media/order/`.
Hapus file ini sebelum commit (atau atas keputusan pemilik).


## Lampiran laporan akhir: inventaris URL dan Git status

URL literal per file (resource eksternal: tidak ditemukan oleh tes source-rules):

- `src/server.ts`: `http://127.0.0.1:3200`
- `src/server/content.server.ts`: `http://127.0.0.1:3200`
- `public/kalkulator/style.css`: `http://www.w3.org/2000/svg`
- `src/lib/site-content.ts`: `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(message`, `https://www.instagram.com/${contact.instagram}/`
- `public/media/collection-2026/motifs/forest-pinstripe.svg`: `http://www.w3.org/2000/svg`
- `public/media/collection-2026/motifs/copper-sash.svg`: `http://www.w3.org/2000/svg`
- `public/media/collection-2026/motifs/cobalt-atlas.svg`: `http://www.w3.org/2000/svg`
- `public/media/collection-2026/motifs/burgundy-pulse.svg`: `http://www.w3.org/2000/svg`
- `public/media/collection-2026/motifs/indigo-pixel.svg`: `http://www.w3.org/2000/svg`
- `public/media/collection-2026/motifs/graphite-volt.svg`: `http://www.w3.org/2000/svg`
- `public/media/collection-2026/motifs/ivory-racing.svg`: `http://www.w3.org/2000/svg`
- `public/media/collection-2026/motifs/plum-geo.svg`: `http://www.w3.org/2000/svg`
- `public/media/collection-2026/motifs/teal-current.svg`: `http://www.w3.org/2000/svg`
- `public/media/collection-2026/motifs/sky-halftone.svg`: `http://www.w3.org/2000/svg`
- `public/media/collection-2026/motifs/scarlet-chevron.svg`: `http://www.w3.org/2000/svg`
- `public/media/collection-2026/motifs/sand-grid.svg`: `http://www.w3.org/2000/svg`

Daftar lengkap file berubah terhadap HEAD (termasuk perubahan awal sesi):

```text
 M .gitignore
 M admin/README.md
 M admin/app/components/AdminApp.jsx
 M admin/app/components/Settings.jsx
 M admin/app/globals.css
 M admin/app/lib/default-config.js
 M admin/app/lib/default-config.json
 M admin/next.config.ts
 M admin/public/legacy/pricing.js
 M backend/.env.example
 M backend/README.md
 M backend/package.json
 M backend/src/app.ts
 M backend/src/audit.ts
 M backend/src/config.ts
 M backend/src/media/routes.ts
 M backend/src/orders/db.ts
 M backend/src/orders/lib/default-config.js
 M backend/src/orders/routes.ts
 M bun.lock
 M docs/architecture-plan.md
 M package-lock.json
 M package.json
 M public/kalkulator/app.js
 M public/kalkulator/index.html
 M public/kalkulator/pricing.js
 M public/kalkulator/style.css
 D src/components/CollarGuide.tsx
 M src/components/FeaturedCarousel.tsx
 M src/components/HomeOverview.tsx
 M src/components/LandingDetailStudio.tsx
 M src/components/LogoGuide.tsx
 M src/components/MaterialGuide.tsx
 M src/components/OrderTimeline.tsx
 M src/components/OriginalCollarOptions.tsx
 D src/components/PriceGuide.tsx
 M src/components/SiteExperience.tsx
 M src/components/SitePage.tsx
 M src/components/SizeGuide.tsx
 D src/components/ui/chart.tsx
 D src/lib/catalogue.ts
 D src/lib/collars.ts
 D src/lib/complete-kits.ts
 M src/lib/error-page.ts
 D src/lib/expanded-collection.ts
 D src/lib/featured-selection.ts
 D src/lib/hero-images.ts
 D src/lib/insafi-data.ts
 D src/lib/material-textures.ts
 D src/lib/original-collars.ts
 D src/lib/product-photos.ts
 D src/lib/quotation.ts
 M src/lib/size-chart.ts
 M src/router.tsx
 M src/routes/__root.tsx
 M src/routes/contact.tsx
 M src/routes/how-to-order.tsx
 M src/routes/index.tsx
 M src/routes/katalog.tsx
 M src/routes/material.tsx
 M src/routes/portofolio.tsx
 M src/routes/size-chart.tsx
 M src/server.ts
 M src/styles.css
 D vercel.json
 M vite.config.ts
?? README.md
?? admin/app/components/Content.jsx
?? backend/migrations/006_content.sql
?? backend/migrations/007_content_unpublished.sql
?? backend/seed/content.json
?? backend/seed/extract-from-website.mjs
?? backend/src/cli/seed-content.ts
?? backend/src/content/cache.ts
?? backend/src/content/preview-token.ts
?? backend/src/content/pricing.ts
?? backend/src/content/routes.ts
?? backend/src/content/schemas.ts
?? backend/src/content/service.ts
?? backend/src/content/settings-history.ts
?? backend/test/content.test.ts
?? backend/test/preview.test.ts
?? backend/test/seed.test.ts
?? docs/prompt-tahap-6.md
?? docs/prompt-tahap-7.md
?? docs/tahap-6-handoff.md
?? scripts/start.mjs
?? src/components/PriceTable.tsx
?? src/components/RouteFallbacks.tsx
?? src/components/site-content-context.tsx
?? src/lib/content-schema.ts
?? src/lib/content.functions.ts
?? src/lib/page-route.ts
?? src/lib/site-content.ts
?? src/server/content-cache.ts
?? src/server/content.server.ts
?? tests/website/calculator-parity.test.ts
?? tests/website/content-cache.test.ts
?? tests/website/fixtures.ts
?? tests/website/sample-content.json
?? tests/website/site-build.test.ts
?? tests/website/source-rules.test.ts
```
