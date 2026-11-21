# Gambar berbeda untuk setiap hero

21 November 2026 — user meminta variasi hero dengan kualitas detail kain seperti contoh hero Detail Jersey, agar tiap halaman mempunyai gambar sendiri.

Arahan terbaru ini menggantikan pemakaian satu `fabric-hero.webp` pada beberapa halaman dalam revisi 10. Hero Home dengan model navy tetap utuh; layout, font, headline, CTA, koleksi campuran, foto detail produk, tekstur bahan, serta tabel ukuran terkonfirmasi tetap dipertahankan.

| Halaman | Visual hero |
| --- | --- |
| Home | Model navy original, tidak diubah |
| Katalog | Detail kerah burgundy, trim cream, dan panel navy |
| Material | Kain jacquard ivory, tekstur charcoal, binding hijau tua |
| Size Chart | Jahitan hem jersey hitam dan label samping kecil |
| How to Order | Lipatan jersey navy, burgundy, dan cream |
| Detail Jersey | Foto cream/navy dengan bordir hitam dan piping lime yang telah disukai, tidak diubah |
| About Us | Bordir simbol Insafi lime pada jersey navy |
| Contact | Kerah rib cream pada jersey hijau tua dengan woven label |
| Harga | Detail aplikasi simbol ivory pada jersey cobalt blue |

Tujuh visual baru dibuat sebagai aset fotografis standalone panorama melalui ImageGen, memakai foto detail lama untuk arahan tekstur serta logo resmi user sebagai referensi bentuk. Tidak ada orang, tangan, mannequin, judul, tombol, harga, atau badge pada aset baru. Semua merupakan konsep editorial, bukan dokumentasi pesanan atau verifikasi teknik/kain produksi tertentu.

Ekspor WebP tersedia di `public/media/page-heroes/`. Tidak ada crop screenshot atau sharpen/filter CSS. PNG hasil generasi tetap tersimpan utuh di workspace generasi. Dimensi, hash, asal, generation ID, dan parameter ekspor dicatat di `data/PAGE-HERO-ASSETS.json`.

Pemetaan gambar berada di `src/lib/hero-images.ts` sehingga delapan halaman dalam memakai delapan file dan hash konten berbeda. Pada ponsel posisi background diarahkan ke 64%, khusus Size Chart 90% agar label samping tetap terlihat, dengan lapisan gradien gelap di area bawah agar teks di atas kain terang tetap terbaca. Ukuran dan posisi teks tidak berubah. Aset dan history sebelumnya tetap disimpan.
