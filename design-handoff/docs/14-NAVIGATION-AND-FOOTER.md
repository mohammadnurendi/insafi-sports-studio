# Animasi navigasi dan footer responsif

User meminta animasi perpindahan halaman yang lebih terasa dan pemeriksaan ulang responsivitas seluruh website, khususnya footer. Pekerjaan dilanjutkan tanpa menunggu user yang sedang pulang.

- Navigasi internal memakai animasi keluar 120 ms dan masuk 420 ms melalui Web Animations API: fade dan pergeseran vertikal ringan. Browser tidak harus mendukung View Transitions agar animasi tampil. Header dan footer tidak ikut dipudarkan.
- Animasi masuk juga mengikuti Back/Forward. Reduced motion mematikan animasi; browser tanpa Web Animations API tetap dapat bernavigasi.
- Router memulihkan posisi scroll secara instan. Ini mencegah perpindahan dari footer bercampur dengan scroll halus panjang pada halaman tujuan. Anchor di halaman yang sama tetap memakai perilaku scroll browser.
- 47 aturan footer yang tersebar dan saling menimpa dikonsolidasikan menjadi satu rangkaian aturan di `experience.css`.
- Desktop memakai empat kolom; tablet menempatkan logo di baris sendiri di atas tiga kelompok tautan; mobile memakai dua kolom navigasi dengan kontak terpisah.
- Ukuran tautan minimal 14 px dan area sentuh 40–44 px. Teks panjang dapat membungkus, logo mempunyai batas lebar, dan copyright mempunyai ruang untuk tombol WhatsApp.
- Hero, font, gambar, nama bahan, harga, dan ukuran produksi tidak diubah. Bagian kerah tetap menggunakan versi sebelumnya sambil menunggu file asli user; rancangan ulang Classic/Normal dari revisi yang dibatalkan tidak diaktifkan kembali.

Pemeriksaan mencakup sembilan route pada tujuh lebar layar (320, 360, 390, 768, 1024, 1440, 1920 px), batas/footer/tautan, navigasi dari header dan footer, history, lightbox query, reduced motion dan fallback API. Bukti terbaru dicatat di `qa/FOOTER-MOTION-REVIEW.md`.
