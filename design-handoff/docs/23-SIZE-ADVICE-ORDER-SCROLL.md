# Saran ukuran, penghapusan halaman Harga, dan progres pemesanan

22 November 2026 — `fix/size-advice-order-scroll`.

User meminta halaman Harga dihapus, ukuran terdekat muncul ketika lebar jersey diisi seperti contoh interaksi yang dikirim, font yang bertabrakan dirapikan, serta aksen lime How to Order mengikuti scroll. Data ukuran pada contoh merek lain tidak disalin; tabel Insafi yang telah dikonfirmasi tetap menjadi sumber.

## Ukuran

- Input memakai lebar jersey yang dibentangkan, dari ketiak ke ketiak, bukan lingkar dada. Angka desimal dapat memakai koma atau titik.
- Lebar yang berada di rentang tabel mendapat ukuran paling dekat, baris tabel disorot terang, dan satu ukuran berikutnya ditawarkan untuk pilihan lebih longgar. Jika jarak sama, ukuran lebih kecil dipakai sebagai acuan dan berikutnya sebagai alternatif.
- Contoh dewasa: 55 cm → L (54 cm), alternatif XL (56 cm). Contoh anak: 40 cm → S (39 cm), alternatif M (41 cm).
- Lebar di luar rentang tabel diarahkan ke admin tanpa mengarang ukuran baru. Pada ukuran paling besar, kebutuhan lebih longgar juga diarahkan ke admin. Input kosong/tidak valid tidak menghasilkan rekomendasi.
- Rekomendasi diperbarui saat kelompok Dewasa/Anak diganti dan ikut dalam pesan WhatsApp. Pembaca layar mendapat hasil melalui live region yang sopan.
- Label, angka input, unit cm, dan hasil mendapat jarak serta line-height yang cukup. Angka input memakai Inter agar tidak bertumpuk; font judul dan tema keseluruhan dipertahankan.

## Harga

Halaman Harga dikeluarkan dari menu desktop, menu HP, footer, dan rendering halaman. `/harga` mengembalikan redirect HTTP 301 ke `/#harga` untuk bookmark lama. Teaser mulai Rp70.000 pada Home tetap tersedia beserta konsultasi admin, sesuai keputusan user sebelumnya. Tautan About Us menuju penawaran admin; tautan lanjutan Home menuju How to Order. Data quotation existing tetap digunakan oleh Home/Katalog.

## Alur pemesanan

Delapan langkah existing disusun sebagai daftar berurutan. Garis lime bertambah mengikuti posisi scroll terhadap 58% tinggi viewport; ikon langkah yang dilalui berubah lime dan langkah aktif mendapat ring serta border tipis. Saat menggulir ke atas, progres ikut kembali. Posisi garis dihitung ulang saat ukuran layar atau ukuran daftar berubah, melalui satu requestAnimationFrame per frame scroll. Tidak ada perpindahan halaman atau fokus otomatis.

Preferensi reduced motion menghilangkan transisi dekoratif ikon/kartu. Hero, marquee, urutan langkah, teks kebijakan, dan semua 25 gambar kerah asli dipertahankan.

## Pemeriksaan

Rincian hasil browser di `qa/SIZE-ORDER-RESULTS.json`. Pemeriksaan mencakup saran dewasa/anak, nilai tengah, desimal, batas ukuran, input tidak valid, pergantian kelompok, pesan admin, kontras sorotan, jarak label/input/unit, 14 kombinasi viewport dan halaman pada 320–1920 px, progres scroll dua arah, perubahan ukuran layar, reduced motion, redirect Harga, dan keberadaan 16 Normal/9 Classic.

Build produksi, TypeScript, lint (nol error; enam peringatan Fast Refresh existing), Prettier, diff dan verifikasi paket lulus. Navigasi SPA HP/desktop juga diperiksa agar transisi existing selesai tanpa layer tertinggal.

Bukti visual lokal: `/workspace/outputs/insafi-size-order/size-390.png`, `size-1440.png`, `order-390.png`, `order-1440.png`. Disiapkan di branch terpisah untuk review; produksi belum berubah oleh revisi ini.
