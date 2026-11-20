# Size Chart

Route: `/size-chart`  
Acuan utama: `references/final/04-size-chart.png`

Buka PNG sebelum coding. Gambar final mengunci komposisi; spesifikasi berikut menjelaskan bagian pentingnya.

## Urutan section

1. Navbar dengan Size Chart aktif.
2. Hero baju charcoal gantung; SIZE GUIDE dan PANDUAN UKURAN.
3. Section utama HITAM: CARI UKURAN YANG PAS. Kiri panel tabel delapan baris, toggle Dewasa/Anak dan input lebar. Kanan panduan jersey abu dengan panah L horizontal dan P vertikal.
4. Section kerah OFF-WHITE: poster tipe kerah di kiri; heading KERAHNYA MAU DIPAKAI BUAT APA? kanan; filter, tombol tipe dan CTA.
5. CTA hitam BUTUH BANTUAN SOAL UKURAN? lalu footer.

## Fungsi dan responsive

Tabel hanya memakai data approved pada production. Fixture boleh untuk dev. Input kosong, invalid, desimal, antara ukuran dan luar rentang dibedakan. Filter/pilih kerah dan chat kontekstual. HP tetap menjaga keterbacaan tabel dan diagram.

## Jangan muncul kembali

Data ukuran mockup dianggap standar produksi; tarif kerah Herya; rekomendasi pasti untuk input di luar rentang; Shopee.

## Penerimaan visual

- [ ] Urutan section dan batas dark/light cocok.
- [ ] Hero, crop foto, ukuran headline dan line breaks dibandingkan.
- [ ] Container, grid, gap, active state dan footer konsisten.
- [ ] Konten berupa DOM, link dan tombol nyata.
- [ ] Screenshot pada lebar referensi dan viewport 390/1440 diperiksa.
- [ ] Batas aset dan data yang belum approved dicatat.
