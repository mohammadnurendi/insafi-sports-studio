# Insafi Sports — Rencana Arsitektur (backend, admin, website, kalkulator)

Dokumen acuan untuk semua sesi Claude Code. Baca seluruhnya sebelum mengerjakan tahap mana pun.
Kerjakan **satu tahap per sesi**; tahap berikutnya dimulai hanya setelah kriteria selesai tahap sebelumnya terpenuhi.

## 1. Keputusan yang sudah final

| Hal | Keputusan |
|---|---|
| Domain | `insafisports.com` untuk website publik dan kalkulator; **`admin.insafisports.com`** untuk UI admin dan `/api/admin` (keputusan Tahap 0, lihat bagian 2) |
| Hosting | Satu VPS Hostinger (Ubuntu, KVM 4), nginx + HTTPS, Cloudflare gratis di depannya |
| Database | **Satu** MariaDB/MySQL untuk semua data. Lokal: XAMPP (MariaDB). Produksi: MariaDB 10.11+ di VPS. Versi sama agar perilaku SQL identik |
| Backend | Node 24 LTS (sama dengan lokal dan VPS) + TypeScript (strict) + Fastify + `mysql2`, validasi `zod`. Dev/tes memakai type stripping bawaan Node; produksi menjalankan hasil `tsc` di `dist/` |
| Login | Akun per orang, peran berbeda: `super_admin` dan `cs`. Tidak ada password bersama |
| Reset password | Manual oleh super admin (tanpa SMTP). Super admin punya TOTP 2FA + kode pemulihan |
| CS | Boleh melihat harga dan total pesanan |
| Website utama | Dipindah dari Vercel ke VPS (server Node di belakang nginx) |
| Lovable | Diputus. Pengembangan lewat Claude Code dan repo saja |
| Isi website | Semua bagian dapat diatur super admin (katalog, bahan, harga, size chart, portofolio, kontak, teks halaman, foto) |
| Data lama | Tidak ada yang dimigrasi (data dashboard dan kalkulator kosong) |
| Di luar lingkup v1 | Halaman cek status pesanan untuk pelanggan, 2FA untuk CS, multi-bahasa, peran selain dua di atas, email/SMTP |
| Sumber harga (keputusan pemilik, Tahap 5) | **Konfigurasi harga pesanan** ("Pricelist Juni 2026": 3 kelas Reguler/Premium/Pro, satu harga tetap per pcs) adalah satu-satunya sumber untuk pesanan dan situs. Harga bertingkat dan kelas Top Tier / Microcool dari website lama **tidak dipakai**. Harga diubah di Pengaturan, langsung berlaku, tanpa draf; riwayat dan pemulihan lewat `settings_revisions`. |
| WhatsApp publik (keputusan pemilik, Tahap 5) | `6289654269940`. Profil usaha (invoice) memakai nomor yang sama; admin memperingatkan bila keduanya berbeda. |

## 2. Arsitektur

```
Pengunjung                                   CS / Super admin
    │  HTTPS                                      │  HTTPS
    └──────────────── Cloudflare (cache foto, DDoS dasar) ┘
                             │
                        nginx (VPS)
  insafisports.com (publik, TANPA cookie admin)
   ├─ /                → website utama   (Node SSR, port 3000)
   ├─ /kalkulator      → bagian website (tidak ditautkan, noindex)
   ├─ /api/public/*    → API publik read-only (cache, tanpa cookie)
   └─ /media/*         → foto PUBLIK, disajikan langsung dari disk oleh nginx
  admin.insafisports.com (noindex di semua path)
   ├─ /                → redirect ke /admininsafiid/
   ├─ /admininsafiid   → UI admin (file statis admin/out/)
   └─ /api/admin/*     → API admin (wajib login, cek peran)
                             │
   Backend API (Fastify, port 3200, hanya 127.0.0.1)
        ├─ MariaDB (hanya 127.0.0.1)
        └─ Disk: DATA_DIR/public (foto katalog) dan DATA_DIR/private (desain pelanggan, bukti bayar)
```

Aturan: **backend adalah satu-satunya yang menjaga hak akses.** Menyembunyikan menu di UI bukan pengamanan.
Hanya nginx yang menghadap internet; semua proses Node dan MariaDB mendengarkan `127.0.0.1`.

**Admin di subdomain sendiri (keputusan Tahap 0).** Situs publik dan admin dipisah origin-nya, supaya celah XSS
di halaman publik mana pun (website, kalkulator) tidak bisa memakai sesi admin:
- Admin dilayani di `https://admin.insafisports.com`. `basePath` `/admininsafiid` dipertahankan agar UI tidak berubah;
  root subdomain cukup di-redirect ke `/admininsafiid/`.
- Cookie sesi tetap `__Host-insafi_sid` (Secure, tanpa atribut `Domain`, Path=/), jadi **host-only**: browser hanya
  mengirimnya ke `admin.insafisports.com`, tidak pernah ke `insafisports.com`.
- `ALLOWED_ORIGIN=https://admin.insafisports.com`, sehingga permintaan non-GET dari situs publik ditolak cek `Origin`.
- Situs publik hanya memanggil `/api/public/*` (read-only, tanpa cookie). `/api/admin/*` tidak dilayani di
  `insafisports.com`.

Struktur repo (website tetap di root; folder baru dipisah):

```
/ (root)            website utama TanStack Start  → diubah ke target Node (Tahap 6)
backend/            API Fastify + TS + migrasi SQL + tes
admin/              UI admin (hasil pindahan admin-dashboard/ di Tahap 4)
admin-dashboard/    referensi UI + tes aturan bisnis; dihapus setelah Tahap 4 selesai
docs/               dokumen ini
deploy/             nginx, systemd, skrip backup
```

## 3. Peran dan hak akses (ditegakkan di backend)

| Kemampuan | `cs` | `super_admin` |
|---|---|---|
| Lihat/buat/ubah pesanan dan pelanggan, ubah status, lihat harga dan total | ✅ | ✅ |
| Catat pembayaran, unggah bukti dan desain | ✅ | ✅ |
| Hapus/batalkan pesanan, void/koreksi pembayaran | ❌ | ✅ |
| Katalog, bahan, harga, aturan, size chart | ❌ | ✅ |
| Isi website, portofolio, foto publik | ❌ | ✅ |
| Kelola akun, reset password, lihat audit log | ❌ | ✅ |

Setiap endpoint menyatakan peran yang diizinkan secara eksplisit; endpoint tanpa deklarasi peran ditolak (default deny).

## 4. Keamanan (wajib, bukan opsional)

- **Password:** argon2id (parameter OWASP minimum), panjang minimal 12, daftar password umum ditolak. Hash lama PBKDF2 di `admin-dashboard/` tidak dipakai.
- **2FA:** TOTP wajib untuk `super_admin`; 10 kode pemulihan sekali pakai (disimpan sebagai hash).
- **Sesi:** token acak 256-bit, disimpan sebagai hash di DB. Cookie `__Host-` (HttpOnly, Secure, SameSite=Lax, Path=/). Idle timeout dan masa berlaku absolut; dicabut saat logout/ganti password/akun dinonaktifkan.
- **CSRF:** SameSite=Lax + cek `Origin` pada semua metode non-GET + hanya menerima `application/json` atau `multipart` pada rute upload.
- **Brute force:** pembatas per IP dan per akun, kunci sementara bertahap. IP asli dari `CF-Connecting-IP` lewat `real_ip` nginx (hanya dipercaya dari rentang IP Cloudflare).
- **Database:** user aplikasi khusus dengan hak minimum (bukan `root`), query selalu berparameter, tidak ada akses jaringan eksternal. **User `root` XAMPP tanpa password tidak boleh dipakai aplikasi.**
- **Audit log:** setiap perubahan data penting (siapa, kapan, apa, IP) tak bisa diubah dari UI.
- **Header:** CSP ketat, `X-Content-Type-Options`, `Referrer-Policy`, HSTS, `X-Frame-Options: DENY` untuk admin. `X-Robots-Tag: noindex` untuk `/admininsafiid`, `/kalkulator`, `/api`.
- **Rahasia:** hanya di `.env` server (chmod 600); tidak pernah di repo, log, atau respons API.
- **Server:** `ufw` (hanya 22/80/443), `fail2ban`, login SSH memakai key, update keamanan otomatis.

## 5. Foto: kualitas besar dan aman

Dua jalur terpisah, keduanya disimpan di backend:

**Publik** (katalog, portofolio, banner): diunggah super admin.
1. Cek isi file (magic bytes), batas ukuran 25 MB dan 80 megapiksel (cegah file bom), tolak SVG dan file animasi tak dikenal.
2. Decode lalu **encode ulang** dengan `sharp`: membuang metadata EXIF (termasuk GPS), memperbaiki orientasi, menolak file yang menyamar.
3. Simpan file asli kualitas penuh (privat, untuk cetak/arsip) dan buat varian responsif WebP + AVIF, lebar 480/960/1600/2400 px (tidak diperbesar melebihi aslinya) di `DATA_DIR/public/<hash>/`.
4. Nama berbasis hash konten, cache `immutable` 1 tahun oleh nginx/Cloudflare. Tanpa directory listing. Teks alternatif (`alt`) wajib diisi.
5. Website memakai `srcset`/`sizes`, `width`/`height` eksplisit (cegah layout shift), dan `loading="lazy"` kecuali gambar utama.

**Privat** (desain pelanggan, bukti bayar): tidak pernah di folder publik.
1. Hanya PNG/JPG/WebP (desain) dan PDF (bukti bayar); cek isi file; batas 25 MB gambar, 10 MB PDF.
2. Disajikan hanya lewat `GET /api/admin/files/:id` setelah cek sesi dan peran, `Cache-Control: private, no-store`, `Content-Disposition` aman, `CSP: sandbox`.
3. Nama file di disk adalah UUID; nama asli hanya di DB.

## 6. Tahapan dan kriteria selesai

**Tahap 1 — Fondasi backend.** `backend/`, koneksi MariaDB, runner migrasi (file SQL bernomor, dicatat di tabel `_migrations`), tabel `users`/`sessions`/`audit_log`, login/logout, argon2id, TOTP + kode pemulihan, pembatas login, middleware peran (default deny), CLI membuat super admin pertama, endpoint `/health`. *Selesai bila:* tes lulus terhadap database `insafi_test` di MariaDB lokal; super admin bisa login + 2FA; CS ditolak (403) di rute super admin; percobaan login berlebih terkunci; semua rahasia dari `.env`.

**Tahap 2 — Logika pesanan ke MariaDB.** Pindahkan `admin-dashboard/app/lib/*` (domain, aturan DP/pelunasan, nomor invoice, snapshot harga) ke `backend/`, ganti SQL dialek SQLite (`ON CONFLICT`, `RETURNING`, `json_extract`, `INSERT OR IGNORE`) ke MariaDB. *Selesai bila:* kelima suite tes lama (`admin-dashboard/tests`, 150+ pemeriksaan) diadaptasi dan **lulus semuanya** di MariaDB, ditambah tes peran (CS vs super admin) dan tes balapan (dua permintaan bersamaan pada nomor invoice dan pembayaran).

> **Status Tahap 2: selesai dan terverifikasi** (53 tes lulus di MariaDB 10.11.20: 4 suite lama yang diport, tes peran CS vs super admin, tes balapan pembayaran/nomor invoice/edit, tes keamanan file, tes hak database). Suite `login-client` milik UI admin dan berpindah di Tahap 4. Catatan teknis: logika pesanan sengaja tetap JavaScript (`backend/src/orders/*.js`, `lib/*.js`), dijaga oleh tes, bukan ditulis ulang ke TypeScript.

**Tahap 3 — Layanan media.** Pipeline bagian 5, jalur publik dan privat, tes dengan file palsu/bom/EXIF/SVG.

> **Status Tahap 3: selesai dan terverifikasi** (64 tes lulus total). Dibuktikan oleh tes: EXIF/GPS terbuang dari semua file publik, original tetap privat, SVG/GIF/skrip/file terpotong/bom piksel ditolak, hanya super admin yang bisa mengelola, path traversal di `/media` ditolak, hapus tidak merusak gambar yang berbagi isi yang sama. Catatan untuk Tahap 7: nginx harus melayani `DATA_DIR/media/public/` di `/media/` dengan `Cache-Control: public, max-age=31536000, immutable`, tanpa directory listing, dan tidak pernah memaparkan `DATA_DIR/media/originals/` atau `DATA_DIR/private/`. Foto desain/bukti bayar pelanggan (privat, Tahap 2) memakai jalur lama dan belum di-resize.

**Tahap 4 — UI admin.** Pindahkan `admin-dashboard/` menjadi `admin/`, berbicara ke `/api/admin`, menu mengikuti peran, halaman kelola akun (super admin), pemasangan 2FA, ganti password, riwayat audit. Dilayani di `/admininsafiid`. Hapus `admin-dashboard/` setelah selesai.

> **Status Tahap 4: selesai dan terverifikasi.** Backend: kelola akun CS, reset password/2FA, ganti password, pemasangan 2FA, kode pemulihan, password sementara wajib diganti (72 tes lulus). UI: `admin/` (static export, menu menurut peran, halaman Akun saya, Pengguna, Riwayat aktivitas; 5 tes klien). Diuji di browser sebagai CS: login, layar ganti password, menu, semua halaman terbuka tanpa error, endpoint super admin menjawab 403. **Belum diuji di browser: tampilan super admin** (login butuh 2FA Anda), cukup dicoba sekali saat bangun. `admin-dashboard/` masih ada (referensi); hapus setelah Anda menyetujui. Untuk Tahap 7: nginx di `admin.insafisports.com` melayani `admin/out/` di `/admininsafiid`, meneruskan `/api/admin/` ke `127.0.0.1:3200`, dan memasang header noindex (lihat bagian 2).

> **Status Tahap 0 (review kritis Tahap 1–4): selesai dan terverifikasi.** Review independen (security-auditor,
> code-reviewer, test-engineer) plus audit frontend/UX. Bug yang diperbaiki dengan tes dulu: edit yang kalah balapan
> menulis aktivitas/pelanggan yatim, klik ganda "Lunasi" melapor error, aktifkan 2FA ganda, id non-string ke SQL,
> SQL lengkap di log error, `page` raksasa → 500, pola username tidak valid di browser, teks batas unggah salah.
> Keputusan yang dikerjakan: admin di subdomain (bagian 2), CLI `unlock-user` / `reset-super-admin-2fa`, total Rp0
> hanya oleh super admin + audit total, API tidak bisa reset/nonaktifkan super admin, migrasi `005_ascii_ids`
> (database dev dimigrasi oleh pemilik), cek ulang password dihitung ke penguncian, void ganda satu audit, daftar
> password bocor 29.951 entri, label password + tab editor yang aksesibel. Suite lama dipecah jadi tes bernama per
> aturan (assert identik), penjaga salinan aturan ganda admin↔backend. **157 tes backend lulus**, 5 tes klien admin,
> `admin` `npm run build` berhasil. Uji browser (Edge): alur pesanan CS dan super admin, DP/pelunasan, unggah bukti
> dan desain, Pengaturan, reset password/2FA, void, tiga PDF (isinya dibaca ulang), mobile 390px, keyboard di login
> dan tab editor. Daftar tunda Tahap 7 ada di bawah; tambahan: 4 error lint React Compiler (pemuatan data di
> `AdminApp` rute awal dan buka pelanggan, `FinanceDialog`, `OrderEditor`) butuh penulisan ulang pemuatan data.

**Tahap 5 — CMS konten.** Tabel dan endpoint untuk katalog, bahan, aturan harga, size chart, portofolio, kontak, teks halaman; draf → publikasi dengan riwayat versi; UI super admin; perpustakaan foto. Data awal (seed) diambil dari konten yang kini ada di `src/lib/*` supaya situs tidak kosong.

> **Status Tahap 5: selesai, direview (security-auditor + code-reviewer), temuan diperbaiki dengan tes.** Migrasi
> `006_content` (content_items, content_revisions dan settings_revisions append-only) dan `007_content_unpublished`.
> Enam jenis konten dengan draf → terbit → riwayat/pulihkan, teks biasa saja (HTML, `javascript:`, `on…=` ditolak, juga
> di alt gambar dan nama di konfigurasi harga), harga satu sumber (konfigurasi pesanan; riwayat + pulihkan hanya field
> harga; audit nilai lama/baru termasuk profil usaha dan rekening, satu transaksi), endpoint publik `GET /api/public/content`
> (hanya terbit, tanpa field internal, tanpa cookie, cache di memori + ETag/304, batas ukuran 1,5 MB saat terbit),
> gambar yang dipakai konten tidak bisa dihapus, seed `npm run seed-content` (134 entri, 176 gambar, hanya membaca
> `src/lib` dan `public/media`, idempoten, melanjutkan terbit yang gagal). UI "Konten website" (super admin) dengan
> pratinjau draf, pemilih/unggah media, riwayat versi, tab Harga, dan peringatan WhatsApp di Pengaturan.
> **192 tes backend lulus**, admin build berhasil, uji browser 11/11 (CMS) + 12/12 (regresi alur pesanan).
> Pemilik menjalankan sendiri di database dev: `npm run migrate` lalu `npm run seed-content`.

**Tahap 6 — Website dan kalkulator.** Ubah website ke target Node; konten dibaca dari `/api/public/*` (cache memori + invalidasi saat publikasi; cadangan konten seed jika API mati). Kalkulator dipindah menjadi rute `/kalkulator` yang membaca harga dari API (satu sumber kebenaran), tetap tidak ditautkan dan noindex.

> **Masukan dari Tahap 5 untuk Tahap 6:**
> - **Tampilan tabel harga website harus disesuaikan** (bukan harganya): API memberi 3 kelas dengan satu harga tetap per pcs,
>   sedangkan `PriceGuide`/`HomeOverview` sekarang menampilkan 5 tingkat jumlah dan 4 kelas. `collarPrices` (Classic 10.000,
>   kancing 2.000) dan `startingJerseyPrice` 70.000 di `src/lib` juga sumber harga lama; ganti dengan `pricing.collars` / harga API.
> - Semua teks dari CMS adalah teks biasa: render sebagai teks (escape), jangan pernah sebagai HTML. Baris baru = paragraf.
> - Gambar: pakai `src`, `variants` (srcset WebP/AVIF), `width`/`height`, `alt` dari API. `vectorFile` adalah SVG statis website.
> - 4 produk kategori lama memakai gambar dari situs pihak ketiga (pesmaster.com, CDN Shopee, nike.com); tidak di-seed
>   dan sebaiknya diganti foto milik sendiri.
> - `GET /api/public/content` di-cache publik 60 detik (`max-age=60, stale-while-revalidate=300`) dan punya `ETag`:
>   perubahan yang diterbitkan terlihat paling lambat ±1 menit kecuali cache website/Cloudflare diinvalidasi saat publikasi.
> - Pratinjau di website sungguhan memakai token berumur pendek (admin dan website beda subdomain).

> **Status Tahap 6: selesai dan terverifikasi** (backend 198 tes, website 28 tes `npm run test:website`, uji browser Edge
> 4 lebar). Yang dibangun:
> - **Konten dari API.** Server website (`src/server/content-cache.ts`) mengambil `GET {API_ORIGIN}/api/public/content`
>   paling sering sekali per 10 detik dengan `If-None-Match` (304 = salinan tetap), memvalidasi bentuknya dengan zod
>   (`src/lib/site-content.ts`; bentuk tak dikenal ditolak, salinan lama dipakai), tanpa cookie. Tiap halaman hanya
>   menerima potongan konten yang ia tampilkan (server function `getPageContent`). Browser tidak pernah memanggil backend.
> - **Keputusan cadangan (menggantikan "cadangan konten seed"):** tidak ada salinan konten di kode. Salinan terakhir yang
>   baik ditulis atomik ke `.cache/content.json` (gitignore). Backend mati → salinan memori, setelah restart → salinan
>   disk. Tidak ada salinan sama sekali (start pertama + backend mati) → halaman 503 berbahasa Indonesia, tanpa detail backend.
> - **Jeda terbit → tampil:** server website ≤10 detik; ditambah cache browser HTML `max-age=60`, jadi pengunjung yang
>   sedang membuka halaman melihatnya paling lambat ±70 detik. Tidak ada webhook. Pratinjau tidak terkena jeda ini.
> - **Harga satu sumber:** 3 kelas harga flat + `pricing.collars` dari API; tabel harga di beranda (`#harga`), "mulai dari"
>   = kelas termurah. Tidak ada angka harga atau nomor WhatsApp di kode website (dijaga tes `source-rules`).
> - **Pratinjau draf:** `POST /api/admin/content/preview-token` (super admin, HMAC, ≤10 menit, diaudit) → tombol admin
>   "Lihat di website" membuka `/<halaman>?preview=<token>` di tab baru. Website meneruskan token sebagai header
>   `x-preview-token` ke `GET /api/public/content/preview`; respons `no-store`, `noindex`, `Referrer-Policy: no-referrer`,
>   tidak mengisi salinan publik. Token salah/kedaluwarsa → halaman normal.
> - **Target Node:** preset Nitro `node-server`, `vercel.json` dan rute Vercel dihapus. `npm run build` →
>   `.output/server/index.mjs`; `npm run start` (HOST 127.0.0.1, PORT 3000). Header di semua respons: `nosniff`,
>   `strict-origin-when-cross-origin`, `X-Frame-Options: DENY`; aset ber-hash `immutable`.
> - **Kalkulator `/kalkulator`:** harga, kelas, kain, tambahan, biaya ukuran, kerah dari `/kalkulator/harga.json`
>   (salinan konten yang sama); identitas invoice tetap di browser. Kunci localStorage baru (`v3`); harga lama 4 kelas ×
>   5 tingkat diabaikan. API mati → harga terakhir tersimpan dengan tanda "mungkin sudah usang"; tanpa salinan → diblokir
>   dengan pesan. Tes `calculator-parity` memastikan hitungannya identik dengan `backend/src/orders/lib/domain.js`.
> - Dihapus: data `src/lib` yang kini di CMS, `PriceGuide`, `CollarGuide`, `quotation.ts`, `ui/chart.tsx` + `recharts`,
>   4 produk "Kategori" bergambar pihak ketiga (juga dari `backend/seed/content.json`).
>
> **Teks yang masih tertanam di kode (tidak punya slot CMS, tidak dibuat tipe konten baru):** judul/eyebrow/teks bagian
> tiap halaman bila judul/pembuka halaman CMS kosong; FAQ (angka minimum dan nama kelas kini dari API); 4 fase cara
> pesan + fotonya (`OrderTimeline`); keterangan 6 foto detail beranda; 5 teknik aplikasi logo (`LogoGuide`); teks footer,
> CTA, formulir kontak; label kelompok kerah Normal/Classic; cara mengukur di size chart.
>
> **Yang perlu dilakukan pemilik di CMS dev:** halaman "order" masih berisi 5 langkah lama; seed baru berisi 8 langkah
> situs lama, salin bila ingin sama. Arsipkan 4 produk "Kategori" (tidak tampil di situs). Biaya kancing (dulu +2.000)
> tidak punya slot harga: tambahkan sebagai kerah di Pengaturan harga bila masih berlaku. Kelas Reguler kini berisi kain
> sesuai Pengaturan (Milano, Brazil, Waffle); dulu situs menampilkan 6.

**Tahap 7 — Deploy dan pengerasan.** nginx, HTTPS, Cloudflare (mode Full strict), tiga unit systemd (website, admin, backend), `ufw`/`fail2ban`, backup (bagian 7), uji pemulihan, daftar periksa keamanan, uji beban ringan. DNS `insafisports.com` **dan `admin.insafisports.com`** → `76.13.192.117` lewat Cloudflare.

> **Masukan dari Tahap 0 untuk Tahap 7** (wajib dikerjakan saat deploy):
> - Dua server block nginx sesuai bagian 2: `insafisports.com` (tanpa `/api/admin` dan tanpa `/admininsafiid`) dan
>   `admin.insafisports.com` (root → `/admininsafiid/`, `X-Robots-Tag: noindex` di semua path). Backend produksi:
>   `ALLOWED_ORIGIN=https://admin.insafisports.com`, `COOKIE_SECURE=true`.
> - IP klien: `set_real_ip_from` rentang IP Cloudflare + `real_ip_header CF-Connecting-IP`, lalu di lokasi `/api/`
>   **timpa** header: `proxy_set_header X-Forwarded-For $remote_addr;` (jangan `$proxy_add_x_forwarded_for`).
>   Tanpa ini, pembatas login per IP bisa dielakkan dengan header palsu. Template lama di `admin-dashboard/deploy/`
>   tidak melakukannya; jangan disalin.
> - Super admin pertama di VPS dibuat dengan `npm run create-super-admin:prod`; pemulihan akun lewat
>   `unlock-user:prod` dan `reset-super-admin-2fa:prod` (lihat `backend/README.md`).
>
> - Dari Tahap 5: blok nginx `admin.insafisports.com` juga melayani `/media/` (gambar publik untuk editor konten);
>   `/api/public/` di `insafisports.com` dengan `proxy_set_header Cookie "";` dan tanpa `Set-Cookie` di cache.
>   Isi situs pertama kali dengan `npm run seed-content:prod -- --website-dir <folder website>` (sekali; aman diulang).
> - Dari Tahap 6:
>   - Log akses nginx mencatat `$uri`, **bukan** `$request_uri` (token pratinjau ada di query `?preview=`).
>   - `/media/`: foto unggahan (`DATA_DIR/media/public/<hash>/…`) dan file statis website (`public/media/…`) berbagi
>     awalan. Pakai `try_files` ke `DATA_DIR/media/public` lalu teruskan ke website (127.0.0.1:3000).
>   - Website: unit systemd `node .output/server/index.mjs` dengan `HOST=127.0.0.1`, `PORT=3000`,
>     `API_ORIGIN=http://127.0.0.1:3200`, direktori kerja yang bisa ditulis untuk `.cache/`. Admin dibangun dengan
>     `NEXT_PUBLIC_SITE_ORIGIN=https://insafisports.com`; backend butuh `PREVIEW_TOKEN_SECRET`.
>   - Sumber CSP website (`Content-Security-Policy` dipasang di nginx): `default-src 'self'; script-src 'self'
>     'unsafe-inline'` (skrip hidrasi TanStack inline; ganti dengan nonce bila didukung); `style-src 'self' 'unsafe-inline'`
>     (atribut `style` React); `img-src 'self' data: blob:` (logo invoice kalkulator, ikon select); `font-src 'self'`;
>     `connect-src 'self'`; `object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`. Tidak ada
>     sumber pihak ketiga.
>
> **Daftar tunda** (ditunda dengan sengaja di Tahap 0, dikerjakan di Tahap 7):
> - Kuota/rate limit unggahan file privat per pengguna, cek ruang disk, dan urutan tulis (baris DB dulu, atau bersihkan
>   file yatim bila insert gagal).
> - Masa berlaku password sementara (mis. 72 jam) untuk akun yang dibuat/di-reset super admin.
> - 4 error lint React Compiler `set-state-in-effect` di `admin/` (rute awal dan buka pelanggan di `AdminApp`,
>   pemuatan di `FinanceDialog` dan `OrderEditor`): perlu menulis ulang pola pemuatan data, bukan perbaikan kecil.
> - Dari Tahap 6: `@lovable.dev/vite-tanstack-config` tetap dipakai (di dalam build Lovable ia memaksa target
>   Cloudflare; build kita sendiri memakai `node-server`). `src/lib/lovable-error-reporting.ts` dibiarkan: hanya
>   memanggil `window.__lovableEvents` bila ada (editor Lovable), tanpa permintaan keluar. Endpoint
>   `/kalkulator/harga.json` dan proxy `/media` di `src/server.ts` hanya untuk menjalankan website sendiri; di produksi
>   nginx melayani `/media`. Cabang ini **tidak boleh** di-push ke cabang yang terhubung ke Vercel/Lovable sebelum deploy
>   VPS siap (build Vercel akan rusak).

## 7. Backup (data produksi hanya ada di VPS)

- Harian: `mysqldump --single-transaction` + arsip `DATA_DIR` (private + public + original), dienkripsi, dikirim ke Google Drive dengan `rclone`; simpan 30 hari.
- Snapshot Hostinger sebelum setiap deploy besar.
- **Uji pemulihan** ke server kosong dilakukan sekali sebelum go-live; backup yang belum pernah dipulihkan dianggap belum ada.

## 8. Konvensi

- TypeScript strict, tanpa `any` kecuali dikomentari alasannya.
- Tambah dependensi hanya bila ada alasan kuat; daftar awal backend: `fastify`, `@fastify/cookie`, `@fastify/rate-limit`, `@fastify/multipart`, `mysql2`, `zod`, `argon2` (atau `@node-rs/argon2`), `otplib`, `sharp`.
- Perubahan skema hanya lewat migrasi SQL bernomor; tidak ada `CREATE TABLE` di kode aplikasi.
- Setiap logika uang/keamanan baru wajib punya tes.
- Jangan commit/push tanpa persetujuan pemilik repo. Jangan menulis ulang riwayat git.
