# Review variasi hero per halaman

Revisi pada branch `feat/distinct-page-heroes` mengikuti permintaan user agar tiap halaman memiliki foto hero sendiri dalam gaya detail kain/bordir yang telah disukai.

## Aset dan tampilan

- Tujuh panorama baru berukuran 2172 × 724 px: kerah burgundy, jacquard ivory, hem hitam, lipatan jersey, bordir navy/lime, rib hijau tua, dan aplikasi simbol pada cobalt blue. WebP berkualitas 91, masing-masing 269–478 KB, total sekitar 2,38 MB untuk tujuh halaman berbeda.
- Tujuh aset diperiksa visual terhadap arah tekstur, jahitan, bentuk simbol, lipatan, dan komposisi. Tidak ada orang, tangan, mannequin, teks UI, badge, atau screenshot dalam aset.
- Delapan halaman dalam memakai delapan URL dan delapan hash isi yang berbeda. Hero Detail Jersey mempertahankan foto cream/navy dengan bordir hitam. Hero Home mempertahankan PNG model navy original byte-for-byte.
- Layout, font, ukuran teks, CTA, koleksi campuran, galeri asli, tabel ukuran, dan harga mulai tetap. Pada mobile hanya posisi background dan lapisan gradien keterbacaan disesuaikan.

## Pemeriksaan

- Build produksi, TypeScript, dan format source: lulus.
- Lint: nol error; enam peringatan Fast Refresh existing pada komponen UI.
- Delapan route halaman dalam dan seluruh aset hero: HTTP 200, satu h1 per halaman, tidak ada error JavaScript browser.
- 40 kombinasi route/viewport (360, 390, 768, 1024, 1440 px): judul dan deskripsi tetap dalam batas hero, tidak ada overflow horizontal halaman.
- Setelah lapisan keterbacaan ditambahkan, 16 kombinasi mobile diperiksa ulang dan delapan screenshot mobile diperbarui.
- Kontrol regresi: hash model Home, dua foto asli + dua konsep koleksi, angka ukuran anak 2XL 47 × 64 cm, harga mulai Rp70.000, serta deep link Tekstur 07 tetap benar.
- 18 screenshot review (delapan halaman dalam dan Home pada desktop/mobile) ada di `screenshots/distinct-page-heroes/`. Hasil terstruktur ada di `DISTINCT-HERO-BROWSER-RESULTS.json` dan `DISTINCT-HERO-MOBILE-RESULTS.json`. Manifest sumber dan hash: `data/PAGE-HERO-ASSETS.json`.

Foto baru merupakan konsep editorial berbasis referensi brand, bukan dokumentasi pesanan atau jaminan jenis kain/teknik produksi. Aset lama dan referensi desain tetap disimpan.
