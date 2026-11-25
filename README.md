# Insafi Sports — website

Website publik (TanStack Start, target Node). Isi dan harga dibaca dari backend (`backend/`, CMS di `admin/`).
Rencana lengkap dan status tiap tahap: [docs/architecture-plan.md](docs/architecture-plan.md).

## Menjalankan

```powershell
npm install
npm run dev            # pengembangan; Vite mem-proxy /api/public dan /media (foto unggahan) ke API_ORIGIN
npm run build          # -> .output/server/index.mjs
npm run start          # menjalankan hasil build
npm run test:website   # tes website (jalankan `npm run build` dulu: sebagian tes memakai build)
```

Backend harus berjalan (default `http://127.0.0.1:3200`) dan kontennya sudah diterbitkan, kecuali sudah ada salinan
`.cache/content.json` dari jalan sebelumnya.

## Variabel lingkungan (server website)

| Nama | Default | Arti |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Alamat dengar `npm run start`. Biarkan lokal; nginx di depannya. |
| `PORT` | `3000` | Port `npm run start`. |
| `API_ORIGIN` | `http://127.0.0.1:3200` | Origin backend. Hanya dipakai di server, tidak pernah dikirim ke browser. |
| `CONTENT_CACHE_FILE` | `.cache/content.json` | Salinan terakhir konten yang baik (dipakai bila backend mati). Direktori harus bisa ditulis. |

Hanya variabel berawalan `VITE_` yang masuk ke kode browser; website ini tidak memakainya.

## Cara kerja singkat

- Konten diambil server website paling sering sekali per 10 detik (ETag/304), divalidasi, dan disimpan ke disk.
  Konten yang diterbitkan di admin tampil paling lambat ±10 detik di server (ditambah cache browser 60 detik).
- Backend mati: salinan terakhir tetap dipakai. Belum pernah ada salinan: halaman 503 yang jelas.
- Pratinjau draf: tombol "Lihat di website" di admin membuka `?preview=<token>` (berlaku ≤10 menit, `noindex`, `no-store`).
- Kalkulator internal `/kalkulator` (tidak ditautkan, `noindex`) membaca harga dari `/kalkulator/harga.json`.
- Semua teks CMS dirender sebagai teks biasa, tidak pernah sebagai HTML.

Proyek ini terhubung ke Lovable: jangan menulis ulang riwayat git yang sudah di-push (lihat `AGENTS.md`).
