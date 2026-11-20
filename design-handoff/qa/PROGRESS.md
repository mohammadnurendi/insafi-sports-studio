# Progress implementasi

20 November 2026 — branch `feat/design-handoff-site` pada repository existing.

- [x] Audit TanStack Start, source, route, data, logo, media, aturan Lovable, dan status Git.
- [x] Buka delapan PNG final, baca seluruh spesifikasi halaman, dan inventaris data/aset.
- [x] Shared header, footer, navigasi mobile, CTA, marquee, dialog, palet, serta font lokal.
- [x] Home desktop/mobile dengan model navy PNG asli dan enam panel kategori.
- [x] Katalog dengan filter, favorit persisten, pilihan multi-item, detail, dan WhatsApp.
- [x] Material dengan selector kelas/kain, foto, zoom, dan pesan kontekstual.
- [x] Size Chart dengan validasi ukuran, konsep kerah, dan konsultasi admin.
- [x] How to Order dengan delapan langkah dan FAQ.
- [x] Portofolio masonry, filter berbasis tag konsep, dan lightbox.
- [x] About Us dan Contact dengan pembuat pesan WhatsApp.
- [x] Browser smoke untuk delapan route pada 1440 dan 390 piksel, tanpa overflow horizontal.
- [x] Screenshot review desktop dan HP disimpan di `qa/screenshots/`.
- [x] Build, TypeScript, lint, package verification, dan interaction checks dijalankan.

Semua route memakai source TanStack Start existing. Media fotografis yang hanya ada dalam PNG dipotong menjadi aset gambar terpisah. Crop hanya dipakai sebagai gambar, sementara teks, navigasi, tombol, dan state tetap elemen HTML. Model navy disalin byte-for-byte ke `public/assets/heroes/insafi-hero-model.png`.

Data yang belum disahkan ditangani dengan konsultasi admin. Tabel ukuran produksi, klasifikasi kerah, tanggal portofolio, dan kategori motif terpisah belum tersedia. Rinciannya di `qa/OPEN-ITEMS.md`.
