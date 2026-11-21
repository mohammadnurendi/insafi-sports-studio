# Review foto produk dan alignment

21 November 2026, branch `fix/product-gallery-polish`.

User menyukai layout dan meminta seluruh halaman diperiksa kembali, foto orang dibatasi ke hero, galeri difokuskan pada detail jersey, serta label putih di pojok foto dihapus. Perubahan ini mempertahankan struktur halaman, palet, font, dan model navy asli.

| Halaman      | Perubahan dan hasil review                                                                                   | Desktop                                       | HP                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------ | --------------------------------------------- | ----------------------------------------------------------- |
| Home         | Foto kategori Sport, Apparel, Daily serta banner bawah memakai produk tanpa orang. Baris kategori dirapikan. | [01.webp](screenshots/product-review/01.webp) | [mobile-01.webp](screenshots/product-review/mobile-01.webp) |
| Katalog      | Foto orang hanya pada hero. Desain, motif, set jersey, favorit, detail, dan deep link tetap berfungsi.       | [02.webp](screenshots/product-review/02.webp) | [mobile-02.webp](screenshots/product-review/mobile-02.webp) |
| Material     | Baris nama bahan tidak terpotong pada layar kecil. Selector, foto kain individual dan zoom diperiksa.        | [03.webp](screenshots/product-review/03.webp) | [mobile-03.webp](screenshots/product-review/mobile-03.webp) |
| Size Chart   | Tabel, input ukuran, diagram dan pilihan kerah diperiksa. Foto produk tidak berisi orang.                    | [04.webp](screenshots/product-review/04.webp) | [mobile-04.webp](screenshots/product-review/mobile-04.webp) |
| How to Order | Foto orang hanya pada hero. Baris tahapan, timeline dan FAQ diperiksa.                                       | [05.webp](screenshots/product-review/05.webp) | [mobile-05.webp](screenshots/product-review/mobile-05.webp) |
| Portofolio   | 13 foto detail dan lima foto jersey, tanpa orang maupun badge di atas foto. Filter dan lightbox diuji.       | [06.webp](screenshots/product-review/06.webp) | [mobile-06.webp](screenshots/product-review/mobile-06.webp) |
| About Us     | Foto visi diganti dengan set jersey lipat. Foto orang hanya pada hero.                                       | [07.webp](screenshots/product-review/07.webp) | [mobile-07.webp](screenshots/product-review/mobile-07.webp) |
| Contact      | Form, preview pesan, tautan kontak dan layout diperiksa.                                                     | [08.webp](screenshots/product-review/08.webp) | [mobile-08.webp](screenshots/product-review/mobile-08.webp) |

Sepuluh WebP tambahan tersedia pada `public/media/remake/details/`. Dua foto detail existing yang dipakai ulang adalah `src/assets/instagram/basket-vintage-cream-2.jpg` dan `src/assets/instagram/football-instagram-slide-1.jpg`. Foto konsep baru memakai pencahayaan lembut dan tekstur natural. Gambar tersebut tidak diklaim sebagai dokumentasi pesanan asli.

Filter Terbaru memakai tanggal masuk ke galeri, bukan tanggal pengambilan foto atau tanggal pesanan pelanggan. Semua nama/filter menjadi elemen web; tidak ada label judul yang ditempelkan di atas foto galeri.

Validasi mencakup build produksi, TypeScript, lint, delapan route, 40 kombinasi viewport, 10 kelompok interaksi, audit foto di luar hero, serta pengukuran posisi tengah dan clipping pada empat baris kategori di lima lebar layar. Ringkasan tersimpan di `PRODUCT-PHOTO-RESULTS.json` dan `BROWSER-RESULTS.json`. Model navy dan delapan PNG acuan tetap utuh.
