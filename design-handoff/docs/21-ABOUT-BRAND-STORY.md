# About Us: cerita dan identitas Insafi

22 November 2026 — `feat/about-brand-story`. User meminta About Us dibuat lebih menarik dalam tema desain yang sama.

Susunan lama diganti tiga bagian editorial:

1. Pembuka “Satu tim. Satu identitas.” dengan tipografi Syne solid/outline, cerita singkat Insafi dari Bandung, empat fakta terkonfirmasi, serta kolase tiga foto: jersey hijau, macro bordir, dan label leher.
2. Bagian gelap “Dari ide. Sampai detail.” memiliki tiga pilihan interaktif: desain, bahan, finishing. Foto, penjelasan, dan tautan tujuan mengikuti pilihan. Kontrol mendukung klik, Tab, tombol panah, Home/End, pressed state, serta pengumuman pembaruan untuk pembaca layar. Animasi foto singkat mengikuti reduced motion, tanpa pergantian otomatis.
3. Bagian “Cerita kalian. Titik mulainya.” berisi ajakan konsultasi, tiga poin persiapan, empat FAQ native, tautan katalog/set/ukuran/harga, dan signature tipografi Insafi.

Hero About Us yang disetujui, font, palette, header/footer, seluruh halaman lain, 25 gambar kerah asli, dan galeri close-up dipertahankan. Semua gambar memakai aset existing; tidak ada foto orang baru, sejarah perusahaan, angka pelanggan, testimoni, atau klaim pabrik yang dikarang. Foto desain dan macro tetap berstatus referensi konsep sesuai manifest asal.

Build produksi, TypeScript, lint (nol error, enam peringatan Fast Refresh existing), Prettier, diff, dan verifikasi paket lulus. Empat kelompok pemeriksaan interaksi dan tujuh viewport/landscape lulus: 320/360/390/768/1024/1440 serta 844×390. Semua gambar termuat, FAQ dan pilihan interaktif berfungsi, target kontrol minimal 44px, reduced motion bekerja, dan nol error JavaScript. Overflow signature pada uji awal 320px diperbaiki dengan susunan vertikal; heading mobile disesuaikan agar memiliki jarak aman dari tepi.

Hasil terstruktur: `qa/ABOUT-BRAND-RESULTS.json`. Capture review desktop/mobile tersedia pada workspace `/workspace/work/insafi-about-brand/` dan preview user pada `/workspace/outputs/`. Siapkan branch/PR untuk review; pembaruan produksi mengikuti persetujuan user atas revisi ini.
