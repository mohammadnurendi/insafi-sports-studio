# Review pengisian tabel ukuran

Data mengikuti panduan yang dikirim user dan konfirmasi eksplisit baris anak 2XL = 47 × 64 cm. Semua 12 baris Dewasa/Anak dicocokkan terhadap angka sumber pada tampilan browser. Catatan sumber ada di `docs/11-CONFIRMED-SIZE-CHART.md`.

- Build produksi dan TypeScript: lulus.
- Lint: nol error, enam peringatan Fast Refresh UI existing.
- Route `/size-chart`: HTTP 200.
- Dua tabel, masing-masing enam baris dan tiga kolom, caption satuan cm dan toleransi ±1–2 cm: sesuai.
- Tombol Dewasa/Anak, input lebar koma desimal, penolakan input negatif, dan pesan WhatsApp sesuai kelompok ukuran: lulus. Tidak ada pesan dikirim.
- Sepuluh pemeriksaan viewport (dua kelompok × 360, 390, 768, 1024, 1440 px): tabel muat dalam panel dan tidak ada overflow horizontal halaman.
- Nol error JavaScript browser. Empat screenshot review ada di `screenshots/confirmed-size-chart/`; hasil angka dan viewport ada di `SIZE-CHART-BROWSER-RESULTS.json`.

Hero, model Home, komposisi foto, font, dan layout di luar caption tabel tidak diubah pada revisi data ini. Angka lingkar dada dan ukuran yang tidak ada pada panduan tidak disimpulkan dari mockup lama.
