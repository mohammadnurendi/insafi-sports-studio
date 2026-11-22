# Kembali ke tema desain Insafi yang disetujui

22 November 2026 — `fix/restore-insafi-design-theme`.

User menolak arah visual revisi terakhir dan meminta penyesuaian kembali ke tema awal. Delapan PNG final dan koreksi eksplisit berikutnya menjadi acuan, bukan menambah bahasa visual baru.

## Perubahan

- Hapus stylesheet remake terakhir: warna olive, kontrol kotak, tipografi ekstra besar dan penutup About lime lebar. Palet kembali hitam, off-white dan lime dengan foto membulat, tombol pill serta ukuran judul yang mengikuti referensi.
- Detail Home memakai pola Why Insafi dari referensi awal: foto close-up di kiri dan daftar interaktif di kanan. Enam foto detail dan tautan preview galeri tetap dapat dipilih, tanpa badge/counter foto.
- Material kembali ke empat pilihan kelas dan pilihan kain, foto di kiri serta informasi/WhatsApp di kanan. Foto referensi tetap terlihat ketika memilih kain yang belum mempunyai pemetaan foto terkonfirmasi; nama foto tidak dikarang menjadi Milano atau kain lain. Zoom dan pergantian foto tetap berfungsi.
- Aplikasi logo memakai lima pilihan pill dan satu foto/detail aktif, mengikuti gaya kontrol existing. Masing-masing pilihan menampilkan foto dan pesan konsultasinya sendiri.
- About kembali ke komposisi referensi: pembuka gelap, empat fakta terkonfirmasi, foto detail bertumpuk dan cerita; dilanjutkan layanan, visi serta nilai pada latar off-white. Padding kartu dan ukuran teks disesuaikan agar tidak bertabrakan pada HP.
- CTA koleksi Home kembali memakai pill lime yang sama dengan situs. Switch jersey/motif yang fungsional tetap dipertahankan.

## Koreksi yang tetap berlaku

Hero Home navy utuh, foto hero halaman yang telah ditukar, 16 set INS, 28 jersey satuan, 18 motif, galeri close-up, 25 gambar kerah asli beserta harga, tabel ukuran terkonfirmasi, saran ukuran 55 cm → L/XL, Harga yang dihapus, dan penghapusan Bahan & Ukuran dari landing tetap berlaku. Tidak ada perubahan data, aset produk, nomor WhatsApp atau hosting. Transisi hitam penuh dan animasi existing tetap; perbaikan centering modal dari revisi sebelumnya dipertahankan.

## Validasi

- Build produksi, TypeScript, lint (0 error, 6 peringatan Fast Refresh existing), format dan `git diff --check`.
- Browser lokal: 24 kombinasi empat route pada 320, 390, 768, 1024, 1440 dan 1920 px tanpa overflow; tidak ada error JavaScript.
- Interaksi enam detail Home, keyboard, preview/Escape; pilihan kelas/kain/WhatsApp Material, foto tetap tersedia, zoom/next/Escape; lima teknik logo dengan foto/pesan masing-masing; struktur About serta regresi saran ukuran/kerah.
- Batas modal Material diperiksa pada empat ukuran: seluruh dialog berada dalam viewport.
- Screenshot aktual desktop/HP disimpan di `/workspace/outputs/insafi-theme-restore/`. Review visual dilakukan terhadap referensi final Home, Material, Portofolio dan About; route lain diperiksa sebagai acuan gaya tanpa mengubah desainnya.
- Hasil browser terstruktur: `qa/THEME-RESTORE-RESULTS.json`.
