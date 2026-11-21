# Tekstur dan komposisi foto

21 November 2026 — koreksi langsung user setelah revisi Home.

User meminta foto tekstur yang kurang jelas diperjelas atau dibuat ulang, mempertahankan hero yang disukai, dan mencampur desain jersey sebelumnya dengan foto produk existing. Orang hanya dipakai pada hero Home. Layout, font, urutan preview Home, dan CTA halaman lengkap dipertahankan.

## Aset tekstur

- Sembilan foto diterima melalui chat. Empat foto pertama memiliki resolusi lebih besar dan pola yang sudah terbaca, sehingga tidak diubah. File asli empat foto ini belum tersedia di filesystem repository.
- Lima foto landscape terakhir (referensi 05–09) dibuat ulang dengan bantuan ImageGen memakai foto sebagai referensi langsung. Fokusnya mempertahankan susunan rajutan, arah pori, lipatan, dan pencahayaan; hasilnya bukan file original yang identik ataupun bukti spesifikasi fisik kain.
- WebP resolusi penuh sekitar 1.750 px dan thumbnail disimpan di `public/media/material-textures/`. Tidak ada filter visual atau sharpening tambahan melalui CSS. Manifest dimensi, provenance, dan hash ada di `data/TEXTURE-ASSETS.json`.
- Jawaban user “sesuai” pada pertanyaan nama tidak menyebut jenis bahan tertentu. Gunakan label netral Tekstur 05–09; jangan menyimpulkan nama dagang, gramasi, atau performa dari foto.

## Perilaku halaman

- Preview bahan di Home membuka `/material?tekstur=texture-07`.
- Material menampilkan lima thumbnail, caption di luar foto, zoom dengan navigasi sebelumnya/berikutnya, dan tautan resolusi penuh.
- Pilihan foto tekstur terpisah dari pilihan kelas dan nama kain. Pesan WhatsApp menyebut keduanya dan meminta admin mencocokkan sampelnya. Mengganti kelas mereset pilihan kain tanpa mengubah referensi foto.
- Hero Material, Detail Jersey, dan Contact memakai kembali `fabric-hero.webp`; Size Chart memakai kembali `size-hero.webp`, tanpa mengedit aset yang telah disukai.
- Hero Katalog, How to Order, dan About Us memakai aset jersey tanpa orang yang sudah tersedia (`custom-hanging`, `details/folded-kits`, `stylish`). Foto hero lama yang menampilkan tim/orang tidak diaktifkan kembali.
- Koleksi unggulan Home dan Katalog mencampur Vintage Cream, Red Tempo, Maroon Motion, dan Blue Motion. Dua foto produk existing dan dua desain sebelumnya memakai ID katalog semula. Katalog Produk Jadi serta galeri detail asli tetap tersedia.
- Model navy Home dipertahankan byte-for-byte. Tidak ada aset hero, logo, font, data produk, atau data pelanggan yang dihapus.

Revisi ini menggantikan aturan pemakaian seluruh foto editorial asli pada `08-HOME-OVERVIEW-UPDATE.md` sebatas komposisi aset yang disebut di atas. Daftar harga mulai Rp70.000/pcs dan lima teknik aplikasi logo tetap mengikuti konfirmasi user sebelumnya.
