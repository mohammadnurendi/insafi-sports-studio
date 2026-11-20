# Update final — model hero Home

Tanggal: 20 November 2026. Versi paket: 1.1.0.

User menambahkan PNG model jersey navy bermotif kontur, kerah putih, sebagai orang/model utama hero Home. Instruksi terbaru ini mengungguli foto model jersey cokelat pada PNG referensi Home.

## Berkas yang benar-benar disertakan

- Aset: `assets/hero/insafi-hero-model.png`.
- Dimensi: 1024 × 1536; RGBA dengan alpha/transparansi.
- Sumber: berkas yang diunggah user, disalin byte-for-byte. Tidak diedit atau di-generate ulang.
- Detail identitas dan hash: `data/provided-assets.json`.
- Target aplikasi: `public/assets/heroes/insafi-hero-model.png`, atau jalur setara menurut stack existing.

## Implementasi

1. Gunakan aset yang disertakan, jangan ambil model cokelat dari screenshot dan jangan menggambar ulang orangnya.
2. Pertahankan wajah, rambut, pose, proporsi badan, desain jersey, logo, dan warna navy/putih/lime.
3. Tempatkan sebagai foto cutout besar pada kanan hero, menyatu dengan background gelap melalui alpha PNG. Jangan tambahkan kotak hitam di belakang gambar.
4. Hero tetap memakai headline IDENTITAS TIM. KUALITAS INSAFI. di kiri, dengan INSAFI lime; subteks dan dua CTA tetap.
5. Jaga kepala dan rambut tidak terpotong; bagian badan bawah boleh mengikuti crop section sebagaimana komposisi hero.
6. Tidak ada thumbnail/inset foto baju di bawah teks. Jangan memasang foto model lama dan baru bersamaan.
7. Komposisi mobile diatur responsive; jangan meratakan atau meregangkan model. Nilai object-position harus ditinjau di browser.
8. Tetap gunakan gambar asli ber-alpha; optimasi format opsional hanya jika transparansi dan detail tetap baik.

File CSS contoh adalah starting point, bukan pengganti review visual.

## Batas perubahan

Foto model saja berubah. Navbar, warna, typography, section Home lain dan tujuh halaman lain tetap mengikuti delapan PNG final. PNG referensi lama dipertahankan tanpa retouch sebagai catatan desain; bagian model hero memakai override ini saat QA.
Tidak perlu menunggu render ulang full-page untuk mulai implementasi.

## QA

- [ ] Gambar yang dipakai sama dengan hash aset user.
- [ ] Transparansi berfungsi pada background hero gelap.
- [ ] Tidak ada model cokelat tertinggal atau gambar duplikat.
- [ ] Kepala, pose dan warna jersey tidak berubah.
- [ ] Teks dan tombol dapat dibaca dan diklik.
- [ ] Desktop dan HP tidak overflow.

