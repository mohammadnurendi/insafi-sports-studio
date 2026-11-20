# Insafi Sports — Codex Implementation Kit

## UPDATE TERBARU — model hero Home dari user

Gunakan `assets/hero/insafi-hero-model.png` sebagai model utama hero Home. File PNG transparan berukuran 1024 × 1536 disertakan utuh, tanpa edit atau kompresi ulang.
Keputusan ini MENGGANTIKAN foto/model jersey cokelat pada `references/final/01-home.png`, hanya untuk model hero. Layout, headline, CTA, background gelap dan seluruh section lain tetap mengikuti PNG final. Jangan generate ulang wajah, pose, logo atau desain jersey.
Baca `docs/07-HERO-MODEL-UPDATE.md`. Semua instruksi lama soal model cokelat sudah diganti; delapan PNG referensi dipertahankan sebagai catatan desain.

Paket handoff implementasi website, mengikuti delapan PNG FINAL yang disetujui pada 20 November 2026. Bukan website yang sudah diimplementasikan atau sudah tayang.

## Cara memakai di Codex lokal
1. Ekstrak ZIP. Jika sudah punya repository Insafi, letakkan folder paket sebagai `design-handoff/` di repository tersebut. Jangan menimpa source lama hanya dengan menyalin paket.
2. Buka repository itu di VS Code/Codex. Jika mulai baru, buka folder kerja kosong dan letakkan paket di dalamnya.
3. Salin seluruh isi `prompts/00-MASTER-PROMPT.txt` ke Codex. Ganti `<HANDOFF_DIR>` dengan lokasi folder hasil ekstrak, misalnya `design-handoff`.
4. Codex mengaudit source, membuka semua PNG, menyusun peta section, lalu merombak website sesuai referensi. Tidak perlu meminta desain ulang.
5. Gunakan prompt fase berikutnya jika sesi terputus. Kemajuan dicatat di `qa/PROGRESS.md`, bukan hanya di percakapan.
6. Sebelum menayangkan, cek data usaha di `docs/04-DATA-DAN-KONTEN.md`.

## Isi utama
- `references/final/`: DELAPAN desain FINAL asli, tanpa kompresi ulang.
- `references/MANIFEST.json`: pemetaan file, ukuran, hash SHA-256, route.
- `review.html`: pembaca referensi offline dan overlay dengan screenshot implementasi yang kamu pilih sendiri.
- `AGENTS.md`: aturan tetap untuk Codex. Di repository existing, aturan root repository tetap dibaca; isi paket ini berlaku untuk task rebranding.
- `docs/`: workflow, design contract, fungsi, data, aset, deployment, spesifikasi setiap halaman.
- `prompts/`: master prompt serta prompt implementasi per fase.
- `implementation-kit/`: token CSS, modul WhatsApp, favorit katalog, rekomendasi ukuran berbasis rentang, dan filter.
- `data/`: konfigurasi draft, status data bisnis, struktur katalog/material/size chart, inventaris aset.
- `scripts/`: verifikasi paket dan pengujian modul.
- `qa/`: matriks penerimaan, log progress, isu terbuka, checklist review visual.

## Delapan halaman
| Route target | PNG final |
| --- | --- |
| / | 01-home.png |
| /katalog | 02-katalog.png |
| /material | 03-material.png |
| /size-chart | 04-size-chart.png |
| /how-to-order | 05-how-to-order.png |
| /portofolio | 06-portofolio.png |
| /about-us | 07-about-us.png |
| /contact | 08-contact.png |

URL lama yang sudah dipakai bisa dipertahankan dengan alias/redirect; jangan mematahkan tautan lama.

## Yang sudah siap dan yang belum
Siap: model hero navy transparan, semua desain final PNG, copy dasar, struktur section, aturan koreksi, modul fungsi dasar beserta pengujiannya.
Belum merupakan bagian paket: source website lama, foto standalone lain selain model hero navy, font berlisensi, logo vektor resmi, dan pengesahan ukuran/kerah/ketentuan bisnis.
PNG adalah acuan visual, bukan bukti bahwa seluruh foto portofolio dan spesifikasi produk sudah merupakan data produksi asli. Jangan mengubah foto mockup menjadi klaim pelanggan asli.

## Pemeriksaan mandiri
Dari terminal pada folder paket:
```
python scripts/verify_package.py
node --test scripts/core.test.mjs
```
Python hanya standard library. Node memakai modul bawaan, tanpa npm install.
Buka `review.html` langsung untuk melihat semua acuan; tidak perlu upload ke layanan lain.

## Target akhir yang harus dihasilkan Codex
Website nyata dengan delapan route, konten DOM yang dapat dipilih, layout responsif, katalog/favorit/material/ukuran/form WhatsApp berfungsi; source bisa dibangun, dan screenshot review disediakan.
Menempelkan PNG satu halaman sebagai website bukan implementasi yang diterima.

