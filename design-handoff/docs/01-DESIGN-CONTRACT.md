# Design contract — desain terkunci

Sumber visual utama: references/final, bukan website Herya live, bukan draft sebelumnya. Jangan mengarang konsep baru.

## Hierarki keputusan
Koreksi user > PNG final halaman terkait > spesifikasi halaman > pertimbangan implementasi.
Microcopy boleh dirapikan untuk kesalahan render gambar, angka bisnis mengikuti data valid. Jangan menjadikan typo AI pada PNG sebagai kontrak produksi.
Reference asli tidak memakai viewport pixel yang seragam. Bandingkan pada lebar sama dahulu; lalu responsive.

## Identitas bersama
Lime sekitar#B9E600, charcoal#121416 sampai#1B2026, black hampir#080909, putih dan off-white dingin sekitar#F3F8F9. Final color sampling boleh menyesuaikan PNG.
Lime untuk CTA, active state, aksen kecil, bukan semua background.
Navbar putih, logo kiri, menu di tengah/kanan, tombol Let's Talk di kanan, underline lime pada route aktif. Footer hitam dengan Desain. Jahit. Kirim.; kata Kirim lime.
Home hero display sangat condensed; heading section lain lebar, berat, geometric. Body netral bersih. Jangan meniru heading lebar dengan transform scaleX yang merusak flow.
Font package tidak dibundel. Identifikasi opsi berlisensi legal; cocokkan lebar, line-height dan tracking. Jangan font default semua.

## Proporsi dan fotografi
Header kira-kira52–72px pada desktop luas; gunakan PNG untuk keputusan aktual. Container sekitar1200–1280px pada1440, margin clamp yang konsisten.
Jangan menyamakan tinggi hero Home, Katalog dan About. Home campaign hero besar; subpage photo hero lebih pendek. Posisikan copy lower-left pada subpage.
Crop model Home menyatu background, jersey navy berkerah putih dari aset user, wajah kanan atas. Bukan portrait card terpisah.
Foto produk/bahan/portfolio punya peran berbeda. Jangan membuat seluruh foto hijau hanya karena lime brand.

## Shape dan komponen
Panel kategori Home asimetris enam foto. Katalog4 kolom desktop. Portfolio3 kolom masonry dengan tinggi bervariasi. Material selector4 kelas; header Size section gelap. Contact form hitam kiri, cards putih kanan.
Button Home hero cukup rectangular; CTA lain pill sesuai PNG. Jangan semua elemen memakai border-radius24.
Hover subtle150–220ms. Animasi ringan, tidak menyembunyikan konten. Respect reduced-motion.

## Larangan lintas halaman
Tidak Shopee/marketplace, tidak Herya sebagai identitas. Tidak mengambil client logos, metrics, deposit300rb/DP 50%, alamat/email Herya.
Home: tidak inset baju di bawah teks; tidak video produksi, Baru Keluar Workshop, Dipercaya Oleh.
Portfolio: tidak Dari Mockup ke Lapangan.
About: tidak fake ratings dan tidak area video kosong.
Tidak dashboard kartu generik, gradient blobs, glass panels, icon dekoratif ramai, popup antivirus, widget ungu referensi.

## Pixel fidelity
Target mendekati persis dari composition/spacing/type/media. Semua UI tetap native HTML dan interaktif.
Tidak boleh: satu screenshot halaman menjadi website; teks/tombol dijadikan raster; ukuran absolut yang rusak di HP; semua content disembunyikan untuk mengejar screenshot.
Simpan referensi sebagai dokumentasi terpisah; production tidak memuat8full-page PNG sekaligus.

