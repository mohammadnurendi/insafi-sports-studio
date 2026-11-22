# Landing berfokus pada koleksi

22 November 2026 — revisi user atas tiga screenshot navigasi kotak, enam chip kategori, dan CTA motif/desain. User juga meminta Bahan & Ukuran dihapus dari landing. Arahan terbaru ini menggantikan ketentuan enam kategori di Home pada handoff lama.

- Blok “Buat versi timmu” dan empat kotak navigasi dihapus. Setelah hero/marquee, pengunjung langsung melihat koleksi.
- Chip SPORT / APPAREL / CUSTOM / DAILY / TIMELESS / STYLISH diganti dua pilihan bergaris bawah: Desain jersey (28) dan Pilihan motif (18). Keduanya benar-benar mengganti isi carousel, label aksesibilitas, jumlah, dan tujuan CTA. Tombol native mendukung keyboard serta aria-pressed. Pergantian koleksi mengembalikan carousel ke awal.
- Dua CTA yang berjauhan diganti satu tombol hitam “Lihat semua desain” atau “Lihat semua motif” sesuai pilihan. Ringkasan koleksi berada di sisi kiri pada desktop dan di atas tombol lebar penuh pada HP.
- Section Bahan & Ukuran serta tautan #bahan di landing dihapus. Halaman Material/Size Chart dan navigasi globalnya tetap tersedia. Studio detail, hero, penawaran dan alur pemesanan tetap.
- Aset, font dan data produksi tidak berubah; tidak ada gambar atau metrik baru.

QA: tujuh lebar layar 320/360/390/768/1024/1440/1920, switch kedua koleksi, keyboard, next carousel, URL CTA, label gambar motif, penghapusan blok lama, tanpa overflow/error JavaScript, serta akses Material/Size Chart dan saran 55 cm. Build, TypeScript, lint (0 error; 6 warning existing), format, diff dan integritas paket diperiksa. Bukti lokal /workspace/outputs/insafi-collection-cleanup.
