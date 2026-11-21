# Pilihan jersey, motif, dan detail tambahan

Revisi berdasarkan permintaan user untuk memperbanyak detail jersey dan contoh desain yang dapat dipilih. User juga meminta gambar hero boleh dimasukkan ke galeri Detail Jersey.

## Koleksi

- Dua belas konsep jersey baru D-17–D-28: Cobalt Atlas, Ivory Racing, Burgundy Pulse, Graphite Volt, Teal Current, Sand Grid, Scarlet Chevron, Indigo Pixel, Forest Pinstripe, Sky Halftone, Plum Geo, dan Copper Sash.
- Setiap produk mempunyai gambar standalone resolusi penuh dan preview WebP. Bukan crop screenshot, tidak memakai orang, tidak mengganti gambar lama.
- Dua belas motif M-07–M-18 dibuat sebagai SVG asli yang dapat diunduh. Motif dipasangkan dengan contoh jersey menurut keluarga desainnya. Ini artwork untuk pengembangan warna, skala, dan penempatan; panel potong dan spesifikasi produksi akhir tetap dibahas dengan admin.
- Katalog kini berisi 32 Pilihan Desain dan 18 Pilihan Motif, dengan Produk Jadi existing tetap tersedia. Default katalog menampilkan desain, dimulai dari koleksi baru. Semua ID lama dan favorit tetap berlaku.
- Nama desain ditampilkan di kartu, gambar dapat diklik untuk diperbesar, tombol simpan tersedia di dialog, dan pesan admin membawa kode, nama, serta tautan pilihan yang benar.
- `?jenis=motif#pilihan-desain` membuka tab motif dari Home. `?jenis=produk` tetap bisa mengarahkan pelanggan ke foto produk existing.

## Detail jersey

- Enam foto konsep macro baru: logo 3D, DTF pada ivory, motif sublimasi kontur, bordir emas, label woven, dan sambungan flatlock/panel ventilasi.
- Delapan foto hero halaman dalam dipakai ulang sebagai foto standalone tanpa teks atau lapisan gradien. Gambar pada hero tidak diubah. Hero Home yang berisi model tidak dimasukkan ke galeri.
- Galeri berisi 28 gambar: 24 Detail Jersey dan empat Jersey. Sepuluh foto produk existing dipertahankan. Tidak ada badge tulisan di pojok gambar.
- Home menampilkan enam preview detail, termasuk detail 3D/DTF baru dan rib hijau dari hero. Semua membuka gambar yang sesuai di galeri.
- Tautan langsung ke foto yang berada setelah batas pagination akan merender foto tersebut sebelum membuka dialog, agar Escape dapat mengembalikan fokus ke thumbnail yang benar.

## Sumber

`data/EXPANDED-COLLECTION-ASSETS.json` mencatat 48 file baru, hash, dimensi, dan asalnya. Gambar baru adalah konsep ImageGen, bukan bukti pesanan pelanggan. Motif merupakan artwork vektor original. Foto hero memakai file yang tercatat di manifest hero sebelumnya. Contact sheet eksplorasi tidak digunakan di website.

Hero, font, kerah, bahan, ukuran terkonfirmasi, harga, data produk, dan tautan admin tetap dipertahankan.
