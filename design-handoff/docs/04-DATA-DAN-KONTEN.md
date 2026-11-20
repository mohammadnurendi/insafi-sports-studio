# Data dan konten sebelum launch

PNG final adalah desain yang disetujui, bukan otomatis pengesahan semua data di dalamnya.
Lihat data/STATUS-DATA.csv. Konfigurasi draft memakai informasi website yang dilihat dalam sesi ini; cek ulang saat produksi.

## Informasi yang dipakai dalam desain
Brand Insafi Sports; kota Bandung; WhatsApp6289654269940; Instagraminsafisports.
Empat kelas bahan: Reguler, Premium, Top Tier, Microcool/Ultracool.
MOQ12 pcs ada di website lama dan mockup; status tetap perlu konfirmasi sebelum rilis.
Tidak ada harga final dalam kit. Jangan mengambil list kompetitor.

## Data contoh yang tidak boleh dirilis diam-diam
Size rows S48x68 dst dari screenshot mockup, bukan standar produksi Insafi.
Pilihan kerah14 tipe juga tampilan konsep, belum daftar ketersediaan.
Foto portfolio generatif bukan pelanggan asli, team member About bukan personel terverifikasi.
Visi/values/copy About adalah draft brand copy yang dirancang, bukan catatan sejarah.

## Kebijakan yang perlu pemilik isi
DP/deposit, estimasi produksi, revisions, garansi, toleransi ukuran, biaya kerah/plus-size, harga, ongkir dan rekening.
Unknown sebagai null di data, bukan0/Gratis/Tanpa batas. UI konsumen bisa mengarahkan Tanya admin, tanpa istilah implementation/debug.
Size guide butuh data approved agar rekomendasi dapat dipakai produksi. Jika belum ada, fungsi dev berjalan memakai fixture, production hanya panduan ukur+konsultasi dengan jelas.

## Content source of truth
data/site.config.json untuk config draft.
data/content.json untuk copy terstruktur.
data/catalogue.example.json untuk skema seed contoh.
data/materials.example.json untuk kelas/fabric; angka teknis null.
data/size-chart.reference-only.json untuk fixture referensi dengan approvedForProduction:false.
data/collars.example.json untuk kode kerah dev.
Codex boleh mengubah format agar cocok stack, status/provenance harus ikut terbawa.

## Kata-kata final penting
Home hero: IDENTITAS TIM. KUALITAS INSAFI.
Footer: Desain. Jahit. Kirim.
Menu urut: Home, Katalog, Material, Size Chart, How to Order, Portofolio, About Us, Contact.
Campuran EN/ID diperbolehkan. Jangan mengubah semua judul jadi Inggris jika PNG final masih Indonesia.

