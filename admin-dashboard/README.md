# Insafi Sports — Order Dashboard (self-hosted)

Dashboard order jersey: pesanan, produksi, pembayaran, pelanggan, invoice PDF. Login password saja.
Berjalan di **Node.js 22.13+** dengan **SQLite** (`node:sqlite`, bawaan Node) dan file upload di folder disk.
Dilayani di path **`/admininsafiid`** dan **tidak boleh terindeks** mesin pencari
(header `X-Robots-Tag`, `<meta robots>`, dan `robots.txt` di nginx). Catatan: ini mencegah pengindeksan,
bukan autentikasi. Yang melindungi data adalah login password.

Situs publik (Vercel) tidak berubah dan tidak menautkan dashboard ini.

## Pasang di VPS Ubuntu

```bash
# 1. Node 22+ (contoh via NodeSource), nginx, sqlite3 untuk backup
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs nginx sqlite3 certbot python3-certbot-nginx

# 2. Kode + user khusus (tanpa shell)
sudo useradd --system --home /opt/insafi-dashboard --shell /usr/sbin/nologin insafi
sudo mkdir -p /opt/insafi-dashboard /var/lib/insafi-dashboard
# salin isi folder admin-dashboard/ ke /opt/insafi-dashboard (scp/rsync/git)
cd /opt/insafi-dashboard && sudo npm ci && sudo npm run build
sudo chown -R insafi:insafi /opt/insafi-dashboard /var/lib/insafi-dashboard

# 3. Password awal: cetak hash, simpan password di password manager
node scripts/create-password.mjs
sudo tee /etc/insafi-dashboard.env >/dev/null <<ENV
INITIAL_PASSWORD_HASH=<tempel hash dari langkah di atas>
DATA_DIR=/var/lib/insafi-dashboard
PORT=3100
ENV
sudo chmod 600 /etc/insafi-dashboard.env

# 4. Service + nginx + HTTPS
sudo cp deploy/insafi-dashboard.service /etc/systemd/system/
sudo systemctl daemon-reload && sudo systemctl enable --now insafi-dashboard
sudo cp deploy/nginx.conf /etc/nginx/sites-available/insafi-admin   # edit server_name
sudo ln -s /etc/nginx/sites-available/insafi-admin /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d admin.contoh.id
```

Buka `https://admin.contoh.id/admininsafiid`. Hash awal hanya dipakai saat login pertama;
setelah itu password aktif tersimpan di database dan diganti dari **Pengaturan > Keamanan**.
Aplikasi hanya mendengarkan `127.0.0.1`, jadi satu-satunya pintu masuk adalah nginx (HTTPS).
Jangan membuka port 3100 di firewall (`ufw allow 'Nginx Full'` dan `OpenSSH` saja).

## Data dan backup

Semua data ada di `DATA_DIR`: `insafi.sqlite` (+ file WAL) dan folder `files/` (desain, bukti bayar).
Ekspor CSV/JSON di aplikasi **bukan** backup lengkap. Backup harian (cron root):

```bash
0 2 * * * sqlite3 /var/lib/insafi-dashboard/insafi.sqlite ".backup '/var/backups/insafi-$(date +\%F).sqlite'" && tar czf /var/backups/insafi-files-$(date +\%F).tgz -C /var/lib/insafi-dashboard files && find /var/backups -name 'insafi-*' -mtime +30 -delete
```

Salin folder `/var/backups` ke tempat lain secara berkala (rsync/rclone). Backup di server yang sama tidak
melindungi dari kerusakan server.

## Update versi

```bash
cd /opt/insafi-dashboard && sudo -u insafi git pull   # atau salin file baru
sudo npm ci && sudo npm run build && sudo systemctl restart insafi-dashboard
```

Migrasi skema: letakkan file `drizzle/000N_nama.sql` baru; dijalankan otomatis sekali saat start.

## Pengembangan lokal

`npm install`, lalu `npm run password` untuk hash, `INITIAL_PASSWORD_HASH=<hash> npm run dev`
(port 3100, data di `./data`). Tes: `npm test` (SQLite in-memory; tanpa server).
`npm start` memakai sintaks shell Linux; di Windows gunakan `npx next start -H 127.0.0.1 -p 3100`.

## Fitur dan aturan operasional

Aturan bisnis (DP minimal 50% sebelum produksi, pelunasan sebelum pengiriman, nomor invoice terkunci,
snapshot harga per order, penjagaan koreksi pembayaran) dijaga di server dan diuji di `tests/`.
Batas: 25 varian/order, 5.000 pemain/varian, 30 desain/order, file 8 MB, logo 2 MB.
