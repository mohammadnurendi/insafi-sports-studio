# Transisi dan tulisan berjalan selebar layar

22 November 2026 — `feat/signature-motion-marquee`.

User meminta transisi lebih menarik, kemudian memperjelas bahwa strip BORDIR / DTF / SUBLIM / PATCH / LOGO 3D serta baris sejenis di halaman mana pun harus memenuhi lebar layar dan bergerak ke kanan atau kiri. Perubahan terbaru memakai arah kanan pada keempat strip existing: Home, Material, How to Order, dan Detail Jersey. Heading dan paragraf halaman tidak diubah menjadi tulisan bergerak.

## Tulisan berjalan

- `Marquee` memakai dua rangkaian identik dalam track CSS yang bergerak linear terus-menerus ke kanan selama 36 detik per putaran. Kedua rangkaian memiliki lebar sama, minimal satu viewport; sambungan tidak menampilkan area kosong panjang. Prop `direction="left"` tersedia bila arah lain diminta.
- Batas kontainer 1280px/88,8% dihapus. Strip berada tepat di tepi kiri–kanan viewport; tipe solid/outline dan separator lime dipertahankan. Font minimal 24px, termasuk di HP.
- Seluruh strip adalah tombol jeda/lanjut yang dapat diklik atau dioperasikan dengan Space/Enter. Ikon kontrol muncul saat hover/fokus atau dijeda. Pembaca layar mendapat satu label lengkap, tanpa mengulang isi track dua kali.
- Reduced motion mematikan gerakan terus-menerus; teks tetap dapat dibaca dan digulir horizontal pada layar kecil.

## Bahasa gerak halaman

- Navigasi antarhalaman memakai sapuan panel gelap bertepi lime (cover 240ms, uncover 440ms). Layer dekoratif tidak menangkap pointer dan disembunyikan setelah transisi selesai.
- Konten keluar ringan 160ms dan masuk 580ms. Eyebrow, judul, penjelasan, serta CTA hero masuk bertahap 680ms; model Home masuk 900ms. Blur dibatasi pada teks desktop, bukan seluruh halaman.
- Persiapan gambar berjalan bersamaan dengan cover, dibatasi 350ms sehingga tidak menahan navigasi terlalu lama. Aset hero dan desain tetap utuh.
- Scroll reveal kini mencakup section Home, About Us, dan halaman dalam. Bagian baru naik/fade, dengan judul/copy bertahap. Target tetap terlihat tanpa JavaScript/IntersectionObserver dan saat mendapat fokus.
- Model Home memiliki parallax maksimal 42px hanya pada layar desktop dengan pointer presisi. Efek dilepas ketika reduced motion diaktifkan. HP tidak menjalankan parallax ini.
- Preview detail memakai animasi masuk ringan; pemilihan tekstur mendapat pergantian gambar singkat. Tidak ada perubahan isi, ukuran, data, foto, font, atau susunan halaman.

## Pemeriksaan

Build produksi, TypeScript, lint (nol error; enam peringatan Fast Refresh existing), Prettier dan diff diperiksa. Hasil browser tersimpan di `qa/SIGNATURE-MOTION-RESULTS.json`: 13 kelompok pemeriksaan gerak/navigasi/aksesibilitas serta 20 kombinasi strip/viewport pada 320/390/768/1440/1920px. Tidak ada error JavaScript.

Pemeriksaan meliputi animasi nyata melalui Web Animations API, dokumen SPA tetap, cover bersih setelah navigasi, klik cepat, Back/Forward, footer ke atas, tautan lightbox query, menu HP, duplikasi strip sama lebar, arah ke kanan, jeda/lanjut keyboard, reveal saat scroll, perubahan reduced motion di tengah navigasi, parallax, serta fallback tanpa Web Animations/IntersectionObserver.

Rekaman GIF berasal dari frame browser aplikasi, bukan simulasi desain: `/workspace/outputs/insafi-marquee-right.gif` dan `/workspace/outputs/insafi-navigation-preview.gif`. Disiapkan pada branch terpisah untuk review sebelum produksi.
