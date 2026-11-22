# Detail, bahan, finishing, dan cerita merek

22 November 2026 — `feat/editorial-section-remake`.

User menandai enam screenshot: menu thumbnail Home, halaman Material, badge 03/03, lima kartu teknik logo, CTA/FAQ About, dan pembuka About. User meminta komposisi yang lebih berkarakter dan tidak monoton. Revisi ini mengganti susunan komponen pada bagian tersebut, bukan mengganti hero, font, aset atau data produksi.

## Perubahan

- Home Detail: enam menu kecil dan counter dihapus. Enam foto close-up tampil dalam galeri horizontal dengan lebar/tinggi bervariasi, snap ringan, panah dan keyboard. Setiap foto tetap membuka detail galeri yang sesuai. Judul “Dari dekat” dan satu link galeri menggantikan penjelasan per pilihan. Tidak ada label/badge di atas foto.
- Material: empat kartu kelas, chips nama kain, tabel informasi berulang dan judul foto yang terlalu besar diganti komposisi buku sampel. Foto lebih dominan, lima sampel tetap dapat dipilih/diperbesar. Kelas dan kain dipilih melalui dua kontrol native yang jelas; pesan admin mengikuti pilihan.
- Foto tekstur tetap terlihat ketika memilih kain bernama. Karena pasangan nama dagang untuk foto 05–09 belum dikonfirmasi, foto ditandai sebagai referensi, bukan otomatis dianggap Milano atau nama kain lain. Pilihan tekstur, query bahan/tekstur, zoom/next, foto resolusi penuh dan konsultasi tetap bekerja.
- Aplikasi logo: lima kartu teks seragam diganti perbandingan foto. Setiap teknik membuka penjelasan dan foto tersendiri; desktop menampilkan foto di sisi pilihan, HP menampilkan foto di dalam pilihan aktif. Bordir, DTF, sublimasi, patch dan logo 3D tetap lengkap.
- About Us: pembuka memakai portrait jersey dan inset label leher, cerita singkat serta link konsultasi. Baris empat statistik dan tiga kartu foto dihapus. Pilihan desain/bahan/detail di tengah tetap berfungsi dengan keyboard; badge hitung dan indeks kecil dihapus. Penutup berupa bidang lime dengan CTA yang jelas, lalu empat jawaban singkat tanpa accordion berulang. Wordmark raksasa duplikat di bawah dihapus.
- Preview modal: animasi tidak lagi menimpa properti translate yang dipakai untuk memusatkan dialog. Modal bahan tetap berada di dalam viewport pada HP/desktop.

## Pengecekan

Laporan browser `qa/EDITORIAL-REMAKE-RESULTS.json`: tujuh kelompok interaksi, 24 kombinasi empat route/lebar layar pada 320–1920px, nol error JavaScript. Galeri enam foto/deep link/Escape, lima tekstur/zoom/next, pilihan kelas/kain/Milano/query/CTA, lima teknik logo dan foto mobile, pilihan About/keyboard, penghapusan badge, reduced motion, saran ukuran 55cm diperiksa. Empat ukuran modal bahan juga diperiksa untuk posisi dan kontrol; modal galeri dan kerah asli diperiksa pada 320/1440px. Build produksi, TypeScript, lint (0 error; 6 peringatan Fast Refresh existing), Prettier, diff dan integritas paket lulus.

Bukti lokal berada di `/workspace/outputs/insafi-editorial/`: detail-edit, swatch-book, logo-lookbook, brand-origin, brand-invitation pada 390 dan 1440px. Sumber foto/provenance existing tetap. Tidak ada klaim baru tentang pelanggan, harga, bahan, gramasi atau produksi.
