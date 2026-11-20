# Aturan task Insafi Sports

## UPDATE TERBARU — model hero Home dari user

Gunakan `assets/hero/insafi-hero-model.png` sebagai model utama hero Home. File PNG transparan berukuran 1024 × 1536 disertakan utuh, tanpa edit atau kompresi ulang.
Keputusan ini MENGGANTIKAN foto/model jersey cokelat pada `references/final/01-home.png`, hanya untuk model hero. Layout, headline, CTA, background gelap dan seluruh section lain tetap mengikuti PNG final. Jangan generate ulang wajah, pose, logo atau desain jersey.
Baca `docs/07-HERO-MODEL-UPDATE.md`. Semua instruksi lama soal model cokelat sudah diganti; delapan PNG referensi dipertahankan sebagai catatan desain.

Baca README, docs, page specs, dan delapan referensi PNG sebelum mengubah desain.
User mengizinkan perombakan tampilan website sesuai PNG FINAL; tidak mengizinkan penghapusan pesanan/data pelanggan, credentials, domain, atau history Git.

## Prioritas
1. Koreksi eksplisit user yang tercatat di docs.
2. PNG FINAL halaman bersangkutan di references/final.
3. Blueprint halaman dan functional requirements.
4. Pola teknis repository existing.
Herya hanya referensi historis. Jangan membuka ulang Herya lalu menimpa keputusan final. Tidak ada PNG draft di paket ini.

## Cara kerja
- Audit stack dan pekerjaan user dahulu; pertahankan perubahan user. Buat branch lokal/checkpoint jika repository mendukung; jangan reset/force push.
- Desain boleh dirombak total, stack/backend yang sehat tidak perlu diganti.
- Implementasi semua delapan halaman dan fitur yang diminta, bukan landing page tunggal.
- Jangan berhenti setelah rencana. Lanjutkan coding, preview, perbaikan, dan pemeriksaan sampai task dalam scope selesai.
- Tidak perlu menunggu persetujuan desain per section. Tunjukkan hasil konkret; mintalah informasi hanya jika benar-benar memblokir.
- Saat ada blocker aset/data, kerjakan bagian independen, catat jelas di qa/OPEN-ITEMS.md.
- Baca progress sebelum melanjutkan sesi; jangan mulai desain lagi.
- Jalankan pemeriksaan yang relevan; catat apa yang benar-benar dijalankan.
- Jangan menambah database, auth, cart checkout, payment gateway, CMS atau AI chat tanpa kebutuhan yang disetujui.
- Deployment produksi/domain bukan bagian otomatis dari kit; sediakan preview/build dan langkah deploy untuk hosting existing.

## Larangan desain
Jangan redesign, ganti palette, mengganti hero model Home, mengurangi enam kategori Home menjadi empat, mengganti masonry Portfolio dengan grid kartu seragam, atau mengubah stack kartu Home menjadi timeline.
Tidak boleh website berupa satu screenshot, teks diraster, seluruh UI memakai crop, iframe Herya, atau hotlink aset Herya.
Tidak ada Shopee di halaman mana pun.
Tidak ada blok Home video produksi, Baru Keluar dari Workshop, Dipercaya Oleh.
Tidak ada blok Portfolio Dari Mockup ke Lapangan.
Tidak ada foto kecil detail baju di bawah headline hero Home.
Jangan tambah popup, fake metrics, logo pelanggan fiktif atau klaim pabrik sendiri.
Arrows kecil pada tombol dipertahankan jika ada pada PNG final; bukan alasan merancang ulang.

## Data dan aset
Jangan menyajikan angka size chart mockup, 14 kerah, gramasi, deposit, DP, garansi, gratis desain, lead time atau klaim pelanggan sebagai kebijakan final tanpa data yang dikonfirmasi.
State contoh hanya untuk development dan ditandai di data, bukan banner teknis di UI konsumen.
Foto generatif dalam PNG adalah mockup konsep. Catat asal dan status, ganti dengan aset Insafi asli ketika tersedia.
Rekonstruksi/crop hanya bagian fotografis yang layak, bukan teks/tombol/navbar satu gambar. Jangan mengaku memiliki file foto original apabila yang ada hanya crop screenshot.

## Definition of done
Semua route ada, mobile/desktop rapi, fungsi dapat dicoba, link benar, build berjalan, data tidak dikarang, dan review visual per halaman diselesaikan atau blocker spesifik dicatat.

