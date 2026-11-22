# Landing dan gerak antarmuka Insafi

22 November 2026 — branch `feat/landing-motion-polish`.

User meminta seluruh transisi scroll/perpindahan halaman lebih menarik, efek bergerak, serta landing yang lebih kuat. Revisi ini melanjutkan main setelah PR22 dipublikasikan; palette hitam/off-white/lime, font, hero yang disetujui, dan data produksi dipertahankan.

## Landing

- Model PNG Home, headline, CTA, dan teaser Rp70.000 tetap. Petunjuk desktop “Jelajahi Insafi” menuju koleksi; HP tidak menambah cue di area model yang sempit.
- Pembuka “Buat versi timmu” dan empat tautan section membantu menjelajah koleksi, detail, bahan, serta penawaran. Enam kategori tetap lengkap.
- Carousel Home memakai 28 foto jersey satuan dari koleksi yang sudah ada dan disetujui. Full kit tetap tersedia di katalog; ID desain dan tautan pilihan tidak berubah.
- Enam preview kecil Detail Jersey di Home diganti studio close-up interaktif berlatar gelap: judul kiri, satu foto besar kanan, enam pilihan ber-thumbnail, caption singkat, link preview foto terpilih, galeri lengkap, dan panduan teknik logo. Pilihan berupa tombol native dengan aria-pressed; tidak berpindah otomatis, dan caption diperbarui melalui live region.
- Enam foto lama tetap: bordir/logo, kerah, kain/finishing, logo 3D, DTF, rib/jahitan. Tidak ada tambahan foto orang atau baju utuh pada detail. Membuka foto menuju query galeri existing, bukan popup baru.
- Jarak section, hierarki judul, gambar material, dan kartu penawaran diperbesar secara terukur. Layar kecil memakai satu kolom, tombol setidaknya 44px, dan pilihan detail dua kolom. Data harga, MOQ, ukuran, kerah dan nama bahan tidak diubah.

## Gerak

- Navigasi: panel gelap beraksen lime dengan signature Insafi menutup 280ms dan membuka 460ms. Konten masuk 640ms, judul hero memakai reveal mask 820ms; copy/CTA masuk bertahap. Link modifikasi keyboard, URL query/hash, navigasi cepat dan history tetap memakai perilaku router yang benar.
- Scroll: judul dan kartu muncul bergiliran lewat Web Animations API ketika masuk viewport. Observer ikut mendaftarkan item dinamis. Konten dasar selalu terlihat; tidak ada state CSS pending yang mengosongkan section di luar layar.
- Garis lime tipis di tepi atas menunjukkan progres membaca pada seluruh halaman. Pembaruannya mengikuti scroll melalui satu requestAnimationFrame, tanpa mengubah kecepatan scroll pengguna.
- Parallax hanya desktop dengan pointer presisi: model Home maksimal 32px; foto material maksimal ±18px di dalam wrapper. HP tidak menjalankan parallax.
- Modal, pergantian foto material/close-up, tombol, panah, serta hover kartu mendapat gerakan pendek yang konsisten. Keempat marquee tetap penuh selebar layar, bergerak ke kanan, dan dapat dijeda.
- Reduced motion diperiksa saat awal dan saat preferensi berubah. Animasi berjalan dibatalkan, transform parallax dibersihkan, marquee statis. Tanpa Web Animations/IntersectionObserver, konten dan navigasi tetap dapat dipakai. Tidak ada scroll hijack, pointer buatan, atau auto-scroll antarseksi.

## QA dan status

Lihat `qa/LANDING-MOTION-RESULTS.json`: 18 kelompok pemeriksaan, 39 kombinasi halaman/lebar layar (seluruh delapan route pada 320/390/768/1440px, Home hingga 1920px), nol error JavaScript. Pemeriksaan mencakup kontrol enam foto, keyboard, preview/Escape, carousel, navigasi cepat/history/menu HP, live reduced motion, fallback API, tanpa JavaScript, hash anchor, progres membaca/pemesanan, batas parallax, ukuran 55 cm dan 25 kerah.

Build produksi, TypeScript, lint (nol error; enam peringatan Fast Refresh existing), format dan diff lulus. Integritas paket diperiksa sebelum branch dipublikasikan. Hero Home tetap SHA-256 `8cd123d2868c96dacd09be06ccb4fc7f240f53dd48e6f13304e86ab0221e10d8`.

Sumber gambar dan data existing dipertahankan. Revisi disiapkan untuk review di branch terpisah; belum mengubah produksi dari main.
