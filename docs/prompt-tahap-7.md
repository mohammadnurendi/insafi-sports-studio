# Prompt Tahap 7: deploy dan pengerasan server

Kamu mengerjakan **Tahap 7** proyek Insafi Sports (repo `F:\insafi\insafi-sports-studio`). Tahap 1–5 selesai. Tahap 6
(website membaca konten dari API, target Node, kalkulator, pratinjau draf) **sedang diselesaikan sesi lain di cabang
`tahap-6-website-api`**. Tujuan Tahap 7: semua berkas dan panduan yang diperlukan agar pemilik bisa menaikkan seluruh
sistem ke satu VPS Hostinger (Ubuntu, KVM 4, IP `76.13.192.117`) dengan domain `insafisports.com` dan
`admin.insafisports.com` di belakang Cloudflare, aman, bisa dipulihkan, dan bisa di-rollback.

Kamu **tidak punya akses ke VPS** (tanpa SSH, tanpa kredensial) dan tidak boleh mencoba. Hasil pekerjaanmu adalah
**berkas di `deploy/`, skrip, dan satu panduan langkah demi langkah** yang dijalankan pemilik sendiri di server. Karena itu
setiap berkas harus bisa diperiksa sendiri (sintaks, uji lokal bila mungkin) dan panduan harus memuat cara memverifikasi
tiap langkah.

## Aturan kerja (wajib)
- Bahasa: Indonesia yang jelas. Perintah, nama berkas, dan istilah teknis tetap dalam bahasa aslinya.
- **Jangan commit, push, merge, atau mengganti cabang.** Proyek terhubung ke Lovable (`AGENTS.md`) dan Vercel masih
  melayani website lama dari repo ini. Tetap di cabang yang sedang aktif (periksa dengan `git branch --show-current`).
- Sesi Tahap 6 bekerja di folder yang sama. Sampai pemilik menyatakan Tahap 6 selesai, kamu **hanya membuat berkas baru
  di `deploy/` dan `docs/`**. Jangan mengubah `src/`, `public/`, `backend/`, `admin/`, atau konfigurasi build root.
  Pengecualian: berkas `.gitattributes` di root (lihat di bawah). `docs/architecture-plan.md` diedit hanya di akhir,
  dengan `Edit` kecil setelah dibaca ulang saat itu juga (sesi lain bisa mengubahnya).
- Jangan menyentuh `admin-dashboard/` dan `public/media/order/`. Template di `admin-dashboard/deploy/` **tidak boleh
  disalin**: ia tidak menimpa `X-Forwarded-For` dan dirancang untuk arsitektur lama.
- Jangan pernah menulis rahasia nyata (password, kunci, token) ke berkas, log, atau obrolan. Berkas contoh memakai
  placeholder yang jelas. Cara membuat rahasia selalu di server oleh pemilik (`openssl rand -base64 32`).
- Windows 11, PowerShell 5.1 di mesin pemilik: tanpa `&&`; satu perintah per blok kode di panduan. Perintah di server
  adalah Ubuntu (bash).
- Utamakan solusi sederhana dan bahan bawaan Ubuntu. Setiap paket atau layanan pihak ketiga baru harus disebut dengan
  alasannya.
- **Semua berkas di `deploy/` harus berakhir baris LF** (skrip dengan CRLF gagal di Linux). Tambahkan ke `.gitattributes`
  root: `deploy/** text eol=lf` (dan `*.sh text eol=lf`), lalu pastikan berkas yang kamu tulis memang LF.
- Laporkan jujur: apa yang kamu uji, bagaimana, dan apa yang **tidak bisa** diuji tanpa server.

## Baca dulu
1. `docs/architecture-plan.md` seluruhnya: bagian 1–2 (keputusan, arsitektur, subdomain admin), 3–5 (peran, keamanan,
   foto), Tahap 7 beserta "Masukan dari Tahap 0/5 untuk Tahap 7" dan "Daftar tunda", bagian 7 (backup).
2. `backend/README.md` (akun database, setup, skrip, CLI pemulihan akun, "Website content", catatan keamanan),
   `backend/.env.example`, `backend/package.json`, `backend/src/config.ts`, dan migrasi (hak akses `{{app_account}}`).
3. `package.json` root dan `scripts/start.mjs` (cara website dijalankan), `docs/tahap-6-handoff.md`, README root bila
   sudah diperbarui (variabel env website), `admin/next.config.ts` dan `admin/README.md`.
4. Muat skill `agent-skills:security-and-hardening` dan `agent-skills:shipping-and-launch` sebelum menulis.

## Keputusan yang sudah diambil (jangan ditanyakan ulang)
- **Dua layanan Node** berjalan lewat systemd: backend (`127.0.0.1:3200`) dan website (`127.0.0.1:3000`). Admin adalah
  berkas statis (`admin/out/`) yang dilayani nginx, tanpa proses Node (jadi bukan tiga unit seperti tertulis di rencana
  lama; catat ini).
- **Sertifikat origin: Cloudflare Origin CA** (15 tahun, mencakup `insafisports.com` dan `*.insafisports.com`), mode SSL
  Cloudflare **Full (strict)**. Tanpa certbot. Opsional di daftar tunda: Authenticated Origin Pulls.
- **Enkripsi backup: `age`** dengan kunci publik di server; **kunci privat hanya di pemilik** (server yang diretas tidak
  bisa membuka backup lama). Pengiriman ke Google Drive dengan `rclone` (scope `drive.file`), simpan 30 hari.
- **Build di server** lewat `deploy/deploy.sh`: `git fetch` + checkout tag/commit tertentu ke `/srv/insafi/releases/<waktu>`,
  `npm ci` di server (jangan menyalin `node_modules` dari Windows: `sharp` dan `@node-rs/argon2` butuh biner Linux),
  build tiga bagian, migrasi, lalu pindahkan symlink `/srv/insafi/current`, restart, cek `/health`, dan **rollback
  otomatis** ke rilis sebelumnya bila gagal. Simpan 5 rilis terakhir.
- Tata letak server: pengguna sistem `insafi` (tanpa shell login), kode di `/srv/insafi/`, rahasia di
  `/etc/insafi/backend.env` dan `/etc/insafi/web.env` (root:root, 0600, dibaca systemd lewat `EnvironmentFile`), data di
  `/var/lib/insafi/data` (`DATA_DIR`). Unit systemd menjalankan `node dist/server.js` langsung, **bukan** skrip npm
  (skrip npm memakai `--env-file=.env`). Sediakan pembungkus `deploy/bin/insafi-cli` untuk perintah `*:prod`
  (create-super-admin, unlock-user, reset-super-admin-2fa, seed-content, migrate) yang memuat `/etc/insafi/backend.env`.
- Notifikasi gagal backup: variabel opsional `HEALTHCHECK_URL` (ping ke Healthchecks.io, tanpa data). Tanpa itu, backup
  yang gagal diam-diam adalah risiko nyata: jelaskan ini di panduan dan biarkan pemilik memutuskan.

## Pekerjaan

### A. nginx (`deploy/nginx/`)
Satu blok per host, ditambah potongan bersama (`snippets/`), dan `default_server` yang menjawab `444` untuk Host tak dikenal
(akses langsung lewat IP tidak boleh membuka apa pun). `www.insafisports.com` dialihkan ke apex. Port 80 mengalihkan ke 443.
**`insafisports.com` (publik):**
- `/` ke website `127.0.0.1:3000`. `/kalkulator*` diberi `X-Robots-Tag: noindex, nofollow, noarchive` juga di nginx.
- `/media/` dilayani langsung dari `DATA_DIR/media/public/` dengan `Cache-Control: public, max-age=31536000, immutable`,
  tanpa `autoindex`, tanpa pernah menjangkau `media/originals/` atau `private/`. Uji traversal (`..%2f`, `//`).
- **`/api/admin/` dan `/admininsafiid` tidak ada di host ini** (404). `/api/public/`: ekspos hanya jalur yang memang
  dibutuhkan browser (periksa kode Tahap 6; bila website mengambil konten di server, jalur ini tidak perlu terbuka sama
  sekali, maka biarkan tertutup). **`/api/public/content/preview` tidak boleh terjangkau dari internet**; website
  memanggilnya langsung ke `127.0.0.1:3200`. Bila ada jalur publik yang diteruskan: `proxy_set_header Cookie "";`,
  `proxy_hide_header Set-Cookie;`, dan jangan simpan respons ber-cookie.
- Header ke website: `X-Real-IP $remote_addr` dan `X-Forwarded-For $remote_addr` (**menimpa**, bukan
  `$proxy_add_x_forwarded_for`). Alasannya: batas permintaan pratinjau dan batas login per IP bergantung pada ini.
- `client_max_body_size` kecil (1m) di host publik.
**`admin.insafisports.com`:**
- Root mengalihkan ke `/admininsafiid/`. `/admininsafiid` melayani `admin/out/` (cek pemetaan `root`/`alias` dengan build
  nyata: `basePath` memengaruhi jalur berkas; uji `/admininsafiid`, `/admininsafiid/`, aset `_next/static`, dan 404).
  Aset berhash `immutable`, HTML `no-cache`.
- `/api/admin/` ke `127.0.0.1:3200` (`client_max_body_size 30m` hanya di sini, batas unggahan backend 25 MB).
  `/media/` untuk editor konten. Semua jalur lain 404. `X-Robots-Tag: noindex, nofollow` di **semua** respons
  (`always`). Tidak ada `/api/public/` di host ini bila tidak diperlukan.
- Header: `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy: no-referrer`,
  `X-Frame-Options: DENY`, `Cross-Origin-Resource-Policy`. **CSP:** tulis kebijakan berdasarkan sumber yang benar-benar
  dipakai (hasil build dan halaman nyata; ekspor statis Next dan hidrasi TanStack memakai skrip inline, jadi periksa
  apakah nonce/hash memungkinkan). Pasang mode **enforce untuk admin bila terbukti tidak merusak halaman**, dan
  `Content-Security-Policy-Report-Only` untuk website lebih dulu. Jelaskan pilihanmu dan buktinya di panduan.
**Bersama:**
- IP asli: `set_real_ip_from` rentang IP Cloudflare + `real_ip_header CF-Connecting-IP`. **Jangan menulis daftar IP
  statis di repo**: sediakan `deploy/bin/update-cloudflare-ips.sh` (mengunduh `https://www.cloudflare.com/ips-v4` dan
  `ips-v6`, memvalidasi bentuknya, menulis berkas `include`, `nginx -t`, reload) dan timer mingguan.
- `limit_req` bertingkat: ketat untuk `/api/admin/auth/login`, longgar untuk API lain (periksa jalur login sebenarnya).
  Respons 429 yang jelas. Ini lapisan kedua di atas pembatas backend.
- TLS: hanya TLS 1.2+, cipher modern, OCSP stapling tidak perlu untuk Origin CA. gzip untuk teks. Tanpa `server_tokens`.
- Log akses mencatat **`$uri`, bukan `$request_uri`**, supaya token pratinjau (`?preview=`) tidak masuk log. Tambahkan
  logrotate dan batas ukuran journald.
- Uji `nginx -t` bila mungkin (mis. `docker run --rm -v ...:/etc/nginx/... nginx:stable nginx -t` bila Docker ada).
  Bila tidak ada cara lokal, katakan bahwa konfigurasi **belum diuji**, dan pastikan `deploy.sh` serta panduan selalu
  menjalankan `nginx -t` sebelum reload.

### B. systemd (`deploy/systemd/`)
`insafi-backend.service`, `insafi-web.service`, `insafi-backup.service` + `.timer`, `insafi-cloudflare-ips.service` + `.timer`.
Pengerasan: `User=insafi`, `NoNewPrivileges`, `ProtectSystem=strict`, `ReadWritePaths` hanya `DATA_DIR` (dan cache website
di `.cache/`), `ProtectHome`, `PrivateTmp`, `PrivateDevices`, `ProtectKernel*`, `RestrictAddressFamilies`,
`MemoryMax`, `Restart=on-failure`, `RestartSec`, `After=mariadb.service` untuk backend. Backend dan website hanya
mendengarkan `127.0.0.1`. Panduan memuat `systemd-analyze verify` dan `systemd-analyze security` sebagai pemeriksaan.

### C. Deploy dan rollback (`deploy/deploy.sh`, `deploy/rollback.sh`)
`set -euo pipefail`, kunci agar tidak berjalan dobel, log jelas, tidak mencetak rahasia. Urutan: ambil kode, `npm ci`,
build backend/website/admin (admin dengan `NEXT_PUBLIC_SITE_ORIGIN=https://insafisports.com`), **migrasi sebelum
pindah symlink**, pindah symlink, restart, tunggu `/health` dan halaman utama, rollback otomatis bila gagal. Migrasi
tidak bisa di-rollback otomatis: jelaskan di panduan (snapshot Hostinger + backup sebelum deploy yang mengandung migrasi).
Skrip dites dengan `bash -n` dan, bila `shellcheck` tersedia, dengan `shellcheck`.

### D. Server dan database (`deploy/server/`)
- Skrip pengaturan awal yang idempoten **atau** langkah panduan (pilih yang paling jelas): pengguna sudo untuk admin dan
  pengguna `insafi`, SSH hanya dengan key (matikan login password dan root), **dengan peringatan eksplisit:
  jangan menutup sesi SSH lama sebelum login baru terbukti berhasil di terminal kedua** (cadangan: terminal web
  hPanel Hostinger), `ufw` (22/80/443), `fail2ban` (jail sshd), `unattended-upgrades`, zona waktu dan NTP,
  pembatas journald. Catat bahwa Hostinger punya firewall di hPanel (jangan sampai dua firewall bertabrakan).
- MariaDB 10.11+: hanya `127.0.0.1`, `skip-name-resolve`, tanpa akses jarak jauh, hapus pengguna anonim dan database
  `test`, `root` hanya lewat socket. Templat SQL pembuatan database dan akun `insafi_migrator` / `insafi_app` sesuai
  `backend/README.md` (placeholder password, pemilik mengisi di server). Setelan minimal untuk RAM 16 GB (mis.
  `innodb_buffer_pool_size`), `utf8mb4`, dan `--single-transaction` untuk backup.
- Node 24 LTS terpasang dengan cara yang bisa diperbarui dan diverifikasi (tanda tangan/checksum), bukan `curl | bash`.
- Tidak ada port database atau Node yang terbuka ke internet: sediakan perintah `ss -tlnp` + pemindaian dari luar sebagai uji.

### E. Backup dan pemulihan (`deploy/backup/`)
- `backup.sh`: `mysqldump --single-transaction` (pengguna khusus backup, hak minimum), arsip `DATA_DIR` (media publik,
  originals, private), **terenkripsi `age`**, dikirim `rclone copy` ke Google Drive, retensi 30 hari. **`TOTP_ENC_KEY`
  dan `PREVIEW_TOKEN_SECRET` tidak boleh ada di arsip yang sama dengan dump** (tanpa `TOTP_ENC_KEY` rahasia TOTP tidak
  bisa didekripsi): `backend.env` dienkripsi sebagai arsip terpisah, dan panduan menyuruh pemilik menyimpan salinan
  offline `TOTP_ENC_KEY` dan kunci privat `age` di dua tempat berbeda (pengelola password + cetakan), **dengan peringatan
  bahwa tanpa itu backup tidak berguna**.
- Peringatan keamanan jujur: token `rclone` di server dapat menghapus backup yang dibuatnya bila server diretas. Jelaskan
  mitigasinya (`--drive-use-trash`, retensi sampah Drive, salinan bulanan manual ke penyimpanan lain).
- `restore-test.sh`: memulihkan backup terbaru ke database sementara dan folder sementara, memverifikasi jumlah baris
  tabel utama dan hash satu berkas media, lalu membersihkan. Panduan menjadwalkan uji pemulihan **sebelum go-live dan
  tiap bulan**. Skrip harus diuji lokal sejauh mungkin (mis. terhadap database uji MariaDB lokal dan folder uji; `age`
  dan `rclone` bisa tidak ada: sebutkan bagian yang tidak teruji).
- Snapshot Hostinger manual sebelum deploy besar dan sebelum migrasi (masukkan ke daftar periksa).

### F. Cloudflare dan DNS (di panduan; pemilik menekan tombolnya)
Daftar periksa persis: SSL **Full (strict)** + Origin CA terpasang, Always Use HTTPS, TLS minimum 1.2, rekaman A
`insafisports.com` dan `admin` ke `76.13.192.117` (proxied), `www` ke apex, tanpa AAAA bila IPv6 tidak dikonfigurasi.
**Jangan "Cache Everything"**; HTML dan `/api/*` tidak di-cache; `/media/*` boleh. Aktifkan Bot Fight Mode dan aturan
pembatasan laju bila tersedia di paket gratis (jangan mengandalkannya). Tampilkan cara memverifikasi `CF-Connecting-IP`.
Bagian **cutover dan rollback**:
1. Turunkan TTL lebih dulu. Pasang semuanya di VPS dan uji lewat `curl --resolve` / berkas `hosts` sebelum DNS berpindah.
2. Pindahkan rekaman DNS, pantau 24 jam. Biarkan proyek Vercel **dijeda, bukan dihapus**, minimal 7 hari.
3. Rollback: arahkan DNS kembali ke Vercel (jelaskan syaratnya: cabang Vercel masih `main` lama, **jangan merge cabang
   Tahap 6 ke `main` sebelum langkah ini selesai dan stabil**).
4. Urutan merge ke `main` dan efeknya pada Lovable/Vercel dijelaskan jelas sebagai keputusan pemilik.

### G. Pengujian asap dan beban ringan (`deploy/smoke.sh`)
Skrip `curl` yang bisa dijalankan dari mesin mana pun terhadap domain produksi (parameter domain), memeriksa: HTTP→HTTPS,
HSTS, `X-Robots-Tag` pada admin/kalkulator/api, akses langsung lewat IP ditolak, `/api/admin/*` di host publik 404,
`/api/admin/*` tanpa cookie 401, tidak ada `Set-Cookie` di host publik, `/media/` immutable dan tanpa daftar direktori,
traversal ditolak, `/api/public/content/preview` tidak terjangkau dari luar, `limit_req` aktif, galat 404/503 tidak
membocorkan versi atau jalur. Plus uji beban ringan (mis. `npx autocannon` selama 30 detik pada beranda dan konten; pantau
memori dan galat), dengan catatan bahwa Cloudflare dan `limit_req` bisa membatasi uji dari satu IP.

### H. Panduan pemilik: `docs/deploy-runbook.md`
Satu dokumen berurutan, bisa disalin-tempel, Indonesia, tiap langkah memuat **perintah, hasil yang diharapkan, dan cara
memastikannya berhasil**, dengan tanda jelas untuk langkah berisiko (kunci SSH, DNS, migrasi). Struktur:
0 Prasyarat pemilik (domain dan nameserver di Cloudflare, akun Google Drive, pasangan kunci `age` dibuat di PC pemilik,
kunci SSH, snapshot Hostinger) → 1 Pengerasan server → 2 Paket (nginx, MariaDB, Node, age, rclone, git) → 3 Database dan
akun → 4 Kode, env, build, migrasi → 5 nginx + sertifikat Origin CA → 6 systemd → 7 Data pertama (`create-super-admin:prod`
**diketik pemilik sendiri, password tidak lewat obrolan atau riwayat shell**, pemasangan 2FA, `seed-content:prod`) →
8 Uji lewat `hosts`/`curl --resolve` + `smoke.sh` → 9 Backup, `rclone authorize` dari PC pemilik, uji pemulihan →
10 Cutover DNS dan rollback → 11 Daftar periksa 7 hari pertama (log, disk, backup tiba di Drive, uji login CS, pratinjau
draf). Tambahkan bagian "Jika sesuatu gagal" (backend tidak naik, 502, sertifikat, terkunci dari SSH, 2FA hilang lewat
`reset-super-admin-2fa:prod`, rollback rilis) dan ringkasan kepemilikan rahasia (siapa menyimpan apa, di mana).
Buat juga `deploy/README.md` (peta berkas) singkat.

### I. Daftar tunda dari Tahap 0 dan Tahap 6
Kerjakan bagian ini **hanya bila pemilik menyatakan Tahap 6 selesai** (periksa laporan akhir Tahap 6 dan `git log`). Jika
belum, tulis saja sebagai "belum dikerjakan" di laporan. Kerjakan satu per satu, dengan tes, tanpa mengubah perilaku lain:
1. **Pratinjau: IP klien.** Website meneruskan `X-Real-IP` (dari nginx) sebagai `X-Forwarded-For` saat memanggil
   `/api/public/content/preview` (backend memakai `trustProxy: '127.0.0.1'`), supaya semua pengunjung tidak berbagi satu
   bucket 60/menit. Tes yang membuktikan dua IP berbeda tidak saling menghabiskan jatah.
2. Kalkulator `#priceStatus`: jangan memakai `hidden` bersamaan dengan teks (live region tidak dibacakan); biarkan elemen
   selalu ada dan sembunyikan saat kosong lewat CSS.
3. Admin `Content.jsx` `ViewOnSite`: label terlihat untuk pilihan halaman, "(tab baru)" untuk pembaca layar, alasan tombol
   nonaktif sebagai teks terlihat.
4. 404 aset yang tidak ada tidak boleh membawa `immutable`.
5. Backend: kuota/pembatasan laju unggahan file privat per pengguna, cek ruang disk sebelum menulis, urutan tulis (baris
   DB dulu atau bersihkan file yatim bila insert gagal).
6. Backend: masa berlaku password sementara (mis. 72 jam) untuk akun yang dibuat atau di-reset super admin.
7. `settings_revisions` menyimpan logo utuh tiap simpan: jangan menduplikasi logo (simpan hash atau referensi).
8. 4 error lint `set-state-in-effect` di `admin/` (pemuatan data di `AdminApp`, `FinanceDialog`, `OrderEditor`): tulis
   ulang pola pemuatan data. Ini perubahan lebih besar; kerjakan terakhir dan hanya bila tes admin dan uji browser
   tetap lulus, bila tidak, biarkan di daftar tunda dan jelaskan.
Setiap perubahan kode di bagian ini: tes backend (`cd backend`, `npm test`, memakai `insafi_test`, **jangan menyentuh
database `insafi`**), `npm run test:website`, `npm run build` (root dan admin), lalu laporkan angka nyata.

## Review independen sebelum melapor (jangan dilewati)
Jalankan subagent, lalu **verifikasi sendiri tiap temuan** sebelum memperbaikinya:
- `agent-skills:security-auditor`: kebocoran rute (admin di host publik, preview, `/media/originals`), header, hak systemd,
  izin berkas rahasia, enkripsi dan pengelolaan kunci backup, alur cutover.
- `agent-skills:code-reviewer`: skrip bash (kutip variabel, `set -euo pipefail`, penanganan galat, idempoten, keadaan
  setengah jadi saat gagal di tengah), konfigurasi nginx (urutan `location`, `alias` vs `root`, `add_header` yang hilang
  di blok bersarang).
Perbaiki temuan yang valid; temuan yang ditunda dicatat dengan alasannya.

## Definisi selesai
- Semua berkas di bagian A–H ada, LF, tanpa rahasia, tanpa IP Cloudflare statis; `bash -n` lulus untuk semua skrip.
- `nginx -t` lulus (atau dinyatakan belum teruji beserta alasannya); `docs/deploy-runbook.md` bisa diikuti dari nol oleh
  orang yang belum pernah mengelola server.
- Bagian I: dikerjakan dan diuji, atau jelas tertulis belum dikerjakan beserta alasannya.
- `git status`: tidak ada perubahan di `admin-dashboard/` dan `public/media/order/`; tidak ada perubahan di `src/`,
  `backend/`, `admin/` selain yang berasal dari bagian I. Daftar semua berkas baru dan berubah.
- `docs/architecture-plan.md`: status Tahap 7, keputusan (dua unit systemd, Origin CA, `age`), dan daftar tunda
  diperbarui.

## Laporan akhir
Tulis: yang dibangun; apa yang diuji dan caranya; **apa yang tidak bisa diuji tanpa server** (jangan menyembunyikan);
temuan review dan nasibnya; keputusan yang masih milik pemilik (notifikasi backup, kapan merge ke `main`, kapan DNS
berpindah); dan daftar prasyarat yang pemilik harus siapkan sebelum mulai mengikuti panduan. Lalu **berhenti**. Jangan
commit, jangan push, jangan menjalankan apa pun di server.
