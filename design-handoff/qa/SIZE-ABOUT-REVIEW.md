# Review Size Chart dan About Us

Catatan ini merekam pengujian PR18 sebelum ZIP kerah diterima. Status kerah yang dahulu terblokir sudah diselesaikan; lihat `ORIGINAL-COLLAR-REVIEW.md` untuk 25 gambar asli dan pengujian terbaru.

- Build produksi, TypeScript, dan lint lulus. Lint: nol error dan enam peringatan Fast Refresh existing.
- Empat kelompok interaksi lulus: angka ukuran dewasa/anak; foto pengukuran dengan overlay L/P; input desimal/invalid, kelompok kerah, harga dan pesan admin; About Us dengan hero yang dipertahankan, tautan, accordion, dan gambar yang berhasil dimuat.
- Dua belas audit route/viewport lulus: Size Chart dan About Us pada 320/360/390/768/1024/1440 px. Tidak ada overflow horizontal halaman.
- Uji awal menemukan kata heading About Us terlalu lebar pada 320 px. Ukuran heading dan minimum track grid diperbaiki; seluruh audit diperiksa ulang dan lulus.
- Screenshot desktop/mobile diperiksa: foto jersey pengukuran utuh, panah L/P kontras, tabel terbaca; About Us memakai ringkasan singkat, cerita, foto terarah, tautan detail, alur pemesanan, dan accordion.
- Tabel ukuran, toleransi, hero yang disetujui, koleksi, dan data bisnis existing dipertahankan.
- Harga kerah ditranskripsikan dari gambar user: Normal/Reguler Gratis, Classic +Rp10.000, Kancing +Rp2.000. Ilustrasi generik 14 tipe lama dihapus.
- **Belum selesai:** 25 potongan gambar kerah asli belum dibuat karena pratinjau inline tidak tersedia sebagai file gambar di workspace. Model pengganti tidak dipakai; UI memberikan pilihan kelompok/harga dan konsultasi foto. Komponen thumbnail lingkaran dan dialog siap menerima crop asli setelah sumber diberikan. Jangan menganggap pengujian ini memverifikasi 25 thumbnail.
- Hasil browser: `SIZE-ABOUT-BROWSER-RESULTS.json`; screenshot: `screenshots/size-about-refresh/`. Nol error JavaScript browser.
