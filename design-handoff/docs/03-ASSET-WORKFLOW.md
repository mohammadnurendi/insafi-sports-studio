# Aset dan batas fidelity

## Yang dibundel

UPDATE: aset model hero navy dari user tersedia di assets/hero/insafi-hero-model.png, bukan sekadar foto dalam mockup. Baca docs/07-HERO-MODEL-UPDATE.md.
Delapan PNG final asli di references/final dengan hash. File tersebut adalah mockup visual, bukan aset foto layer terpisah. Tidak ada original logo vector, font file atau standalone hero4K yang diklaim ikut paket.

## Urutan pengerjaan
1. Inventaris aset repository dan user. Cocokkan terhadap ASSET-INVENTORY.csv.
2. Untuk foto/produk yang sama, pakai original valid; simpan source/provenance dan alt.
3. Jika hanya PNG final ada, isolasi area fotografis yang memang layak melalui workflow image editor. Ini menghasilkan crop/rekonstruksi, bukan foto original. Jangan crop teks/tombol agar UI dibuat raster.
4. Catat exact-match/approximate/missing, width/height asli dan maximum usable size. Jangan upscale tanpa menyebut batas.
5. Susun responsive sources WebP/AVIF bila tool tersedia dan hasil tetap layak; gunakan PNG/JPEG bila tidak. Jangan ubah warna/produk seenaknya.
6. Foto hero Home paling kritis, lalu kategori, featured, material tekstur, portfolio. Jangan menunggu seluruh50 foto sebelum membangun layout dan state.
7. Ganti media melalui manifest, bukan edit JSX di puluhan tempat.

## Folder aplikasi yang disarankan
public/assets/brand; heroes; home; catalogue/front; catalogue/back; materials; collars; portfolio; about.
Nama kebab-case, kode produk stabil. Referensi dokumentasi jangan disalin semua ke public production.

## Asset manifest aplikasi
Setiap record: id, path, source, sourceType(original/crop/concept), status(approved/placeholder/missing), width, height, alt, focalPoint.
Crop hero tetap memperhatikan face/jersey/negative-space, bukan center-crop otomatis.
Jangan mengarang foto belakang produk yang sebenarnya tidak ada. Jangan menyebut model generatif sebagai staf/pelanggan aktual.
Jika logo official belum tersedia, catat approximation dan buat replacement slot; jangan mengaku logo PNG mockup sebagai vektor resmi.

