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

**Tahap 6 — Website dan kalkulator.** Ubah website ke target Node; konten dibaca dari `/api/public/*` (cache memori + invalidasi saat publikasi; cadangan konten seed jika API mati). Kalkulator dipindah menjadi rute `/kalkulator` yang membaca harga dari API (satu sumber kebenaran), tetap tidak ditautkan dan noindex.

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
> **Daftar tunda** (ditunda dengan sengaja di Tahap 0, dikerjakan di Tahap 7):
> - Kuota/rate limit unggahan file privat per pengguna, cek ruang disk, dan urutan tulis (baris DB dulu, atau bersihkan
>   file yatim bila insert gagal).
> - Masa berlaku password sementara (mis. 72 jam) untuk akun yang dibuat/di-reset super admin.
> - 4 error lint React Compiler `set-state-in-effect` di `admin/` (rute awal dan buka pelanggan di `AdminApp`,
>   pemuatan di `FinanceDialog` dan `OrderEditor`): perlu menulis ulang pola pemuatan data, bukan perbaikan kecil.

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
