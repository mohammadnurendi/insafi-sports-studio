# Kebutuhan fungsional

## Global
Setiap route punya title/meta/H1 tunggal, nav active, link nyata. Menu HP punya toggle, aria-expanded, fokus, escape dan penutupan sesudah pindah route. Footer/kontak sama di semua halaman. Floating WA tidak menutup submit atau mobile safe area.
Carousel menyediakan prev/next, keyboard dan swipe; clamp/loop dinyatakan, controls disabled bila tidak ada item. Tidak dead CTA.

## Katalog
Tiga kategori sumber: desain, motif, set. Filter kategori dan load more berjalan dari data, bukan mengganti judul saja.
Hati toggle menyimpan product ID dalam localStorage, tahan reload, update jumlah pilihan. Migrasi/sanitasi ID yang tidak lagi ada. Satu pilihan maksimal sekali, urutan stabil.
Detail depan/belakang tidak hover-only: tap/keyboard tersedia. Kalau belakang kosong, sembunyikan toggle belakang dengan penjelasan ringkas; tidak broken image.
Selection bar hanya berisi item tersimpan. Hapus satu/hapus semua. WhatsApp memuat code, name, absolute public link dan jumlah pilihan. Jangan menambahkan harga yang belum valid. Zero selection: arahkan chat konsultasi biasa atau disable Kirim pilihan dengan helper.
Jika pesan terlalu panjang untuk satu URL, sediakan salin pesan/pembagian batch yang jelas; jangan silent truncate.

## Material
Empat kelas: Reguler, Premium, Top Tier, Microcool/Ultracool. Selected tier menentukan daftar fabrics, selected fabric, foto, detail dan WA bersama-sama.
Thumbnail aktif jelas; main foto bisa diperbesar dengan dialog accessible. Zoom desktop harus punya alternatif tap.
Data gramasi/harga/quick-dry/finish hanya dari sumber approved. Unknown jangan0gsm atau gratis.

## Ukuran dan kerah
Toggle Dewasa/Anak memakai tabel berbeda bila data tersedia. Jangan menyalin dewasa untuk mengisi anak.
Input numeric cm, dukung koma desimal, blank = belum ada rekomendasi, negatif/nonnumeric = invalid. Di luar rentang = konsultasi, jangan menyimpulkan ukuran pasti. Angka pada PNG fixture belum berarti standar Insafi.
Rekomendasi membandingkan lebar jersey acuan, bukan tinggi/berat badan. Jika antara dua ukuran, sebutkan dua ukuran terdekat; jangan menjamin fit.
Tampilkan deskripsi L=lebar ketiak-ke-ketiak, P=panjang bahu ke ujung. Pilihan kerah berdasarkan kode tersedia, filter benar, price only when approved. Kontak membawa pilihan ukuran/kerah.

## How to Order
8 langkah mengikuti spec. FAQ accessible buttons, aria-expanded dan panel. Nominal DP, deposit, production time diambil data bukan contoh Herya.

## Portfolio
Filter kategori All/On Field/Detail/Newest memakai tag/date data. Load more nyata. Lightbox bisa next/prev, escape, fokus terkunci dan kembali ke pemicu. Jangan CSS columns jika urutan keyboard jadi membingungkan; pilihan masonry boleh grid atau columns dengan urutan yang sadar dan diuji.
Jangan mengklaim generative placeholder sebagai foto pelanggan asli.

## Contact
Topic chips single-select. Name/team optional untuk draf; qty integer minimal mengikuti MOQ bila approved; state browser dan submitted payload sama.
Preview tidak mengirim data ke server. Klik CTA membuka wa.me composer dengan encodeURIComponent, tidak send otomatis. Text/number disusun dari data, bukan string JS injection/innerHTML.
Konfigurasi WhatsApp digits6289654269940, handle insafisports; verifikasi ulang sebelum launch. URL profil/link sederhana, jangan embed data pribadi ke analytics.
Lokasi Bandung saja jika alamat belum valid. Tidak map pin/alamat jalan palsu. Katalog/Material/Size Guide cards adalah internal links, bukan fake social/email.

## Error/loading/persistence
Gambar punya width/height/aspect-ratio, loading policy tepat, alt dan fallback lokal sesuai desain. Hero prioritas, gallery lazy. Fallback tidak mengubah seluruh grid tinggi.
State localStorage rusak/disabled tidak merusak halaman. Tidak network request untuk menyimpan favorit.
Seluruh UI dapat dipakai tanpa mouse; modal fokus, table headings, links names, controls labels.

