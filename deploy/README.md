# Berkas Tahap 7

Mulai dari [panduan pemilik](../docs/deploy-runbook.md). Berkas ini **tidak memasang apa pun secara otomatis**.

| Lokasi | Fungsi |
| --- | --- |
| `nginx/` | Dua origin, TLS Origin CA, real IP Cloudflare, media, header dan rate limit |
| `systemd/` | Dua layanan Node, backup harian, pembaruan IP mingguan |
| `deploy.sh`, `rollback.sh`, `bin/common.sh` | Rilis commit tertentu, health gate, rollback kode dan retensi |
| `bin/insafi-cli` | CLI produksi dengan env root-only, lalu menurunkan UID/GID |
| `bin/update-cloudflare-ips.sh` | Mengambil dan memvalidasi rentang IP, nginx -t, reload, pemulihan saat gagal |
| `server/` | Contoh env, SQL akun DB, SSH, MariaDB, fail2ban, journald, logrotate |
| `backup/` | Backup data dan rahasia terpisah, age + rclone, restore test terisolasi |
| `smoke.sh` | Uji HTTP/TLS, header dan pemisahan rute; bukan uji beban |

Semua berkas LF. Contoh hanya berisi placeholder, rahasia diisi pemilik di server. Tidak ada IP Cloudflare statis.
Bagian I prompt sengaja tidak dikerjakan; lihat daftar “dikerjakan setelah tayang” dalam rencana arsitektur.
