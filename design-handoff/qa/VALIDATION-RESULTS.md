# Hasil validasi implementasi

20 November 2026 pada branch `feat/design-handoff-site`.

- `python scripts/verify_package.py` lulus. Delapan referensi, hash, route, JSON, dan paket valid.
- `node --test scripts/core.test.mjs` lulus, 10 pengujian modul handoff.
- `npm run build` lulus untuk client, SSR, dan output Vercel.
- `npx tsc --noEmit` lulus setelah regenerasi route tree oleh build.
- `npm run lint` lulus dengan 6 warning Fast Refresh pada komponen UI existing, tanpa error.
- Browser smoke di 1440 dan 390 piksel menghasilkan HTTP 200 dan satu H1 untuk setiap route, tanpa overflow horizontal.
- Pemeriksaan tambahan pada 360, 768, dan 1024 piksel menemukan nol route dengan overflow horizontal.
- Browser interaction check lulus untuk favorit setelah reload, filter katalog, pemilihan kelas material, validasi input ukuran, FAQ, preview pesan, dan navigasi HP.
- Hash SHA-256 model hero di paket dan aplikasi sama, `8cd123d2868c96dacd09be06ccb4fc7f240f53dd48e6f13304e86ab0221e10d8`.

Screenshot ada di `qa/screenshots/`. Pengujian ini memakai server development lokal. Produksi belum dideploy.
