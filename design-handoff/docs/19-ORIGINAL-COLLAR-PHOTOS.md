# 25 gambar kerah asli

22 November 2026 — branch `fix/original-collar-photos`.

## Sumber yang diterima

User mengunggah `Kerah-Jersey-HD-25-Gambar.zip`, berisi 25 PNG terpisah berukuran 1500 × 1500 piksel. Nama sumber menentukan kelompok dan nomor: Normal 1–16 dan Classic 1–9. Tidak perlu menggambar atau memotong ulang bentuk kerah.

PNG untuk preview disalin identik per byte ke `public/media/collars/original/`. Thumbnail WebP lossless 384 × 384 memakai keseluruhan kanvas sumber, tanpa menggambar ulang, memotong bentuk, atau mengubah warna. Hash arsip, nama anggota ZIP, dimensi, dan hash setiap ekspor dicatat pada `data/ORIGINAL-COLLAR-ASSETS.json`. Ukuran 1500 × 1500 adalah dimensi file dari user, bukan klaim resolusi fotografis baru.

## Perilaku halaman

- Size Chart memakai 16 lingkaran Normal/Reguler dan 9 lingkaran Classic. Nomor diurutkan numerik, bukan berdasarkan urutan alfabet dalam ZIP.
- Klik model membuka dialog dengan PNG asli, nama, biaya kerah, keterangan tambahan kancing, dan tombol admin. Escape/tombol tutup mengembalikan fokus ke model tersebut.
- Pilihan model mengikuti pesan WhatsApp bersama kelompok ukuran dan lebar acuan. Mengganti kelompok kerah menghapus pilihan model dari kelompok sebelumnya.
- Harga terkonfirmasi tetap: Normal/Reguler gratis, Classic +Rp10.000, tambahan kancing +Rp2.000. Biaya kerah merupakan tambahan di luar harga jersey.
- Grid memakai empat kolom pada layar besar dan tiga kolom pada lebar sampai 480 px. Preview dibatasi terhadap viewport agar dapat dipakai pada HP.

Hero, gambar pengukuran, angka ukuran dewasa/anak, About Us, dan halaman lain dipertahankan. Modul kerah remake yang sebelumnya dibatalkan tidak diaktifkan.

## Pemeriksaan

Rincian hasil ada di `qa/ORIGINAL-COLLAR-REVIEW.md` dan `qa/ORIGINAL-COLLAR-BROWSER-RESULTS.json` setelah validasi selesai. Status menunggu file kerah pada catatan PR18 bersifat historis dan sudah diselesaikan oleh unggahan ZIP ini.
