# INS-01–INS-16 dan carousel baju satuan

User meminta melengkapi seri INS yang baru memiliki empat set baju/celana sampai INS-16. Setelah itu user menjelaskan bahwa Featured Designs di halaman Katalog lebih cocok menampilkan satu baju per kartu, mengikuti contoh kedua yang dikirim, dengan lebih banyak pilihan yang dapat digeser.

## Set lengkap

- INS-01–INS-04 mempertahankan foto, ID, kode, dan nama yang sudah ada.
- INS-05–INS-16 melengkapi dua belas desain yang sebelumnya disetujui menjadi satu set: baju tampak depan dan belakang, serta celana serasi tampak depan dan belakang.
- Urutan tambahan: Cobalt Atlas, Ivory Racing, Burgundy Pulse, Graphite Volt, Teal Current, Sand Grid, Scarlet Chevron, Indigo Pixel, Forest Pinstripe, Sky Halftone, Plum Geo, Copper Sash.
- Set INS ditempatkan berurutan di awal perpustakaan desain. Pilihan `Set baju + celana` menampilkan seluruh 16 set tanpa pagination; `Semua desain` mempertahankan 44 desain termasuk 28 baju satuan yang sebelumnya ada.
- URL `/katalog?jenis=set#pilihan-desain` membuka filter set. Tautan `/katalog?desain=ins-16` membuka detail set yang sesuai; favorit, kode, dan pesan admin mengikuti pilihan.
- Keterangan dialog menyebut tampilan depan–belakang dan menjelaskan contoh nomor dapat diganti. Contoh tidak menetapkan spesifikasi atau harga produksi baru.

## Featured Designs

- Carousel Katalog hanya memakai 28 gambar baju satuan dari perpustakaan Pilihan Desain. Empat pertama: D-17 Cobalt Atlas, D-18 Ivory Racing, D-19 Burgundy Pulse, D-20 Graphite Volt.
- Tidak ada foto set lengkap atau foto editorial produk asli di carousel Katalog. Foto asli dan set tetap tersedia pada bagian katalog masing-masing.
- Tombol kiri/kanan, keyboard panah, dan gulir horizontal native tetap digunakan. Gambar persegi memakai object-fit contain agar baju terlihat utuh.
- Campuran carousel Home yang sudah disetujui tidak diubah; koreksi terbaru secara khusus menunjukkan bagian Featured Designs pada Katalog.

## Aset dan batasan

`data/COMPLETE-KIT-ASSETS.json` mencatat 24 ekspor WebP (dua belas resolusi penuh dan dua belas preview) serta hash empat foto set original yang dipertahankan. Konsep baru dibuat dengan ImageGen berdasarkan baju satuan yang ada, komposisi set existing, dan logo resmi. Semua sumber generasi dipertahankan; bukan crop screenshot atau dokumentasi pesanan pelanggan. Tidak ada orang pada gambar baru.

Hero, kerah, bahan, ukuran, harga, galeri, dan motif yang sudah ada tidak diubah. Validasi dan screenshot ada di `qa/COMPLETE-KITS-REVIEW.md`.
