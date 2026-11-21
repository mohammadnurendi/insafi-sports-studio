# Review Home terstruktur

21 November 2026, branch `feat/home-guided-overview`.

Home sekarang memberi gambaran singkat sebelum pengunjung membuka halaman lengkap. Empat tautan cepat, preview koleksi dan detail, panduan bahan/ukuran, harga mulai, dan cara pesan terhubung melalui CTA yang jelas. Hero navy tetap menggunakan file asli.

| Halaman       | Desktop                                      | HP                                                         | Review                                                                                                                                  |
| ------------- | -------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Home          | [01.webp](screenshots/home-overview/01.webp) | [mobile-01.webp](screenshots/home-overview/mobile-01.webp) | Preview dan CTA per bagian, empat shortcut, foto produk existing, harga mulai Rp70.000/pcs, dan stack cara pesan.                       |
| Katalog       | [02.webp](screenshots/home-overview/02.webp) | [mobile-02.webp](screenshots/home-overview/mobile-02.webp) | Produk Jadi sebagai tab awal, foto produk existing, konsep desain/motif pada tab masing-masing, ID/favorit tetap valid.                 |
| Material      | [03.webp](screenshots/home-overview/03.webp) | [mobile-03.webp](screenshots/home-overview/mobile-03.webp) | Foto detail produk existing. Tidak diklaim sebagai sampel terverifikasi untuk setiap nama kain.                                         |
| Size Chart    | [04.webp](screenshots/home-overview/04.webp) | [mobile-04.webp](screenshots/home-overview/mobile-04.webp) | Hero foto produk existing, diagram native, dan alur konsultasi ukuran tetap berjalan.                                                   |
| How to Order  | [05.webp](screenshots/home-overview/05.webp) | [mobile-05.webp](screenshots/home-overview/mobile-05.webp) | Hero foto produk, delapan langkah, dan FAQ.                                                                                             |
| Detail Jersey | [06.webp](screenshots/home-overview/06.webp) | [mobile-06.webp](screenshots/home-overview/mobile-06.webp) | Sepuluh foto existing unik, enam detail dan empat jersey. Filter, lightbox resolusi penuh, deep link, serta panduan lima aplikasi logo. |
| About Us      | [07.webp](screenshots/home-overview/07.webp) | [mobile-07.webp](screenshots/home-overview/mobile-07.webp) | Foto produk menggantikan visual editorial generatif.                                                                                    |
| Contact       | [08.webp](screenshots/home-overview/08.webp) | [mobile-08.webp](screenshots/home-overview/mobile-08.webp) | Hero foto produk dan penyusun pesan yang diuji tanpa pengiriman keluar.                                                                 |
| Harga         | [09.webp](screenshots/home-overview/09.webp) | [mobile-09.webp](screenshots/home-overview/mobile-09.webp) | Harga mulai yang dikonfirmasi user, faktor penawaran, input kebutuhan, preview pesan, dan CTA admin.                                    |

## Validasi

- Build Vercel, TypeScript, dan lint lulus. Lint memiliki enam warning Fast Refresh existing tanpa error.
- Sembilan route HTTP 200, satu H1 per route, tanpa gambar hilang atau error JavaScript.
- 45 kombinasi route/viewport pada 360, 390, 768, 1024, dan 1440 piksel. Perbaikan judul Harga diperiksa ulang pada lima lebar; header sembilan tautan juga diperiksa pada 1200 piksel.
- Sepuluh kelompok interaksi existing dan lima kelompok alur baru lulus. Alur baru meliputi shortcut Home, preview foto yang cocok dengan lightbox resolusi penuh dan pengembalian fokus, foto produk pada katalog, validasi/payload penawaran, serta galeri dan lima teknik logo.
- Dua puluh pengukuran baris kategori tidak menemukan clipping atau pergeseran dari tengah.
- Audit pada 18 tampilan default (sembilan route desktop/HP) tidak menemukan foto/background generatif. Desain/motif konsep tetap tersedia ketika tab tersebut dipilih.
- Empat pengujian modul penawaran memeriksa format harga mulai, validasi jumlah, round-trip teks Unicode ke WhatsApp, dan nilai spesifikasi yang tidak dikenal.
- Sepuluh foto sumber JPG dipertahankan. Hash foto sumber, WebP resolusi penuh dan preview dicatat di `data/ORIGINAL-PHOTOS.json`.

Ringkasan tersedia di `BROWSER-RESULTS.json` serta `HOME-OVERVIEW-RESULTS.json`. Screenshot di atas adalah hasil browser lokal. Status deployment dan pemeriksaan URL produksi dicatat melalui pull request.
