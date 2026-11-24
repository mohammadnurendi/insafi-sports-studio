# Prompt untuk sesi Claude Code baru: Tahap 5, 6, 7

Tempel isi blok di bawah ini sebagai pesan pertama di sesi baru (folder kerja: `F:\insafi\insafi-sports-studio`).

```
Jawab dalam Bahasa Indonesia yang sederhana (istilah teknis tetap Inggris). Jangan commit, push, atau menghapus data
tanpa persetujuan saya. Jelaskan singkat sebelum mengubah banyak file. Rahasia (.env, password, kunci TOTP) jangan
pernah dicetak atau ditulis ke chat.

Baca dulu, berurutan:
1. docs/architecture-plan.md  (keputusan, peran, keamanan, 7 tahap, status Tahap 1-4)
2. backend/README.md          (endpoint, akun DB, aturan)
3. admin/README.md            (UI admin)

Keadaan sekarang: Tahap 1-4 SELESAI dan terverifikasi (backend Fastify + TypeScript + MariaDB 10.11, 72 tes lulus;
admin/ = Next.js static export). Backend sudah punya: login + 2FA, peran cs/super_admin, pesanan, pembayaran, file
privat, media publik (WebP/AVIF), kelola akun. Yang BELUM ada: CMS (Tahap 5), website + kalkulator dari API (Tahap 6),
deploy (Tahap 7). Aplikasi belum siap hosting.

Aturan kerja (dari rencana induk, jangan dilanggar):
- Setiap route wajib mendeklarasikan `config: { access: 'public' | Role[] }` (default deny).
- Perubahan skema hanya lewat migrasi SQL bernomor (berikutnya 005_...), lengkap dengan GRANT per tabel untuk
  {{app_account}}. Tidak ada CREATE TABLE di kode aplikasi. Jangan beri DELETE kecuali dibutuhkan; riwayat append-only.
- Setiap perubahan super admin ditulis ke audit_log. Logika uang/keamanan baru wajib punya tes.
- Tambah dependensi hanya bila ada alasan kuat. Jangan menulis ulang riwayat git (repo terhubung ke Lovable lama).
- Dev database: MariaDB 10.11 port 3307 (service MariaDB1011). Tes: `cd backend; npm test` harus tetap hijau.
- Pekerjaan jangan dianggap selesai sebelum diuji sungguhan (tes otomatis + dicoba di browser), dan laporkan jujur apa
  yang belum diuji.

TAHAP 0 - REVIEW KRITIS (WAJIB, sebelum menambah fitur apa pun):
Tahap 1-4 ditulis dalam satu sesi lain yang TIDAK memakai skill review/keamanan yang terpasang dan belum pernah
direview pihak independen. Anggap kode itu belum tepercaya. Jangan percaya klaim "lulus tes" di dokumen; jalankan sendiri.
Gunakan skill dan agent yang terpasang, bukan hanya membaca sekilas:
- Skill agent-skills:security-and-hardening dan agent atau skill security-auditor atas backend/src (auth, sesi, CSRF,
  upload, hak akses DB, rate limit, header, penanganan rahasia, race condition uang).
- Skill agent-skills:code-review-and-quality (atau /code-review) atas backend/ dan admin/.
- Skill audit-suite:audit-as-backend-eng, audit-as-prod-readiness, dan audit-as-frontend-eng atau audit-as-ux-eng
  untuk admin/ (UI, aksesibilitas, alur CS vs super admin).
- agent-skills:test-driven-development / test-engineer: nilai apakah tes benar-benar menjaga aturan bisnis (DP 50%,
  lunas sebelum kirim, nomor invoice, tidak boleh overpay), dan tambahkan tes yang kurang.
Yang saya minta dilaporkan: daftar temuan berurutan dari paling berbahaya (bukti file:baris, skenario gagal nyata),
mana yang sudah Anda perbaiki, mana yang menunggu keputusan saya. Fokus curiga: logika port dari SQLite ke MariaDB
(src/orders/service.js), pembatasan peran per route, pipeline gambar, login/2FA/reset password, UI yang menyembunyikan
tombol tetapi server tidak menolak, dan salinan aturan bisnis ganda antara admin/app/lib dan backend/src/orders/lib.
Perbaiki bug yang jelas (dengan tes), lalu berhenti dan laporkan SEBELUM masuk Tahap 5.

TAHAP 5 - CMS konten (kerjakan dulu, lalu berhenti dan laporkan):
- Tabel + endpoint super_admin untuk: katalog produk, bahan, aturan harga, size chart, portofolio, kontak, teks halaman.
- Alur draf -> publikasi dengan riwayat versi (bisa kembali ke versi lama). Foto memakai pustaka media Tahap 3.
- Data awal (seed) diambil dari konten yang sekarang ada di src/lib/* supaya situs tidak kosong.
- Endpoint publik read-only /api/public/* (tanpa login, hanya konten yang sudah dipublikasi, tanpa data internal).
- UI super admin di admin/ (menu baru, hanya super_admin). Tes backend + coba di browser.

TAHAP 6 - Website dan kalkulator (setelah saya setuju hasil Tahap 5):
- Website utama (folder src/, TanStack Start) keluar dari Vercel ke target Node; konten dibaca dari /api/public/*
  (cache memori + invalidasi saat publikasi; cadangan konten seed bila API mati). Ada perubahan website saya yang belum
  ter-commit di working tree: JANGAN ditimpa atau dibuang; tanya bila bentrok.
- Kalkulator jadi rute /kalkulator, harga dari API (satu sumber kebenaran), tidak ditautkan dan noindex.

TAHAP 7 - Deploy (setelah saya setuju Tahap 6): buat file di deploy/ saja, jangan menyentuh server saya:
- nginx (admin/out di /admininsafiid, /api ke 127.0.0.1:3200, /media statis immutable, noindex, real_ip dari
  Cloudflare, jangan pernah ekspos media/originals dan private), 3 unit systemd, ufw + fail2ban, backup harian
  (mysqldump + DATA_DIR, terenkripsi, rclone ke Google Drive, simpan 30 hari), skrip uji pemulihan, dan checklist
  langkah manual untuk saya (DNS insafisports.com -> 76.13.192.117 via Cloudflare Full strict, buat super admin baru di
  VPS dengan create-super-admin; JANGAN pakai kredensial dev).

Mulai dari Tahap 0 (review). Beri rencana singkat dulu, tunggu persetujuan saya, baru kerjakan. Setelah Tahap 0
dilaporkan dan saya setuju, lanjut ke Tahap 5.
```

## Catatan untuk Anda

- Pekerjaan Tahap 1-4 belum ter-commit. Sesi baru tetap melihatnya di folder, tetapi sebaiknya commit dulu supaya aman.
- `admin-dashboard/` masih ada sebagai referensi. Hapus setelah Anda yakin `admin/` sudah cukup.
