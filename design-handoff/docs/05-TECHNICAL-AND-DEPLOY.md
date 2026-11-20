# Implementasi teknis dan handover

## Existing-first
Jangan mengunci framework baru jika repo existing sehat. Ikuti router, styling dan package manager yang ada; jangan mencampur npm/pnpm/yarn lockfile. Jaga integration/data/schema existing.
Jika fresh project: React+TypeScript+Vite dan router cukup untuk frontend marketing ini. Tentukan versi kompatibel saat setup, ikuti official documentation, commit lockfile. Node runtime sesuaikan engine proyek.
Jika existing app SSR/static seperti Next, pertahankan. Pastikan deploy SPA punya route fallback; static multi-page punya output routing benar.

## Struktur konseptual
src/pages berisi8 halaman; components shared/layout/ui; features catalogue/materials/size/contact/portfolio; data/schema; styles/tokens; lib whatsapp/storage/urls.
Modul implementation-kit adalah pure functions dasar, bukan aplikasi selesai. Adaptasi ke project; tidak perlu backend hanya demi formWA dan favorit.
Jika API existing untuk katalog sudah ada, gunakan adapter, jangan menghapusnya dan mengganti seluruh record dengan fixture.

## SEO dan performa
Title/meta unik, canonical sesuai domain actual, sitemap/robots, OG asli. Jangan menandai review/rating schema tanpa data valid.
Optimalkan foto per penggunaan. Native sizes/aspect ratio mengurangi layout shift. Hero eager/preload seperlunya, gallery lazy. Load font berlisensi lokal jika ada, fallback stabil.
Jangan embed fullpage references sebagai aset halaman produksi; mereka berat dan bukan media UI.
Redirect alamat lama yang berubah secara spesifik. Jangan redirect semua path lama keHome tanpa mapping.

## Build dan pengujian
Pakai scripts repo: typecheck/test/build sesuai kebutuhan. Tes fitur penting: favorites persistence, WA payload, input ukuran, state material, route refresh, filters, mobile nav, FAQ/lightboxkeyboard. Jangan menulis tes yang hanya mengulang className.
Paket saat ini hanya menguji pure modules dan integritas file, bukan visual browser. Codex tetap wajib mengecek website hasil implementasi.
Catat hasil nyata dan keterbatasan tool.

## Deployment
Target hosting/domain insafisports.com mengikuti konfigurasi pemilik, bukan otomatis Sites/cloudprovider baru.
Preview/build boleh disiapkan. Publish, menggantiDNS/domain, menimpa liveproduction atau menghapus data tidak termasuk instruksi paket ini.
Handover: instructions run/build/preview, dependency lockfile, environment-variable template tanpa secret, route fallback/redirect config sesuai hosting, checklist approved data, screenshot8 route dan hasilchecks.

