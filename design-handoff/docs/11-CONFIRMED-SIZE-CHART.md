# Tabel ukuran dari panduan Insafi

21 November 2026 — user mengirim panduan ukuran melalui chat dan meminta mengisi kolom kosong. Baris terakhir anak dikonfirmasi terpisah sebagai XXL / 2XL, lebar 47 cm dan panjang 64 cm.

Data produksi yang dipakai halaman ada di `src/lib/size-chart.ts`. Semua angka di bawah dalam sentimeter, diukur pada pakaian yang dibentangkan.

| Dewasa | Lebar | Panjang |
| --- | --- | --- |
| S | 50 | 69 |
| M | 52 | 71 |
| L | 54 | 73 |
| XL | 56 | 74 |
| 2XL | 58 | 76 |
| 3XL | 60 | 78 |

| Anak | Lebar | Panjang |
| --- | --- | --- |
| XS | 37 | 50 |
| S | 39 | 52 |
| M | 41 | 55 |
| L | 43 | 58 |
| XL | 45 | 61 |
| 2XL | 47 | 64 |

Toleransi jahit pada panduan: ±1–2 cm. Website mengikuti tiga kolom pada panduan asli: size, lebar, panjang. Angka lingkar dada serta ukuran di luar tabel tidak dikarang. Tabel mockup lama `data/size-chart.reference-only.json` dipertahankan sebagai arsip yang tidak disahkan dan tidak diimpor oleh halaman publik.

Tombol Dewasa/Anak, diagram pengukuran, input lebar dengan koma desimal, referensi kerah, dan pesan WhatsApp tetap berfungsi. Input lebar menyiapkan konsultasi dan tidak otomatis menentukan ukuran dari lebar saja. Hero, font, layout, dan revisi foto sebelumnya tidak diubah.
