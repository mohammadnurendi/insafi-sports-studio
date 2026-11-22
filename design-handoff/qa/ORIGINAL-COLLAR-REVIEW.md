# Review 25 gambar kerah asli

22 November 2026.

- Semua 25 PNG dari ZIP user tersedia, 16 Normal dan 9 Classic. Dimensi setiap PNG 1500 × 1500. Hash sumber/preview identik; 25 hash PNG dan 25 hash thumbnail lewat HTTP sesuai manifest.
- Urutan numerik Normal 1–16 dan Classic 1–9 lulus. Seluruh 25 tombol membuka PNG, nama, biaya, dan pesan admin yang sesuai. Tidak ada bentuk remake atau panel tanpa gambar.
- Escape/tombol tutup bekerja, pilihan ditandai, dan fokus kembali ke model. Pergantian kelompok membersihkan model dari kelompok sebelumnya. Pesan admin mengikuti ukuran anak/dewasa, input 51,5 → 51.5 cm, model dan harga.
- Harga terkonfirmasi tetap: Normal/Reguler Gratis; Classic +Rp10.000; kancing +Rp2.000. Harga bukan harga seluruh jersey.
- Dua belas kombinasi kelompok/viewport (320, 360, 390, 768, 1024, 1440 px × Normal/Classic) lulus: tanpa overflow halaman, target sentuh minimal 44 px, gambar dimuat, dan dialog berada di dalam viewport. Grid tiga kolom dipakai sampai 480 px.
- Seluruh garis kerah berada di dalam batas thumbnail lingkaran. Pemeriksaan radius piksel tergelap memiliki rasio maksimum 0,766 terhadap radius lingkaran; gambar tidak terpotong.
- Tabel dewasa/anak, ukuran 2XL anak 47 × 64 cm, dan hero Size Chart yang disetujui tetap utuh. Tidak ada error JavaScript pada browser.
- `npm run build`, `npx tsc --noEmit`, `npm run lint`, pemeriksaan Prettier untuk tiga file implementasi, dan `git diff --check` lulus. Lint memiliki enam peringatan Fast Refresh existing, nol error.

Hasil terstruktur: `ORIGINAL-COLLAR-BROWSER-RESULTS.json`. Screenshot desktop dan preview mobile: `screenshots/original-collars/`. Provenance: `data/ORIGINAL-COLLAR-ASSETS.json`. Pemeriksaan ini menyelesaikan kendala file yang dicatat pada PR18.
