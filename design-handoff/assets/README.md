# Aset yang sudah tersedia

`hero/insafi-hero-model.png` adalah PNG transparan 1024 × 1536 yang dipilih user untuk hero Home. File disertakan utuh tanpa edit. Gunakan ini sebagai pengganti model jersey cokelat di referensi Home.

Aset lain masih mengikuti `data/ASSET-INVENTORY.csv`. Jangan menganggap seluruh foto standalone atau logo vector telah tersedia hanya karena model hero sudah ditambahkan.

Baca `docs/07-HERO-MODEL-UPDATE.md` dan `data/provided-assets.json`.


## Kerah asli dari user

`Kerah-Jersey-HD-25-Gambar.zip` diterima pada 22 November 2026. Normal 1–16 dan Classic 1–9 tersedia di `public/media/collars/original/`: PNG 1500 × 1500 identik dengan sumber, disertai thumbnail WebP lossless dari kanvas utuh.

Gunakan `src/lib/original-collars.ts` untuk pemetaan halaman Size Chart. Jangan mengaktifkan modul kerah remake yang sudah dibatalkan. Provenance dan hash ada di `data/ORIGINAL-COLLAR-ASSETS.json`; perilaku dan pemeriksaan ada di `docs/19-ORIGINAL-COLLAR-PHOTOS.md` serta `qa/ORIGINAL-COLLAR-REVIEW.md`.

## Foto macro Detail Jersey

Tujuh konsep macro baru tersedia di `public/media/jersey-details/`: patch kotak hem, label leher, obras dalam, sambungan panel, rib, ujung kerah, dan bartack hem. File `.preview.webp` untuk galeri dan `.webp` untuk preview besar. Lihat `data/MACRO-DETAIL-ASSETS.json` dan `docs/20-CLOSEUP-ONLY-GALLERY.md`.

Galeri Detail Jersey hanya memakai close-up; jangan memasukkan foto baju utuh atau set terlipat kembali ke array `productGallery`. Foto produk existing tetap tersedia untuk Katalog dan About Us.
