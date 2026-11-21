# Hasil validasi remake

Review lanjutan foto produk dan alignment tersedia pada [PRODUCT-PHOTO-REVIEW.md](PRODUCT-PHOTO-REVIEW.md). Catatan di bawah merekam baseline remake PR #3. Hasil browser terbaru sudah diperbarui pada `BROWSER-RESULTS.json`.

21 November 2026, branch `feat/sharp-assets-remake`.

| Pemeriksaan                                        | Hasil                                                                                                          |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `npm run build`                                    | Lulus, output client, SSR, dan Vercel terbentuk.                                                               |
| `npx tsc --noEmit`                                 | Lulus tanpa error.                                                                                             |
| `npm run lint`                                     | Lulus tanpa error, enam warning Fast Refresh pada komponen UI existing.                                        |
| `node --test design-handoff/scripts/core.test.mjs` | 10 pengujian lulus.                                                                                            |
| `python design-handoff/scripts/verify_package.py`  | Lulus untuk delapan referensi, hash, route, JSON, spesifikasi, dan berkas paket.                               |
| Browser Chromium lokal                             | Delapan route HTTP 200, satu H1 per halaman, tanpa gambar hilang, error JavaScript, atau background crop lama. |
| Responsive                                         | 40 kombinasi delapan route dengan lebar 360, 390, 768, 1024, 1440 piksel. Tidak ada overflow horizontal.       |
| Visual                                             | 24 screenshot, masing-masing halaman pada lebar PNG asli, desktop 1440, dan ponsel 390.                        |
| Aset                                               | 54 WebP standalone, dimensi dan SHA-256 dicatat dalam `data/GENERATED-ASSETS.json`. 49 crop PNG lama dihapus.  |

Sepuluh kelompok interaksi lulus, meliputi favorit persisten dan storage rusak, penghapusan pilihan satu per satu, fokus modal, filter katalog dan detail, deep link desain/set, reset kelas material dan zoom, input ukuran valid/tidak valid/anak/kerah, kesesuaian preview pesan dengan payload WhatsApp, carousel dan stack melalui keyboard, filter/lightbox portofolio, serta fokus/Escape navigasi mobile. Tautan WhatsApp dicegat untuk memeriksa pesan; pengujian tidak mengirim pesan keluar.

Ringkasan browser tersedia pada `BROWSER-RESULTS.json`. Screenshot tersedia pada `screenshots/`. Pengujian interaksi dilakukan terhadap server development lokal; hasil deployment produksi diperiksa melalui status Vercel dan URL publik setelah merge.

SHA-256 hero navy pada handoff dan aplikasi sama, `8cd123d2868c96dacd09be06ccb4fc7f240f53dd48e6f13304e86ab0221e10d8`. Delapan referensi PNG tidak diubah. Angka size chart belum disahkan dan tetap tidak dipublikasikan sebagai kebijakan produksi.
