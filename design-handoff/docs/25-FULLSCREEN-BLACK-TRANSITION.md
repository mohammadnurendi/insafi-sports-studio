# Transisi hitam polos seluruh viewport

22 November 2026. User meminta background transisi pada screenshot menjadi hitam penuh karena terpotong pada HP.

- Latar diganti solid #080909; tiga panel, garis vertikal dan gradien dihapus.
- Cover/uncover memakai fade opacity pada satu bidang fixed inset 0, width/height 100%, min-height 100dvh. Bidang tidak lagi digeser vertikal sehingga tidak memperlihatkan potongan horizontal saat bergerak.
- Signature Insafi dan aksen lime dipertahankan. Font responsif serta padding safe-area memberi ruang pada HP portrait/landscape.
- Durasi, navigasi, reduced motion, hero dan desain halaman tetap.

Pemeriksaan browser pada 320×700, 390×844, 740×360, 768×1000, 1440×900 dan 1920×1080: bidang hitam menutup viewport, signature berada di dalam layar, panel lama tidak ada, navigasi selesai dan Back tidak meninggalkan overlay. Bukti lokal di /workspace/outputs/insafi-black-transition. Build, TypeScript dan lint diperiksa sebelum publikasi.
