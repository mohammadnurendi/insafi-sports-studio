# Workflow implementasi lengkap

## Fase 0 — Audit dan checkpoint
Baca AGENTS repository, status Git, package/lockfile, struktur router, styling, direktori media, deployment config, data/kontak dan link lama. Jangan mengeluarkan isi .env ke log.
Tentukan apakah existing source bisa dipakai. Prioritas mempertahankan stack dan backend, merombak UI. Jika tidak ada source, inisialisasi aplikasi baru di folder project terpisah; React/TypeScript/Vite adalah fallback, bukan syarat migrasi.
Output: ringkasan audit, route map, daftar aset yang tersedia, progress file. Tidak berhenti untuk persetujuan desain lagi.

## Fase 1 — Membaca referensi
Buka 01 sampai 08. Bedakan layout desktop dalam PNG dan ukuran file raster: source Home 724px bukan berarti website harus sempit 724px pada desktop.
Ukur rasio elemen dan section pada lebar sumber. Catat batas section sebagai persentase tinggi, container, grid, alignment, ruang kosong dan crop foto. Jangan memakai satu nilai section-height global untuk semua halaman.
Bandingkan header/footer antar PNG, ambil pola konsisten. Preview referensi dengan review.html.
Output: section map dan catatan proporsi. Ketidakjelasan kecil diselesaikan dengan final PNG milik halaman itu.

## Fase 2 — Media dan data
Cocokkan data/ASSET-INVENTORY.csv dengan berkas nyata. Cek metadata/dimensi dan provenance sebelum memakainya sebagai aset final.
Jika foto asli tersedia di repo, prioritaskan yang sama dengan konsep. Jika hanya mockup PNG tersedia, pisahkan foto dari UI dengan workflow aset yang layak, catat bahwa ini crop atau rekonstruksi. Jangan menggunakan satu PNG halaman sebagai background website.
Logo resmi gunakan aset valid yang ada; jika belum ada, siapkan slot dan catat logo approximation secara internal. Jangan mengarang file logo asli.
Katalog, material, size chart dan collar options disimpan sebagai data yang dapat diubah. Seed mockup ditandai development.
Output: inventaris media, data registry, replacement mapping.

## Fase 3 — Fondasi
Buat shell, route, Header, mobile nav, Footer, FloatingWhatsApp, Container, Button, SectionTitle, PhotoHero, Modal, Accordion. Jangan menjadikan semua section kartu.
Pasang font lokal legal jika ada. Cari font paling dekat untuk display lebar, display condensed khusus hero Home, dan body; cek visual, jangan asal memakai satu font.
Bangun token dan breakpoint. Server-side/static rendering dipertahankan jika sudah dipakai repo.
Output: semua route dapat dibuka dan shell konsisten; belum klaim halaman selesai.

## Fase 4 — Home
Implementasi native DOM; cocokkan hero/model/crop, enam panel kategori, featured products, facts, accordion, tumpukan kartu, CTA footer. Lihat spec Home. Verifikasi desktop pada lebar724px (rasio sumber) dan1440px (layout desktop luas);724 tidak otomatis berarti gunakan mobile layout untuk perbandingan sumber, sediakan viewport desktop test terkontrol jika diperlukan.
Buat versi HP terpisah secara responsive, tidak meregangkan desktop screenshot.
Output: Home yang cocok secara visual dan semua navigasi bisa diklik. Lanjut tanpa menunggu approval baru.

## Fase 5 — Katalog
Data-first grid, filter tiga tab, detail depan/belakang, save/favorites localStorage, selection bar, format WhatsApp lengkap. Uji nol/satu/banyak pilihan, pergantian tab, reload, localStorage rusak, gambar belakang hilang, url valid.
Featured carousel memakai data lokal, bukan Shopee. Jangan menduplikasi item palsu demi memenuhi jumlah.
Output: browsing → pilih → kirim WA benar-benar bisa dicoba.

## Fase 6 — Material dan Size Chart
Material empat kelas, selection state, tekstur, thumbnail aktif, detail dan chat kontekstual. Update selected material secara atomik agar detail tidak tertukar.
Ukuran harus menggunakan data approved. Fixture referensi boleh di dev, tidak dirilis otomatis. Input kosong/tidak valid/di luar rentang harus punya hasil jelas, jangan memaksa size terbesar sebagai rekomendasi.
Kerah dipilih berdasarkan kode data; filter dan harga hanya jika valid.
Output: state selector dan ukuran konsisten, keyboard dan sentuh berfungsi.

## Fase 7 — Order, Portfolio, About
How to Order: delapan langkah + FAQ, tak ada nominal Herya.
Portfolio: tiga kolom masonry, filter asli, lightbox, Instagram CTA. Tidak ada blok mockup-to-field.
About: layout hitam/terang, facts layanan, story, layanan, visi, values, CTA. Tidak menyalin sejarah/ratings Herya.
Output: ketiga halaman selesai dan sesuai referensi.

## Fase 8 — Contact
Message builder mempertahankan topic/name/team/qty, preview dan tautan WA selalu berasal dari state yang sama. Submit membuka composer, tidak mengirim otomatis. Lokasi hanya Bandung hingga alamat dikonfirmasi. Jangan membuat Google Maps pin palsu.
Output: pesan dapat diverifikasi sebelum dikirim.

## Fase 9 — Responsive dan aksesibilitas
Cek360,390,768,1024,1440px. Semua halaman tanpa overflow horizontal; marquee dibatasi container. Bantu mobile: heading skalabel, carousel swipe, grid2 kolom bila cukup, filter wrap, section2 kolom jadi1, tabel dapat dibaca tanpa font kecil.
Tab/focus/escape, label input, dialog focus return, kontras, tap target, alt, reduced-motion. Jangan marquee autoplay tanpa pause/reduced-motion.
Output: checklist QA per viewport dengan hasil nyata.

## Fase 10 — Visual QA
Ambil screenshot pada width yang sama dengan referensi, di font loaded dan media loaded. Cocokkan section per section terlebih dahulu, bukan sekadar whole-page score.
Gunakan review.html untuk overlay screenshot aktual. Prioritas mismatch: komposisi, ukuran hero, crop, alignment, grid, font, gap, color, baru detail.
Jika font/foto original belum ada, catat batas fidelity secara spesifik. Jangan menulis '100% persis' berdasarkan perkiraan.
Output: screenshot delapan halaman, review notes dan mismatch yang tersisa.

## Fase 11 — Build dan handover
Jalankan build/check sesuai repo, meaningful integration checks, link/media checks dan verify no forbidden blocks. Tidak lint tambahan jika tidak diperlukan repo.
Ringkas pemeriksaan dan failures yang tersisa, instruksi dev/build/preview, asset replacement locations. Sediakan build/preview siap review.
Deployment memakai hosting existing sebagai langkah terpisah; tidak mengubah DNS/domain atau publish sendiri.

