# Desain baru dengan karakter Insafi

23 November 2026 — `feat/insafi-design-refinement`.

Koreksi terbaru user: versi sebelumnya menjadi terlalu mirip desain awal. User meminta hasil baru yang lebih matang dengan karakter Insafi tetap konsisten. Permintaan ini menggantikan keputusan pengembalian komposisi pada docs/28; referensi awal tetap menjadi acuan identitas, bukan susunan section yang harus disalin kembali.

## Arah visual dan perubahan

Palet hitam, off-white, lime, Syne/Inter, foto membulat dan kontrol yang terbaca dipakai bersama. Struktur setiap bagian mengikuti isi, sehingga tidak semuanya menjadi judul besar, kartu berulang dan foto di samping teks.

- Detail Home menjadi satu komposisi enam close-up: patch utama, label leher, kerah, logo 3D, DTF dan jahitan dalam. Setiap foto langsung membuka preview galeri. Tanpa accordion, counter foto, atau menu thumbnail. Susunan HP memperbesar foto utama dan menyederhanakan ikon pembuka foto pendukung.
- Koleksi memakai judul lebih singkat dan foto jersey sekitar 78% lebar area pada HP, sehingga satu baju mudah dilihat dan pilihan berikutnya tetap tampak. Switch jersey/motif tetap berfungsi. Harga memakai satu angka sebagai fokus; judul alur pemesanan memakai Inter yang lebih tenang, stack langkah tetap dipertahankan.
- Material memakai navigasi kelas tanpa kartu, indeks pilihan kain, foto tekstur dan konsultasi kontekstual. Pada HP, urutan source/keyboard menjadi pilihan kain, foto, lalu CTA; hasil pilihan kelas langsung terlihat. Desktop mempertahankan foto kiri dan pemilih kanan. Pilihan kain aktif memakai centang, bukan ikon navigasi.
- Teknik logo menjadi deretan foto yang dapat digeser untuk dibandingkan. Lima aplikasi memiliki foto, penjelasan singkat dan pesan WhatsApp masing-masing; foto dapat dibuka ke preview. Tidak ada pergantian tab dan panel berulang. Tombol/keyboard mencapai pilihan terakhir dahulu sebelum memutar kembali ke awal, termasuk ketika lebar viewport tidak kelipatan ukuran kartu. Perbaikan batas ini juga diterapkan ke carousel koleksi.
- About memakai satu statement di atas foto jersey asli yang lebar, konteks Bandung di bawahnya, dua foto detail asli dan tiga percakapan praktis tanpa kartu. Tidak memakai kembali statistik/kartu layanan, portrait dengan inset, badge, wordmark raksasa atau banner lime lebar.
- Reveal diterapkan pada blok utama, hover pada foto dan kontrol; reduced motion dan transisi hitam penuh tetap berfungsi.

## Data dan koreksi yang dipertahankan

Hero Home navy tidak diubah, foto hero halaman tetap sesuai pertukaran yang disetujui. Aset existing dipakai tanpa membuat foto orang baru. Katalog 28 jersey satuan, 16 set dan 18 motif; galeri close-up, 25 kerah asli/harga, tabel ukuran terkonfirmasi dan saran 55 cm → L/XL tetap. Halaman Harga tetap dihapus; bahan/ukuran tidak dimasukkan kembali ke landing.

Foto tekstur netral tetap dipisahkan dari nama kain yang belum terkonfirmasi. Foto tidak menghilang ketika memilih kain; kelas aktif tidak direset ketika memilih referensi foto. Tidak ada data pelanggan, transaksi, kontak, domain atau konfigurasi hosting yang diganti.

## Pemeriksaan

Hasil browser final ada pada `qa/DESIGN-REFINEMENT-RESULTS.json`, dengan review screenshot aktual di `/workspace/outputs/insafi-refined/`. Pemeriksaan mencakup delapan route pada enam lebar viewport 320–1920, footer, pilihan bahan/WhatsApp/preview, seluruh tautan foto Home, pergerakan rail dan batas carousel, saran ukuran/kerah, navigasi HP/Back, reduced motion, serta error JavaScript. Build produksi, TypeScript, lint, format, diff dan paket handoff diperiksa sebelum dipublikasikan.

Hasil akhir: 48/48 kombinasi route/viewport, delapan kelompok fungsi, enam pemeriksaan urutan Material dan empat pemeriksaan batas carousel lulus; tidak ada error JavaScript atau kegagalan tersisa. Lint menghasilkan 0 error dan 6 peringatan Fast Refresh existing.
