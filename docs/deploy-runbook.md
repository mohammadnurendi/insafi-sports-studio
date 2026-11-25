# Panduan deploy Insafi Sports — Tahap 7

Panduan ini dijalankan **pemilik**, bukan agen. Tidak ada akses atau perubahan ke VPS selama penyiapan berkas ini.
Target: Ubuntu **24.04 LTS**, MariaDB 10.11+, Node 24 LTS, VPS `76.13.192.117`, Cloudflare di depan dua host.
Perintah server memakai Bash; PowerShell di PC ditandai. Setiap blok berisi satu perintah; jalankan berurutan dan berhenti
bila hasil berbeda. Ganti placeholder sebelum menjalankan. Jangan menyalin contoh password ke produksi.

Lingkup: A–H saja; **bagian I dan uji beban tidak dikerjakan**. Daftar bagian I ada di arsitektur sebagai
“dikerjakan setelah tayang”. Khusus preview, semua pengunjung masih berbagi bucket backend karena penerusan IP
website belum diubah; nginx sudah memasok X-Real-IP agar perbaikan berikutnya bisa dilakukan.

## 0. Prasyarat dan kepemilikan rahasia

Siapkan akses hPanel dan terminal web pemulihan Hostinger; domain/nameserver Cloudflare; akun Google Drive;
kunci SSH PC; alamat repo dan commit SHA penuh yang disetujui; serta **snapshot Hostinger sebelum perubahan besar**.
Catat tujuan DNS Vercel lama, cabang produksi Vercel (`main` lama), dan konfigurasi domainnya sebelum cutover.
Repo boleh privat: gunakan deploy key **read-only** yang dibuat pemilik; jangan menyimpan PAT dalam URL Git.

| Rahasia | Lokasi aktif | Cadangan milik pemilik |
| --- | --- | --- |
| SSH private key | PC pemilik | Pengelola password/offline terpisah |
| Origin CA private key | `/etc/insafi/tls/origin.key`, root 0600 | Salinan terenkripsi pemilik |
| DB passwords, TOTP_ENC_KEY, PREVIEW_TOKEN_SECRET | `/etc/insafi/backend.env`, root 0600 | Arsip rahasia terpisah; kunci TOTP juga offline |
| age public recipient | Server `backup.env` | Boleh diketahui umum |
| **age private identity** | **PC/mesin pemulihan pemilik saja, tidak pernah VPS** | Pengelola password + salinan offline di tempat berbeda |
| rclone OAuth token | `/var/lib/insafi-backup/rclone.conf`, root 0600 | Cabut dari Google bila server diretas |

**Tanpa kunci privat age dan TOTP_ENC_KEY, pemulihan lengkap tidak berguna.** Simpan salinan offline kunci TOTP
dan identity age di dua tempat terpisah (misalnya pengelola password dan cetakan/USB terenkripsi di lokasi lain).
Jangan taruh kunci privat age atau env di repo, obrolan, dump SQL, maupun arsip data.

Di PC pemilik, pasang age dan rclone dari distribusi resminya. Pada mesin pemulihan Linux tepercaya:

```bash
age-keygen -o insafi-recovery.agekey
```

Hasil: berkas identity privat dan public recipient `age1…`. Simpan privat; hanya salin recipient ke VPS.
Verifikasi recipient:

```bash
age-keygen -y insafi-recovery.agekey
```

`nginx`, `mariadb-server`, `git`, `curl`, `gnupg`, `xz-utils`, `python3`, `age`, `rclone`, `ufw`, `fail2ban`,
`unattended-upgrades` adalah paket yang dibutuhkan. age mengenkripsi, rclone mengirim ke Drive, python3 memvalidasi
CIDR dan arsip; lainnya menyediakan layanan, update dan verifikasi. Healthchecks.io **opsional**; keputusan pemilik.

## 1. Pengerasan server dan SSH — berisiko terkunci

Ambil snapshot di hPanel. Masuk lewat SSH yang sudah ada, lalu buat admin sudo (contoh `operator`).

```bash
sudo adduser operator
```

```bash
sudo usermod -aG sudo operator
```

Pasang public key PC ke `/home/operator/.ssh/authorized_keys` lewat editor; direktori 0700, file 0600 dan owner operator.
Verifikasi di **terminal kedua** dari PC:

```powershell
ssh operator@76.13.192.117
```

```bash
sudo -v
```

Hasil: login key dan sudo berhasil. **Jangan menutup sesi SSH lama sebelum login baru terbukti berhasil di terminal
kedua**, termasuk setelah reload SSH. Bila gagal, gunakan terminal web hPanel; jangan meneruskan pemadaman password.

Berkas `deploy/` pada PC adalah hasil yang direview di sesi ini. Transfer sendiri ke home operator melalui SCP.
Ini tidak memerlukan commit/push otomatis oleh agen:

```powershell
scp -r deploy operator@76.13.192.117:~/insafi-deploy
```

Di VPS, salin ke direktori root-owned (jalankan lagi setelah ada pembaruan skrip):

```bash
sudo install -d -m 0755 /usr/local/lib/insafi
```

```bash
sudo cp -R ~/insafi-deploy/. /usr/local/lib/insafi/
```

```bash
sudo chown -R root:root /usr/local/lib/insafi
```

```bash
sudo find /usr/local/lib/insafi -type f -exec chmod 0644 {} +
```

```bash
sudo find /usr/local/lib/insafi -type f -name '*.sh' -exec chmod 0755 {} +
```

```bash
sudo install -m 0755 /usr/local/lib/insafi/bin/insafi-cli /usr/local/sbin/insafi-cli
```

Setelah key login terbukti, pasang SSH drop-in **paling awal** agar override cloud-init diperiksa:

```bash
sudo install -m 0644 /usr/local/lib/insafi/server/sshd-insafi.conf /etc/ssh/sshd_config.d/00-insafi.conf
```

```bash
sudo sshd -t
```

```bash
sudo sshd -T | grep -E 'passwordauthentication|kbdinteractiveauthentication|permitrootlogin|pubkeyauthentication'
```

Hasil: password/kbdinteractive/root `no`, pubkey `yes`. Jika berbeda, baca urutan Include dan Match; jangan reload.

```bash
sudo systemctl reload ssh
```

Ulang login key dari terminal kedua. Buat pengguna runtime idempoten:

```bash
id insafi >/dev/null 2>&1 || sudo useradd --system --home-dir /nonexistent --shell /usr/sbin/nologin insafi
```

```bash
sudo timedatectl set-timezone Asia/Jakarta
```

```bash
sudo timedatectl set-ntp true
```

```bash
timedatectl status
```

Hasil: sinkronisasi aktif. Timer backup menggunakan UTC secara eksplisit.

## 2. Paket dan Node yang terverifikasi

```bash
sudo apt-get update
```

```bash
sudo apt-get install nginx mariadb-server git curl ca-certificates gnupg xz-utils python3 age rclone ufw fail2ban unattended-upgrades shellcheck
```

```bash
sudo dpkg-reconfigure -plow unattended-upgrades
```

Pilih update keamanan otomatis. Verifikasi dengan `systemctl status unattended-upgrades`.

Unduh keyring **resmi Node**, lihat fingerprint dan cocokkan dengan daftar resmi release-keys sebelum mempercayainya:

```bash
curl --fail --location --proto '=https' https://github.com/nodejs/release-keys/raw/refs/heads/main/gpg-only-active-keys/pubring.kbx -o /tmp/node-release-keys.kbx
```

```bash
gpg --no-default-keyring --keyring /tmp/node-release-keys.kbx --list-keys --with-fingerprint
```

Pilih versi patch Node 24 LTS dari halaman rilis resmi; jangan memakai placeholder sebagai versi:

```bash
read -r -p 'Versi Node 24 yang direview (v24.X.Y): ' NODE_VERSION
```

```bash
sudo /usr/local/lib/insafi/bin/install-node.sh "$NODE_VERSION" /tmp/node-release-keys.kbx
```

Hasil: `gpgv` mengesahkan checksum bertanda tangan, SHA256 cocok, kemudian versi Node/npm tampil. Skrip berhenti bila
verifikasi gagal. Untuk pembaruan ulangi dengan patch 24 terbaru, lalu restart kedua layanan dan uji smoke. Tidak ada
`curl | bash`. Sumber: [verifikasi Node](https://github.com/nodejs/node#verifying-binaries),
[keyring rilis](https://github.com/nodejs/release-keys), [status LTS](https://nodejs.org/en/about/previous-releases).

```bash
sudo install -m 0644 /usr/local/lib/insafi/server/jail.local /etc/fail2ban/jail.local
```

```bash
sudo systemctl enable --now fail2ban
```

```bash
sudo fail2ban-client status sshd
```

```bash
sudo install -d /etc/systemd/journald.conf.d
```

```bash
sudo install -m 0644 /usr/local/lib/insafi/server/journald-insafi.conf /etc/systemd/journald.conf.d/insafi.conf
```

```bash
sudo systemctl restart systemd-journald
```

```bash
sudo journalctl --disk-usage
```

Siapkan firewall setelah login operator terbukti. Bila SSH memakai port selain 22, sesuaikan **sebelum enable**.

```bash
sudo ufw allow 22/tcp
```

```bash
sudo ufw allow 80/tcp
```

```bash
sudo ufw allow 443/tcp
```

```bash
sudo ufw enable
```

```bash
sudo ufw status verbose
```

Hasil: hanya 22/80/443 untuk inbound. Firewall hPanel Hostinger juga harus mengizinkan ketiganya; hindari aturan
bertabrakan. Jangan membuka 3000/3200/3306. Akses HTTPS origin dengan Host sah masih mungkin tanpa Cloudflare;
Authenticated Origin Pulls atau pembatas IP firewall origin adalah pengerasan lanjutan yang belum diterapkan.

## 3. Database dan akun

```bash
sudo install -m 0644 /usr/local/lib/insafi/server/60-insafi.cnf /etc/mysql/mariadb.conf.d/60-insafi.cnf
```

```bash
sudo systemctl restart mariadb
```

```bash
sudo mariadb -e "SELECT VERSION(); SELECT User,Host,plugin FROM mysql.user;"
```

Hasil: MariaDB ≥10.11; root lokal menggunakan `unix_socket`. Tidak ada akun anonim/root remote. Jalankan pengamanan
interaktif, pertahankan socket root, hapus anonim dan database `test`:

```bash
sudo mariadb-secure-installation
```

```bash
sudo install -d -o root -g root -m 0700 /etc/insafi
```

```bash
sudo install -m 0600 /usr/local/lib/insafi/server/database.sql.example /etc/insafi/database.sql
```

Buka dengan `sudoedit /etc/insafi/database.sql`. Buat tiga password berbeda melalui `openssl rand -base64 32`
di terminal privat tanpa perekaman, isi placeholder di editor; jangan mengetik password di argumen perintah/history.
SQL tidak me-reset password akun yang sudah ada (`IF NOT EXISTS`); untuk rotasi lakukan ALTER USER secara terencana.

```bash
sudo sh -c 'mariadb < /etc/insafi/database.sql'
```

```bash
sudo mariadb -e "SHOW GRANTS FOR 'insafi_migrator'@'127.0.0.1'; SHOW GRANTS FOR 'insafi_app'@'127.0.0.1'; SHOW GRANTS FOR 'insafi_backup'@'127.0.0.1';"
```

Hasil: migrator punya DDL + grant option; app baru belum punya hak tabel sampai migrasi; backup hanya baca, show view,
trigger. Buffer pool 4 GB adalah titik awal untuk VPS 16 GB, pantau RAM sesudah kedua Node aktif.

## 4. Kode, env, build, migrasi — berisiko mengubah DB

```bash
sudo install -d -o root -g root -m 0755 /srv/insafi /srv/insafi/releases
```

```bash
sudo install -d -o insafi -g insafi -m 0750 /var/lib/insafi/data /var/cache/insafi-web /var/cache/insafi-npm
```

Nginx perlu membaca foto publik, tanpa memperoleh akses private/originals. Tambahkan ACL hanya pada direktori lintasan
dan public (paket `acl` mungkin perlu dipasang). Setelah seed, periksa lagi hak foto; jangan menambahkan www-data ke
grup insafi yang dapat membaca private.

```bash
sudo apt-get install acl
```

```bash
sudo install -d -o insafi -g insafi -m 0750 /var/lib/insafi/data/media /var/lib/insafi/data/media/public
```

```bash
sudo setfacl -m u:www-data:--x /var/lib/insafi /var/lib/insafi/data /var/lib/insafi/data/media
```

```bash
sudo setfacl -R -m u:www-data:rX /var/lib/insafi/data/media/public
```

```bash
sudo setfacl -m d:u:www-data:rX /var/lib/insafi/data/media/public
```

Isi alamat repo aktual (tanpa token) dan gunakan kredensial read-only milik root untuk mirror:

```bash
read -r -p 'URL repo tanpa token: ' REPO_URL
```

```bash
sudo git clone --mirror "$REPO_URL" /srv/insafi/repo.git
```

Jangan ulang clone jika mirror sudah ada; `deploy.sh` menjalankan fetch. Local checkout pemilik tetap pada
`tahap-6-website-api`. Skrip server mengekspor commit tertentu ke rilis baru, tanpa mengubah cabang lokal atau main.
Build menggunakan **npm/package-lock.json** sesuai keputusan prompt, bukan bun.lock.

```bash
sudo install -m 0600 /usr/local/lib/insafi/server/backend.env.example /etc/insafi/backend.env
```

```bash
sudo install -m 0600 /usr/local/lib/insafi/server/web.env.example /etc/insafi/web.env
```

Isi `sudoedit /etc/insafi/backend.env`: password sama dengan akun DB; buat **dua** nilai terpisah dari
`openssl rand -base64 32` untuk TOTP dan preview. File env berformat `KEY=value`, tanpa sintaks shell, ekspansi atau
multibaris. `web.env` tidak mengandung rahasia. Verifikasi izin, bukan mencetak isinya:

```bash
sudo stat -c '%U:%G %a %n' /etc/insafi/backend.env /etc/insafi/web.env
```

Hasil: `root:root 600`. Siapkan nginx + sertifikat (langkah 5), pasang unit (langkah 6) sebelum deploy pertama.
Untuk kode yang akan dijalankan, ambil SHA penuh dari review pemilik. Saat sesi ini dimulai HEAD adalah `b04f371`;
gunakan SHA penuh yang benar, bukan hash pendek atau branch bergerak.

```bash
read -r -p 'Commit SHA penuh yang disetujui: ' RELEASE_SHA
```

Sebelum deploy berikutnya: backup sukses + snapshot bila mengandung migrasi. Untuk pertama kali, build/migrasi saja:

```bash
sudo /usr/local/lib/insafi/deploy.sh "$RELEASE_SHA" --prepare
```

Hasil: rilis root-owned baru dan `/srv/insafi/prepared`; belum mengaktifkan current. `npm ci --ignore-scripts` dijalankan
sebagai insafi, bukan root; library native Linux diperoleh dari paket platform. Bila build gagal karena install hook,
berhenti, review hook paket spesifik, tambahkan persetujuan terbatas setelah diuji; jangan aktifkan semua hook.
Backend, website dan admin dibuild, admin dengan `NEXT_PUBLIC_SITE_ORIGIN=https://insafisports.com`.
Jangan salin node_modules Windows. Sebelum go-live jalankan audit lockfile masing-masing proyek, triase critical/high
yang terjangkau; panduan ini tidak memperbarui dependensi aplikasi.

Migrasi dijalankan **sebelum** symlink berpindah. DDL MariaDB auto-commit: kegagalan bisa setengah diterapkan.
Rollback kode **tidak** mengembalikan skema/data. Periksa log, hentikan tulisan aplikasi, pulihkan snapshot/backup hanya
dengan rencana kehilangan data yang jelas. Jangan menandai migrasi sukses manual tanpa memeriksa skema.

## 5. nginx dan Origin CA

Di Cloudflare: SSL/TLS → Origin Server → Create Certificate, cakupan `insafisports.com` dan `*.insafisports.com`,
15 tahun. Simpan cert dan private key melalui editor di `/etc/insafi/tls/origin.pem` dan `origin.key`.

```bash
sudo install -d -m 0700 /etc/insafi/tls
```

```bash
sudo chmod 0600 /etc/insafi/tls/origin.key
```

```bash
sudo openssl x509 -in /etc/insafi/tls/origin.pem -noout -dates -ext subjectAltName
```

Hasil: SAN mencakup apex dan wildcard; tanggal valid. Cloudflare → SSL/TLS encryption **Full (strict)**. Tanpa certbot.
Origin CA dipercaya Cloudflare, **bukan browser langsung**. Untuk uji origin gunakan curl dengan root Origin CA resmi,
bukan menonaktifkan pemeriksaan TLS. [Panduan Origin CA](https://developers.cloudflare.com/ssl/origin-configuration/origin-ca/).

```bash
sudo install -d -m 0755 /etc/nginx/insafi/snippets
```

```bash
sudo cp /usr/local/lib/insafi/nginx/snippets/*.conf /etc/nginx/insafi/snippets/
```

Bootstrap include IP kosong dahulu. Ini mempercayai **nol** proxy, bukan semua proxy:

```bash
sudo touch /etc/nginx/insafi/cloudflare-ips.conf
```

```bash
sudo install -m 0644 /usr/local/lib/insafi/nginx/insafi.conf /etc/nginx/conf.d/insafi.conf
```

Nonaktifkan hanya symlink default Ubuntu setelah memeriksa target:

```bash
ls -l /etc/nginx/sites-enabled/
```

```bash
sudo unlink /etc/nginx/sites-enabled/default
```

```bash
sudo nginx -t
```

```bash
sudo systemctl reload nginx
```

```bash
sudo /usr/local/lib/insafi/bin/update-cloudflare-ips.sh
```

Hasil: daftar v4/v6 diunduh HTTPS, CIDR/version/count divalidasi, include atomik, `nginx -t`, reload. Bila gagal,
include lama dikembalikan. Tidak ada daftar IP Cloudflare statis di repo.

```bash
sudo install -m 0644 /usr/local/lib/insafi/server/logrotate-insafi /etc/logrotate.d/insafi
```

```bash
sudo logrotate --debug /etc/logrotate.d/insafi
```

Access log sengaja memakai `$uri`, tanpa query string, referer atau request line, agar token `?preview=` tidak tercatat.
Request-bearing error log nginx dinonaktifkan (`error_log /dev/null crit`), sebab error upstream biasa menyertakan
request line lengkap walaupun access log aman. Tradeoff: detail diagnosis upstream nginx hilang; gunakan status dan
waktu access log, `nginx -t` serta journal layanan. Jangan mengaktifkan debug/request-body logs. Backend journal tetap
data terbatas; jangan unggah mentah, audit/redaksi sebelum membagikan.

Publik menutup **seluruh `/api/` dan `/admininsafiid`**; browser kalkulator mengambil `/kalkulator/harga.json` dari website.
Preview website memanggil backend melalui loopback, bukan internet. Root admin diarahkan ke `/admininsafiid/`; export
Next dipetakan dari `admin/out/index.html` dan `admin/out/_next/static/`, bukan subfolder out/admininsafiid.
Setiap location yang menambah header mengulang header keamanan; perilaku inheritance nginx diperhitungkan.

CSP admin enforce membatasi semua sumber ke self; `unsafe-inline` sementara diperlukan hidrasi ekspor Next dan style
inline. Bukan CSP berbasis nonce; ekspor statis tidak mempunyai nonce per respons. Hash skrip perlu regenerasi setiap
build dan belum diterapkan. CSP website mulai **Report-Only**, tanpa endpoint laporan eksternal. Periksa console saat
uji admin penuh; bila fungsi penting terblokir, jangan cutover, perbaiki allowlist yang spesifik. `object-src none`,
`frame-ancestors none` tetap. [Aturan header nginx](https://nginx.org/en/docs/http/ngx_http_headers_module.html).

## 6. systemd: dua layanan Node, admin statis

```bash
sudo cp /usr/local/lib/insafi/systemd/insafi-* /etc/systemd/system/
```

```bash
sudo systemd-analyze verify /etc/systemd/system/insafi-*
```

Hasil: tidak ada kesalahan unit pada Ubuntu target. Missing path sebelum prepare perlu diselesaikan sebelum start.
Backend hanya writable DATA_DIR; website hanya cache `/var/cache/insafi-web` yang bertahan antar rilis.
Keduanya `User=insafi`, tanpa shell login, kode root-owned/read-only, loopback. Tidak ada proses Node untuk admin.
Backup root diperlukan membaca backend.env 0600; updater root diperlukan memasang include nginx dan reload.

```bash
sudo systemctl daemon-reload
```

```bash
sudo systemctl enable insafi-backend insafi-web
```

Jangan start sebelum seed pertama (langkah 7). Setelah layanan aktif:

```bash
sudo systemd-analyze security insafi-backend insafi-web insafi-backup insafi-cloudflare-ips
```

Ini penilaian pengerasan, bukan sertifikat aman. Jangan menambahkan MemoryDenyWriteExecute ke Node tanpa uji JIT.

## 7. Data pertama dan aktivasi

Ambil path rilis yang dipersiapkan:

```bash
PREPARED=$(sudo cat /srv/insafi/prepared)
```

Pemilik mengetik sendiri perintah berikut di terminal privat tanpa perekaman/session sharing. CLI **menghasilkan**
password, TOTP dan recovery codes sekali; tidak ada password dalam argumen/history atau obrolan.

```bash
sudo /usr/local/sbin/insafi-cli --release "$PREPARED" create-super-admin pemilik 'Pemilik Insafi'
```

Segera pasang TOTP ke authenticator dan simpan recovery codes. Jangan jalankan ulang untuk menimpa akun.

```bash
sudo /usr/local/sbin/insafi-cli --release "$PREPARED" seed-content --website-dir "$PREPARED"
```

Hasil: konten terbit dan media tersimpan; seed idempoten. Periksa izin publik tanpa membuka originals/private:

```bash
sudo -u www-data find /var/lib/insafi/data/media/public -type f -readable -print -quit
```

Aktifkan dengan deploy biasa (akan build lagi; prepare sengaja terpisah agar health gate tidak menerima situs kosong):

```bash
sudo /usr/local/lib/insafi/deploy.sh "$RELEASE_SHA"
```

Hasil: current berpindah atomik, dua service restart, health/backend dan beranda 200, nginx -t lalu reload. Kegagalan
setelah switch memulihkan kode sebelumnya; pertama kali tanpa previous menghentikan layanan. Lima rilis terbaru
dipertahankan (current/previous dilindungi bila lebih tua). Deploy, rollback dan backup memakai flock yang sama.

```bash
curl --fail http://127.0.0.1:3200/health
```

```bash
curl --fail --output /dev/null http://127.0.0.1:3000/
```

```bash
sudo ss -tlnp
```

Hasil: Node 3000/3200 dan MariaDB 3306 hanya 127.0.0.1; nginx 80/443; SSH sesuai konfigurasi.

## 8. Uji sebelum DNS berpindah

Unduh root **RSA/ECC yang cocok** dari tautan resmi Origin CA ke PC/mesin uji. Uji curl menggunakan `--cacert`,
contoh mengganti `/path/origin-ca-root.pem` dengan berkas tersebut:

```bash
curl --cacert /path/origin-ca-root.pem --resolve insafisports.com:443:76.13.192.117 -I https://insafisports.com/
```

Hasil: 200, HSTS dan header keamanan. Untuk browser sebelum DNS, hosts file dapat dipakai, tetapi Origin CA tidak
dipercaya browser; gunakan profil uji terpisah dengan CA resmi yang dipercaya sementara, hapus setelahnya. Jangan
menjadikan pengabaian error sertifikat sebagai bukti TLS lulus.

```bash
RESOLVE_IP=76.13.192.117 CURL_CA_BUNDLE=/path/origin-ca-root.pem MEDIA_PATH=/media/REPLACE_HASH/960.webp CHECK_RATE_LIMIT=1 bash /usr/local/lib/insafi/smoke.sh insafisports.com
```

Isi MEDIA_PATH dari konten nyata (hash 16 hex), bukan placeholder. Hasil: semua checks lulus, tidak ada SKIP media/rate.
Script memeriksa redirect, host isolation, noindex, header, admin 401, preview 404, traversal, directory listing, aset
Next dan penolakan Host IP. Pemeriksaan rate kecil memakai username yang tidak ada; tunggu satu menit sebelum login
nyata. Ini **bukan uji beban**. Jangan memakai autocannon pada lingkup ini.

Dari PC luar VPS, uji bahwa port internal tertutup:

```powershell
Test-NetConnection 76.13.192.117 -Port 3200
```

Ulang dengan port 3000 dan 3306: `TcpTestSucceeded: False`. Uji port 443: True. Cloudflare dapat menampilkan port
edge yang berbeda; scan **IP origin**, bukan hanya domain proxied.

Uji browser pemilik pada origin aman: login CS dan super admin + TOTP, pesanan/unggah/PDF, Konten website dan preview,
empat halaman publik termasuk kalkulator. Periksa CSP console, gambar tidak 403, aset Next 200, dan 404 tidak immutable.
Karena bagian I dilewati, masalah live region/label preview/lint lama tetap ada; jangan mengklaim sudah diperbaiki.

Uji pemulihan 503 hanya dalam jendela pemeliharaan **sebelum cutover**: catat path cache dan salin aman, hentikan backend
dan web, pindahkan cache sementara (jangan hapus), jalankan web, pastikan beranda 503/no-store tanpa stack. Mulai backend,
pulihkan cache, restart web dan pastikan 200. Jangan lakukan saat melayani pelanggan. Script smoke tidak membuat outage.

## 9. Backup, rclone dan uji pemulihan

```bash
sudo install -d -o root -g root -m 0700 /var/lib/insafi-backup
```

```bash
sudo install -m 0600 /usr/local/lib/insafi/backup/backup.cnf.example /etc/insafi/backup.cnf
```

```bash
sudo install -m 0600 /usr/local/lib/insafi/backup/backup.env.example /etc/insafi/backup.env
```

Isi password backup di cnf, recipient **publik** di backup.env. Format backup.env hanya KEY=value tanpa quote/ekspansi;
biarkan HEALTHCHECK_URL kosong bila tidak memilih notifikasi. Pilih rclone remote Google Drive dengan scope
**drive.file**, config di `/var/lib/insafi-backup/rclone.conf` root 0600 (direktori writable untuk refresh OAuth atomik).

```bash
sudo rclone --config /var/lib/insafi-backup/rclone.conf config
```

Server headless: pilih tidak untuk auto browser; jalankan perintah authorize yang diminta rclone di PC pemilik:

```powershell
rclone authorize drive
```

Gunakan parameter JSON/client_id yang **persis diminta wizard**, termasuk scope drive.file; jangan menurunkan ke scope
drive penuh demi menghindari masalah. Tempel hasil token langsung ke wizard server, jangan ke obrolan. Periksa scope
di config/wizard tanpa memublikasikan token. Nama remote contoh `insafi-drive` harus cocok dengan backup.env.

```bash
sudo chmod 0600 /var/lib/insafi-backup/rclone.conf
```

```bash
sudo mariadb --defaults-extra-file=/etc/insafi/backup.cnf -e 'SELECT COUNT(*) FROM insafi.users'
```

Hasil: akun backup bisa baca tanpa hak tulis. Uji manual:

```bash
sudo /usr/local/lib/insafi/backup/backup.sh
```

Hasil: admin/API mengalami downtime selama capture konsisten (hitung baris + dump + tar + enkripsi data), lalu backend
menyala sebelum upload. Durasi bertambah bersama ukuran DATA_DIR; ukur saat uji pertama dan pilih jadwal sepi. Data
`database.sql + counts.tsv + media.sha256 + DATA_DIR` dienkripsi ke `insafi-data-*.tar.age`; backend.env dienkripsi
**berkas terpisah** ke `insafi-secrets-*.env.age`, remote folder berbeda. Tidak ada private age key di VPS.
Plaintext sementara root 0700 dihapus oleh trap pada selesai/gagal; SIGKILL/power loss bisa meninggalkan work.*,
periksa dan bersihkan hanya direktori milik backup setelah memastikan tidak ada proses aktif.

```bash
sudo rclone --config /var/lib/insafi-backup/rclone.conf lsf insafi-drive:insafi-backups/data
```

```bash
sudo rclone --config /var/lib/insafi-backup/rclone.conf lsf insafi-drive:insafi-backups/secrets
```

Hasil: pasangan timestamp sama, data bukan plaintext. Retensi 30 hari menggunakan delete terfilter +
`--drive-use-trash`, **tidak purge/empty-trash**. Token OAuth di server tetap dapat menghapus backup miliknya bila
diretas; sampah Drive hanya lapisan pemulihan, bukan immutability. Simpan salinan bulanan manual ke media/provider
lain yang tidak dapat ditulis token VPS. [Scope dan trash rclone](https://rclone.org/drive/).

Di mesin pemulihan Linux terisolasi milik pemilik (bukan VPS), konfigurasi rclone scope drive.file yang sama, unduh
backup data terbaru berdasarkan timestamp terurut. Jangan menganggap mtime cloud adalah urutan pembuatan:

```bash
rclone lsf insafi-drive:insafi-backups/data --files-only --include 'insafi-data-*.tar.age' | sort | tail -1
```

```bash
rclone copy insafi-drive:insafi-backups/data/REPLACE_LATEST_FILE.tar.age ./restore-input
```

Siapkan MariaDB kosong pada mesin itu dan cnf admin **lokal saja**; hak CREATE/DROP hanya untuk uji ini. Gunakan
age private identity dari penyimpanan pemilik, tidak perlu mengirimnya ke VPS:

```bash
bash deploy/backup/restore-test.sh ./restore-input/REPLACE_LATEST_FILE.tar.age /path/insafi-recovery.agekey /path/restore-admin.cnf
```

Hasil: database `insafi_restore_test_*` dibuat sementara, jumlah baris lima tabel cocok dengan manifest, satu hash media
cocok, database/folder sementara dibersihkan. Backup tanpa media gagal hash gate: ulangi dengan satu media sebelum
go-live. **Wajib sebelum go-live dan tiap bulan**, catat tanggal/hasil. Skrip menolak path traversal/link saat ekstraksi.

Pemulihan nyata bukan restore-test: hentikan tulisan, pilih backup dan snapshot yang kompatibel rilisnya, pulihkan data
dan dump lewat migrator pada server pemulihan, dekripsi env **terpisah**, periksa TOTP dengan key lama, baru pindah trafik.
Jangan memakai backup DB lama ke origin aktif tanpa keputusan kehilangan pesanan sejak timestamp backup.

```bash
sudo systemctl enable --now insafi-backup.timer insafi-cloudflare-ips.timer
```

```bash
sudo systemctl list-timers 'insafi-*'
```

```bash
sudo journalctl -u insafi-backup.service -n 50 --no-pager
```

Notifikasi Healthchecks.io opsional: isi URL ping privat bila dipilih, script mengirim start/success/fail tanpa data.
Tanpa monitor eksternal, backup bisa gagal tanpa diketahui; **pemilik harus memutuskan** notifikasi atau memeriksa
timer, journal dan kedatangan berkas Drive setiap hari. Tes alert dengan kegagalan terkontrol sebelum tayang.

## 10. Cloudflare, cutover DNS dan rollback

Sebelum cutover turunkan TTL record yang masih bisa diatur (record proxied mengikuti TTL otomatis Cloudflare).
Simpan ekspor DNS/target Vercel lama. Checklist UI pemilik:

- A apex `insafisports.com` dan A `admin` → `76.13.192.117`, proxied.
- `www` CNAME ke apex, proxied. Hapus AAAA bila IPv6 origin belum dikonfigurasi.
- Full (strict), Origin CA terpasang, Always Use HTTPS, TLS minimum 1.2.
- **Tidak Cache Everything**. Buat aturan bypass cache HTML, `/api/*`, admin dan preview; media boleh cache sesuai
  origin. Jangan override no-store preview/kalkulator harga; query preview tidak boleh masuk custom analytics/log.
- Bot Fight Mode dan rate rules bila tersedia pada paket; backend/nginx tetap penjaga utama.
- Origin Pulls terautentikasi opsional dan belum diterapkan, jangan tandai aktif tanpa pemasangan cert klien.

Setelah DNS berubah, jalankan smoke tanpa RESOLVE_IP/CURL_CA_BUNDLE (memakai sertifikat edge publik):

```bash
MEDIA_PATH=/media/REPLACE_HASH/960.webp CHECK_RATE_LIMIT=1 bash deploy/smoke.sh insafisports.com
```

Verifikasi IP asli: minta halaman melalui Cloudflare dari PC dengan IP publik yang diketahui, lihat baris access log
`$remote_addr` cocok dengan IP pengunjung; dari akses langsung origin dengan header CF palsu, IP tidak boleh berubah
karena hanya rentang Cloudflare yang dipercaya. nginx menimpa X-Forwarded-For/X-Real-IP ke Node, tidak menambahkan
chain dari klien. [Model proxy Cloudflare](https://developers.cloudflare.com/fundamentals/concepts/cloudflare-ip-addresses/).

Pantau 24 jam: error 5xx, waktu respons, RAM/disk, login, preview, unggah dan backup Drive. Jangan lanjut bila data
tidak konsisten atau 5xx naik; rollback kode memakai:

```bash
sudo /usr/local/lib/insafi/rollback.sh
```

Rollback skrip hanya kode/static export, bukan migrasi atau data. Jika DB inkompatibel, pemulihan snapshot/backup adalah
tindakan manual dengan penghentian tulisan. Verifikasi /health dan beranda setelah rollback.

Rollback DNS: arahkan record publik kembali ke target Vercel lama yang dicatat; **aktifkan kembali/resume proyek Vercel**
lebih dahulu bila dijeda. Biarkan proyek Vercel **dijeda, bukan dihapus**, minimal 7 hari sesudah cutover. Bila pause
melepas domain pada akun/fitur Anda, verifikasi mekanisme resume sebelum menjadikannya rencana rollback.
UI admin/data transaksi di VPS jangan dialihkan ke Vercel: situs lama hanya fallback publik. Hindari dua writer database.

**Keputusan pemilik**: kapan DNS berpindah, kapan pause/resume Vercel, kapan merge ke main. Jangan merge
`tahap-6-website-api` ke `main` sebelum VPS stabil dan jendela rollback Vercel selesai; target Node bisa merusak deploy
Vercel. Lovable dapat menyinkronkan branch yang terhubung; periksa koneksi/integrasi dahulu. Agen tidak melakukan
commit, push, merge, penggantian cabang, ataupun cutover.

## 11. Tujuh hari pertama dan bila gagal

Setiap hari: cek `/health` lokal, smoke publik, journal dua Node, disk (`df -h`), memori (`free -h`), timer sukses,
pasangan backup sampai di Drive, login CS/TOTP, preview draf dan satu alur pesanan. Ulang restore sebelum go-live
dan tiap bulan; ambil salinan bulanan ke penyimpanan lain. Setelah tujuh hari stabil, pemilik memutuskan masa retensi
Vercel dan urutan merge; tidak otomatis dijalankan.

| Gejala | Pemeriksaan dan pemulihan |
| --- | --- |
| Backend tidak naik | `sudo journalctl -u insafi-backend -n 80 --no-pager`; periksa izin/env dengan stat, grants DB, migrasi, Node; jangan mencetak env |
| 502 | `sudo systemctl status insafi-backend insafi-web`; `sudo ss -tlnp`; periksa port loopback dan current |
| 503 website pertama | Seed belum terbit/cache belum ada; seed pada rilis prepare, start backend lalu web; jangan bypass health gate |
| 526/sertifikat | Periksa SAN/tanggal Origin CA, Full (strict), path key/cert dan nginx -t; jangan turun ke Flexible |
| Terkunci SSH | Pertahankan sesi lama; gunakan terminal web hPanel, periksa sshd -t/ufw dan key operator |
| TOTP hilang | Pemilik di terminal privat: `sudo /usr/local/sbin/insafi-cli reset-super-admin-2fa pemilik`; simpan secret/kode baru, jangan ke chat |
| Akun terkunci | `sudo /usr/local/sbin/insafi-cli unlock-user namaakun` lalu uji login |
| Backup gagal | Lihat journal service, status backend, ruang disk, OAuth dan Drive; file work.* mungkin tersisa setelah SIGKILL; jangan nyalakan timer tanpa uji manual |
| Rilis gagal | `sudo /usr/local/lib/insafi/rollback.sh`; periksa kompatibilitas skema; current/previous adalah rilis root-owned |

## Status validasi paket ini

Hasil lokal dan keterbatasan dicatat di `docs/tahap-7-report.md` setelah pemeriksaan selesai. Panduan yang tersedia
tidak berarti VPS, DNS, sertifikat, firewall, backup Drive atau restore produksi sudah diuji. Go-live tetap menunggu
pemilik menyelesaikan seluruh gate di atas.
