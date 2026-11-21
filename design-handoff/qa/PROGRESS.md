# Progress implementasi

## Review foto produk dan alignment

21 November 2026 — branch `fix/product-gallery-polish`, mengikuti koreksi terbaru user setelah PR #3.

- Orang hanya tampil pada hero. Foto kategori Home, banner bawah, visi About Us, dan galeri diganti dengan jersey dan detail produk.
- Galeri mempertahankan masonry dan memuat 18 foto unik: 13 detail jersey dan lima foto pakaian jadi. Dua foto detail existing dari repository dipakai kembali tanpa mengubah file aslinya.
- Sepuluh aset standalone tambahan memakai tekstur kain, pencahayaan natural, bordir kecil, kerah, jahitan, dan baju jadi. Asal generatif tetap dicatat pada manifest.
- Label putih di pojok foto dihapus. Nama gambar tetap tersedia untuk pembaca layar dan lightbox. Filter menjadi Semua, Terbaru, Jersey, dan Detail Jersey.
- Baris kategori pada Home, Material, How to Order, dan Portofolio memakai satu komponen, posisi tengah, jarak slash seimbang, serta font tegak. Penyesuaian khusus layar kecil menjaga kata tetap terlihat.
- Hasil pemeriksaan dan screenshot terbaru ada di [PRODUCT-PHOTO-REVIEW.md](PRODUCT-PHOTO-REVIEW.md).

## Remake awal

21 November 2026 — remake pada branch `feat/sharp-assets-remake`.

- [x] Delapan halaman direkonstruksi mengikuti komposisi, urutan section, palet, dan proporsi PNG final.
- [x] 54 aset standalone baru dibuat melalui ImageGen dan diekspor ke WebP. Semua 49 crop PNG implementasi lama dihapus dari `public/media/`.
- [x] Logo resmi user digunakan pada navigasi, footer, diagram, serta aset jersey. Warna logo mengikuti izin user.
- [x] Hero navy asli tetap byte-for-byte. Delapan PNG final juga tetap utuh.
- [x] Anton untuk hero Home dan Syne ExtraBold untuk judul, mengikuti persetujuan user memakai font yang paling mirip. Font dan lisensi tersedia lokal.
- [x] Home memiliki enam panel kategori, carousel produk, dan stack kartu interaktif.
- [x] Katalog memiliki 16 desain, enam motif, set lengkap, favorit persisten, penghapusan per item, modal detail, dan tautan desain langsung.
- [x] Material memakai enam foto tekstur berbeda, selector kelas/kain yang konsisten, zoom, dan WhatsApp kontekstual.
- [x] Size Chart memiliki tabel native yang melindungi angka belum disahkan, input tervalidasi, diagram ukur SVG, dan 14 ilustrasi kerah.
- [x] How to Order, masonry Portofolio, About Us, dan pembuat pesan Contact selesai.
- [x] Akses keyboard navigasi mobile, carousel, stack, modal, Escape, dan pengembalian fokus diperiksa.
- [x] Delapan route HTTP 200, 40 pemeriksaan viewport, 10 kelompok interaksi, serta 24 screenshot review selesai.
- [x] Build produksi, TypeScript, lint, dan 10 pengujian modul handoff lulus.

Data existing yang relevan dipertahankan, termasuk foto produk asli, identitas produk tersimpan, WhatsApp, Instagram, dan konfigurasi hosting. Framework tetap memakai versi aman yang telah diperbaiki pada main. Tidak ada perubahan database atau transaksi pelanggan.

User telah memberikan izin eksplisit untuk menggabungkan ke main dan memperbarui produksi dalam percakapan. Hasil deployment dicatat di pull request dan status Vercel. Data bisnis yang masih perlu konfirmasi ada di `OPEN-ITEMS.md`.
