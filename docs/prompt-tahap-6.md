# Prompt Tahap 6: website dan kalkulator membaca dari API

Kamu mengerjakan **Tahap 6** proyek Insafi Sports (repo `F:\insafi\insafi-sports-studio`). Tahap 1–5 sudah selesai dan
terverifikasi: backend (`backend/`, Fastify + MariaDB, 192 tes), admin (`admin/`, Next.js statis) dan CMS konten.
Tujuan Tahap 6: **website publik (`src/`, TanStack Start) berhenti membaca konten dan harga dari file `src/lib`, dan
membacanya dari backend lewat `GET /api/public/content`**; website dibuild untuk target Node (bukan Vercel); kalkulator
internal `/kalkulator` membaca harga dari API. Setelah ini, Tahap 7 (deploy ke VPS) dikerjakan terpisah. **Jangan
mengerjakan Tahap 7** (nginx, systemd, firewall, backup).

## Aturan kerja (wajib)
- Bahasa: Indonesia yang jelas. Istilah teknis, nama fungsi, perintah, dan error tetap dalam bahasa Inggris.
- **Jangan commit, push, atau menghapus data** tanpa persetujuan eksplisit. Proyek ini terhubung ke Lovable (lihat
  `AGENTS.md`): jangan menulis ulang riwayat git.
- OS Windows 11, shell PowerShell 5.1: jangan memakai `&&`. Berikan satu perintah per blok.
- Utamakan solusi sederhana. Tambah dependensi hanya bila benar-benar perlu, dan sebut alasannya.
- Jangan menyentuh `admin-dashboard/` (folder lama) dan `public/media/order/`. Jangan mengubah skema database atau
  endpoint yang sudah ada di backend, kecuali bagian "Pratinjau" di bawah. Jangan melonggarkan pemeriksaan di pipeline media.
- Sebelum mengubah banyak file, jelaskan singkat rencananya. Kerjakan bertahap dan jalankan tes tiap tahap.
- Laporkan jujur: tes yang gagal, langkah yang dilewati, dan yang tidak kamu verifikasi.

## Baca dulu (jangan menebak)
1. `docs/architecture-plan.md`: bagian 2 (domain dan batas admin/publik), Tahap 5 dan Tahap 6 (termasuk "Masukan dari Tahap 5
   untuk Tahap 6"), dan daftar Tahap 7.
2. `backend/README.md`: bagian "Website content" dan "Endpoints so far". Pelajari bentuk respons `GET /api/public/content`
   dengan memanggilnya langsung ke backend dev (`http://localhost:3200/api/public/content`, database dev sudah di-seed).
3. `backend/src/content/` (schemas, service, routes) untuk bentuk setiap jenis konten (produk, bahan, size chart,
   portofolio, kontak, halaman, harga).
4. Website: `src/routes/*`, `src/lib/*`, `src/components/*`, `vite.config.ts`, `vercel.json`, `src/server.ts`,
   `docs/internal-calculator.md`, dan folder `public/kalkulator/`.

Sebelum mengubah apa pun, jalankan `git status` dan pastikan kondisi awalnya kamu catat. Rekam kondisi **sebelum**:
jalankan website lama (`npm run dev` di root) dan simpan teks halaman atau tangkapan layar semua rute (`/`, `/harga`,
`/katalog`, `/material`, `/size-chart`, `/portofolio`, `/how-to-order`, `/contact`) sebagai pembanding. Setelah selesai,
hanya tabel harga dan konten yang memang berasal dari CMS yang boleh berbeda.

## Keputusan yang sudah final (jangan ditanyakan ulang)
1. **Satu sumber harga: konfigurasi pesanan.** API memberi 3 kelas dengan satu harga tetap per pcs (Pricelist Juni 2026),
   plus `pricing.collars`. Kelas "Top Tier"/"Microcool" dan harga bertingkat per jumlah **tidak ada lagi**. Tampilan tabel
   harga website (`PriceGuide`, `HomeOverview`, dan tempat lain yang menampilkan 5 tingkat jumlah dan 4 kelas) harus
   disesuaikan ke 3 kelas tetap. Harga kerah di `src/lib` (Classic 10.000, kancing 2.000) dan `startingJerseyPrice`
   70.000 diganti dengan nilai dari API. Tidak boleh ada angka harga yang tersisa di kode website.
2. **Nomor WhatsApp publik: 6289654269940**, diambil dari kontak CMS (jangan ditulis ulang di kode).
3. **Empat produk lama yang memakai gambar situs pihak ketiga (pesmaster.com, CDN Shopee, nike.com) dihapus dari website.**
   Hapus datanya dari `src/lib` dan semua rujukannya. Setelah itu tidak boleh ada URL gambar eksternal di kode website
   (cari dengan grep `https://` pada `src/`, `public/` dan CSS; sisakan hanya tautan navigasi atau media sosial milik sendiri).
4. **Teks CMS adalah teks biasa.** Render sebagai teks React (escape otomatis). Dilarang `dangerouslySetInnerHTML`,
   `innerHTML`, atau menyisipkan teks CMS ke atribut `href`/`src` tanpa validasi skema (`https:`, `http:`, `tel:`,
   `mailto:`, atau path relatif `/`). Baris baru dalam teks = paragraf terpisah.
5. **Gambar** memakai `src`, `variants` (srcset WebP/AVIF lewat `<picture>`), `width`/`height`, dan `alt` dari API. 12 file
   SVG (`vectorFile`) tetap aset statis website di `public/`, bukan dari backend.
6. **Lovable dilepas dari alur kerja** tetapi paketnya jangan dicabut terburu-buru: konfigurasi build memakai
   `@lovable.dev/vite-tanstack-config`. Ubah target Nitro dari `vercel` ke `node-server` lewat opsi `nitro` yang sudah ada
   di `vite.config.ts`. Hapus rute `/kalkulator` khusus Vercel di konfigurasi itu. Boleh mengganti paketnya hanya bila
   build dan dev tetap berjalan; kalau berisiko, biarkan dan catat sebagai daftar tunda. Hapus atau netralkan pelaporan
   galat ke Lovable (`src/lib/lovable-error-reporting.ts`) bila membuat permintaan keluar yang tidak diperlukan.

## Pekerjaan

### A. Lapisan konten di server website
- Buat modul server-only yang mengambil `GET {API_ORIGIN}/api/public/content` (env `API_ORIGIN`, default
  `http://127.0.0.1:3200`) dari sisi server (SSR). Browser pengunjung **tidak** memanggil backend untuk konten.
- Cache di memori proses dengan revalidasi bersyarat (`If-None-Match`/ETag): jangan menembak backend lebih sering dari
  sekali per 10 detik; respons 304 memakai salinan lama. Bila API gagal, pakai salinan terakhir yang berhasil. Simpan salinan
  itu juga di disk (`.cache/content.json`, masuk `.gitignore`) agar tetap tersedia setelah restart. Bila belum pernah ada
  salinan dan API mati, tampilkan halaman galat 503 yang rapi (bukan layar kosong).
  (Ini sengaja menggantikan "cadangan konten seed" di rencana: payload seed merujuk gambar yang disajikan backend,
  sehingga tanpa backend cadangan seed tidak berguna. Catat keputusan ini di `docs/architecture-plan.md`.)
- Validasi respons dengan skema (zod atau setara) di batas ini. Bentuk tak dikenal ditolak dan salinan lama dipakai;
  jangan percaya JSON begitu saja.
- Tidak ada cookie yang dikirim ke atau diterima dari `/api/public/*`. Header `Cache-Control` halaman HTML: jangan
  diperlakukan sebagai statis abadi (HTML mengikuti konten, maksimal beberapa menit; Cloudflare tidak boleh menyimpan
  HTML lama lebih lama dari itu). Aset berhash boleh `immutable`.
- Dev: tambahkan proxy Vite untuk `/api/public` dan `/media` ke `API_ORIGIN` agar gambar dari backend tampil di dev.

### B. Pindahkan halaman ke data API
Satu per satu, dengan tes: beranda, `/harga`, `/katalog`, `/material`, `/size-chart`, `/portofolio`, `/how-to-order`,
`/contact`, dan komponen yang memakainya (`PriceGuide`, `HomeOverview`, `FeaturedCarousel`, `MaterialGuide`, `SizeGuide`,
`OrderCardStack`, dll). Data dari `src/lib/*` yang kini ada di CMS dihapus dari `src/lib` (jangan menyisakan dua sumber).
Teks yang tertanam di komponen dan belum ada slotnya di CMS: biarkan dulu bila tidak ada slot yang cocok, lalu daftarkan di
laporan sebagai sisa pekerjaan. Jangan mengarang jenis konten baru di backend.
- SEO tetap: `<title>`, deskripsi, dan Open Graph dari konten; satu `<h1>` per halaman; halaman 404 dan 503 yang jelas.
- Tidak boleh ada layout shift baru: gambar selalu punya `width`/`height`.

### C. Target Node
- `npm run build` menghasilkan keluaran Node (`.output/server/index.mjs`). Tambahkan skrip `start` yang
  menjalankannya dengan `HOST=127.0.0.1` dan `PORT` dari env (default 3000). Dokumentasikan variabel env di README root.
- Hapus ketergantungan pada Vercel (`vercel.json`, preset). Jangan membuat berkas deploy server (itu Tahap 7).
- Pastikan `npm run build` dan `npm run start` benar-benar berjalan dan melayani halaman dengan data dari API.

### D. Kalkulator `/kalkulator`
- Sekarang berupa aplikasi statis di `public/kalkulator/` dengan harga lokal di browser. Ubah supaya **harga dan kelas
  diambil dari API** (satu sumber kebenaran, sama dengan pesanan). Pengaturan usaha, alamat, dan rekening tetap lokal di
  browser pemakai (jangan pernah diisi dari API publik; endpoint publik memang tidak menyediakannya).
- Tetap tidak ditautkan dari menu, footer, dan sitemap. Noindex lewat `<meta name="robots">` **dan** header
  `X-Robots-Tag: noindex, nofollow, noarchive` yang diset oleh aplikasi (rute server) agar tidak bergantung pada nginx.
- Bila API tidak terjangkau, kalkulator menampilkan pesan jelas dan memakai harga terakhir yang tersimpan di browser,
  dengan penanda bahwa harganya mungkin tidak terbaru.
- Jangan memuat sumber daya dari domain luar (font dan skrip PDF sudah dibundel; pertahankan).
- Uji: hitung 12×87.000 dan 24×87.000 (ganti ke harga kelas yang sah dari API), pratinjau invoice, unduh PDF, empat lebar
  layar, tanpa galat konsol.

### E. Pratinjau draf di website sungguhan
Super admin harus bisa melihat draf konten di tampilan website asli (sekarang pratinjau hanya di dalam admin).
- Backend: endpoint admin `POST /api/admin/content/preview-token` (hanya `super_admin`, `config: { access: ['super_admin'] }`)
  yang mengembalikan token bertanda tangan HMAC berumur ≤10 menit, tanpa menyimpan data pengguna di dalamnya. Dicatat di
  audit. Endpoint publik terpisah yang memverifikasi token dan mengembalikan konten **termasuk draf**, dipanggil hanya dari
  server website (tidak dari browser). Token tidak pernah masuk log atau URL yang dikirim ke pihak ketiga.
- Website: rute pratinjau (mis. `?preview=<token>`) merender dengan konten draf, `noindex`, `Cache-Control: no-store`,
  tidak mengisi cache publik. Tanpa token valid: perilaku biasa.
- Tombol "Lihat di website" di admin (Konten website) membuka alamat itu di tab baru.
- Tes backend: token kedaluwarsa, token diubah, token dari lingkungan lain, akun `cs` ditolak, dan respons tanpa token valid
  tidak pernah memuat draf. Pertahankan prinsip default-deny dan CSRF yang ada.

### F. Pembersihan konten saat terbit (tanpa menunggu menit)
Catatan Tahap 5: perubahan terlihat paling lambat sekitar 1 menit. Karena website mem-revalidasi ETag tiap ≤10 detik,
cukup pastikan jeda itu terlihat di dokumentasi. Jangan membuat webhook rumit.

## Keamanan (periksa dan tulis tesnya)
- Tes yang memastikan teks berisi `<script>`, `<img onerror=…>`, dan `javascript:` dari API muncul sebagai teks harfiah di
  HTML hasil render, bukan sebagai elemen.
- Tes bahwa tidak ada `dangerouslySetInnerHTML`/`innerHTML` di `src/` (grep di tes atau aturan lint).
- Website tidak membocorkan `API_ORIGIN`, token, atau pesan galat backend ke browser.
- Tidak ada rahasia di bundel klien. Variabel env hanya yang diawali `VITE_` yang boleh sampai ke klien, dan tidak ada yang sensitif.
- Header respons dari aplikasi website: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`,
  `X-Frame-Options: DENY` untuk semua rute (CSP penuh dan HSTS menjadi pekerjaan nginx di Tahap 7; catat daftar sumber yang
  dibutuhkan website supaya CSP-nya mudah ditulis nanti).

## Definisi selesai
- `npm run build` dan `npm run start` di root berhasil; semua rute termuat dengan data dari API; tidak ada galat konsol.
- Tes: seluruh tes backend lulus (192 + yang baru), typecheck backend bersih; tes baru untuk website (escape teks, parser
  respons, perilaku cache dan cadangan, tabel harga 3 kelas) lulus. Bila website belum punya runner tes, pakai `node --test`
  bawaan dengan sesedikit mungkin dependensi, dan jelaskan pilihannya.
- Uji browser (Edge atau Chrome, empat lebar layar): semua rute, kalkulator, dan pratinjau draf. Bandingkan dengan rekaman
  "sebelum".
- Tidak ada angka harga atau URL gambar eksternal tersisa di `src/` dan `public/`.
- `git status`: tidak ada perubahan di `admin-dashboard/` atau `public/media/order/`. Daftar semua file yang berubah.
- Perbarui `docs/architecture-plan.md` (status Tahap 6, keputusan cadangan konten, daftar tunda) dan README root.

## Review independen sebelum melapor (jangan dilewati)
Jalankan sebagai subagent, lalu **verifikasi sendiri tiap temuan** sebelum memperbaikinya:
- `agent-skills:security-auditor`: XSS dari teks CMS, token pratinjau, kebocoran data draf lewat cache, SSRF lewat `API_ORIGIN`.
- `agent-skills:code-reviewer`: kebenaran, sisa kode dua-sumber, penanganan galat.
- `frontend-budget-guard`: bobot halaman setelah perubahan.
- `agent-skills:accessibility-auditor`: tabel harga baru dan kalkulator.
Perbaiki temuan yang valid dan sertai tes. Temuan yang ditunda dicatat dengan alasan.

## Laporan akhir
Tulis: apa yang dibangun; hasil tes (angka nyata); hasil uji browser; temuan review dan nasibnya; yang **tidak**
diverifikasi; sisa pekerjaan (teks tertanam komponen yang belum punya slot CMS); dan apa yang harus dilakukan pemilik.
Lalu **berhenti**. Jangan mulai Tahap 7, jangan commit, jangan push.
