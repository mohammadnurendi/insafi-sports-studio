# Size Chart, kerah asli, dan About Us

## Permintaan terbaru

User meminta gambar jersey pengukuran diperbaiki; ilustrasi kerah lama diganti potongan gambar asli Classic 1–9 dan Normal 1–16 di dalam thumbnail lingkaran; kelompok kerah dipisahkan dan harga dicantumkan. User juga meminta halaman About Us dibuat lebih menarik dan lebih jelas.

## Size Chart

- Gambar jersey pengukuran baru memakai foto konsep jersey navy yang ditata datar, dengan panah L/P dan label native SVG terpisah dari foto. Tanda L berada pada lebar badan di bawah ketiak; P memakai bahu tertinggi dan ujung hem sebagai acuan.
- Tabel dewasa/anak, angka ukuran terkonfirmasi, dan toleransi ±1–2 cm tetap utuh. Ukuran huruf tabel/input diperbaiki untuk layar kecil.
- Harga dari acuan user: Normal/Reguler gratis, Classic tambahan Rp10.000, kancing tambahan Rp2.000. Harga ini adalah tambahan, bukan harga jersey.
- Kelompok Normal/Reguler dan Classic memiliki selection dan pesan admin yang mengikuti pilihan. Ilustrasi generik 14 tipe sebelumnya dihapus dari halaman.

## Kerah asli: status saat PR18

**Pembaruan:** user kemudian mengunggah `Kerah-Jersey-HD-25-Gambar.zip`. Semua 25 gambar asli tersedia dan dipasang pada revisi berikutnya. Lihat `19-ORIGINAL-COLLAR-PHOTOS.md`. Uraian kendala di bawah mencatat kondisi sebelum ZIP diterima.

Gambar inline dapat dibaca secara visual, termasuk lembar lengkap 25 model yang dikirim user, tetapi tidak tersedia sebagai file di `/workspace/attachments`. User telah diminta mengirim PNG/JPG sebagai berkas atau ZIP, atau memberikan tautan unduh.

`src/lib/original-collars.ts` sengaja tidak berisi gambar substitusi. Bentuk kerah tidak digambar ulang dan modul vektor lama yang dibatalkan tidak diaktifkan. `OriginalCollarOptions` menyiapkan thumbnail lingkaran per kelompok dan dialog preview besar untuk crop asli ketika berkas tersedia. Sementara berkas belum ada, UI hanya memberi pilihan kelompok, harga, dan konsultasi model; belum ada 25 thumbnail asli. Jangan menyatakan crop kerah telah selesai.

Setelah sumber diterima: simpan file asli utuh, crop setiap gambar tanpa judul/label tetangga, pertahankan bentuknya, catat bbox/hash sumber, isi 9 Classic dan 16 Normal secara berurutan, lalu periksa dialog/keyboard/mobile. Nama model tetap ditampilkan sebagai teks native di luar lingkaran.

## About Us

- Hero yang baru disetujui tetap dipakai.
- Empat fakta menjadi ringkasan singkat. Intro menjelaskan Insafi sebagai layanan jersey custom dari Bandung, untuk tim olahraga, sekolah, dan komunitas.
- Foto utama menampilkan Forest Pinstripe dan detail jersey original; dua macro menjelaskan bordir dan finishing, tanpa orang.
- Tiga bagian desain, bahan, dan aplikasi logo mempunyai tautan yang jelas. Alur diskusi kebutuhan hingga pemesanan dipadatkan menjadi empat langkah, dengan tautan Harga dan How to Order.
- Tiga pertanyaan singkat memakai accordion native untuk desain, set baju/celana, dan ukuran. Tidak ada sejarah, jumlah pelanggan, tahun berdiri, pabrik, atau metrik yang dikarang.

## Sumber dan validasi

Foto pengukuran: `data/SIZE-MEASUREMENT-ASSET.json`. Foto About Us memakai aset yang sudah tersedia. Font, palet, hero lain, galeri, koleksi INS, ukuran, dan harga mulai tetap dipertahankan. Keterbatasan berkas kerah dicatat di `qa/OPEN-ITEMS.md`.
