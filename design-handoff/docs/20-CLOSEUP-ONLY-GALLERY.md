# Galeri khusus detail jersey

22 November 2026. Revisi user sebelum pembaruan produksi: Detail Jersey hanya berisi foto jarak dekat, tanpa foto produk jadi/baju utuh, tanpa nama atau badge pada tile.

Tujuh konsep foto baru menampilkan patch kotak Insafi Sports dekat hem, label woven di dalam leher, jahitan obras bagian dalam, sambungan panel bahu, rib lengan, ujung kerah, dan penguat jahitan belahan samping. Masing-masing dibuat sebagai gambar tersendiri, bukan crop screenshot atau poster. Sumber generatif dan hash ekspor tercatat di `data/MACRO-DETAIL-ASSETS.json`. Ini referensi konsep finishing, bukan dokumentasi barang pelanggan atau spesifikasi produksi yang dijanjikan.

Galeri sekarang berisi 24 foto close-up: tujuh baru, sepuluh konsep macro sebelumnya, dan tujuh foto hero tekstur/detail. Sepuluh foto produk existing dan hero set terlipat dikeluarkan dari data galeri; file aslinya tetap tersedia untuk Katalog dan halaman lain. Hero yang sudah disetujui tidak diubah.

Layout masonry, pagination, preview besar, navigasi foto, Escape, dan tautan langsung tetap berfungsi. Filter menjadi Semua/Terbaru; kategori Jersey dihapus karena tidak ada baju utuh. Tile tidak menampilkan judul atau badge. Alt text tetap deskriptif; judul modal memakai teks umum Detail Jersey. Tautan detail lama yang masih relevan diarahkan ke macro terkait.

Preview kerah pada bagian detail Home memakai gambar close-up baru dan tautan yang sesuai. Foto About Us tetap, tautannya menuju galeri umum. Katalog, ukuran produksi, harga, serta semua 25 gambar kerah asli tetap utuh.

Validasi: build, TypeScript, lint (nol error; enam peringatan existing), diff; empat kelompok interaksi browser, 24 pasang gambar preview/full, tujuh preview baru, lima lebar layar 320/390/768/1024/1440, tautan setelah pagination dan alias lama. Tidak ada error JavaScript. Bukti di `qa/MACRO-GALLERY-RESULTS.json` dan `qa/screenshots/macro-gallery/`.
