# Revisi Home sebagai pintu masuk website

21 November 2026. Koreksi eksplisit user setelah review foto produk mengizinkan revisi Home di bawah hero. Tujuannya adalah preview singkat, alur yang terstruktur, dan tombol untuk membuka informasi lengkap. Ini memperbarui batasan komposisi Home lama; model navy asli, palet, dan font terdekat yang telah disetujui tetap dipakai.

## Alur implementasi

1. Hero dengan CTA utama dan tautan harga mulai Rp70.000/pcs.
2. Empat tautan cepat ke koleksi, detail, bahan, dan harga.
3. Empat preview foto produk, enam tautan kategori, carousel yang dapat digeser, dan tombol Lihat semua desain.
4. Tiga preview detail asli, tautan yang langsung membuka foto resolusi penuh, tombol Lihat semua detail jersey, dan akses panduan aplikasi logo.
5. Preview bahan dan ukuran dengan dua tujuan yang jelas.
6. Harga mulai, CTA WhatsApp, serta preview stack langkah pemesanan dengan tautan panduan lengkap.
7. Tautan Tentang Insafi dan Hubungi kami.

## Data yang dikonfirmasi user

- Harga untuk landing: jersey custom mulai **Rp70.000/pcs**. Harga final diarahkan ke admin.
- Aplikasi logo yang dicantumkan: **bordir, DTF, sublimasi, patch, dan logo 3D**.
- Tabel harga kuantitas/kelas lama tidak mendapat konfirmasi baru. Nilainya dipertahankan dalam source, tetapi tidak digunakan untuk menghitung total penawaran publik.

## Foto

Home, hero subhalaman, galeri detail, About Us, dan visual pendukung memakai sepuluh foto produk yang sudah tersedia di `src/assets/instagram/`. Tidak ada generasi gambar baru pada revisi ini. Original JPG tidak diubah. WebP preview dan versi resolusi penuh tersedia pada `public/media/insafi-originals/`; dimensi dan hash dicatat di `data/ORIGINAL-PHOTOS.json`.

Katalog dibuka pada tab Produk Jadi yang berisi foto produk asli. Desain dan motif konsep tetap tersedia pada tab terpisah. Identitas produk dan favorit existing tetap valid. Foto kain tidak diklaim sebagai sampel terverifikasi untuk setiap nama bahan; halaman Material menampilkan detail produk dan mengarahkan permintaan sampel ke admin.

## Halaman harga

Route tambahan `/harga` menjelaskan faktor penawaran dan menyediakan pembuat pesan jumlah, kelas bahan, jersey/setelan, serta catatan. Input harus angka bulat dengan minimum existing 12 pcs. Preview pesan sama dengan payload WhatsApp. Tidak ada checkout, perhitungan total dari data belum dikonfirmasi, atau pesan yang dikirim otomatis.
