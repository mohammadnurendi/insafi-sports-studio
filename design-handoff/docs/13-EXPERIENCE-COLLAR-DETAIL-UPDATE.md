# Transisi, mobile, kerah, dan detail jersey

Revisi berdasarkan permintaan langsung user setelah variasi hero selesai.

## Navigasi dan mobile

- Tautan internal memakai router tanpa reload dokumen. URL, tombol Back/Forward, query foto/bahan, dan anchor tetap digunakan. Tautan eksternal dan klik dengan modifier tetap mengikuti perilaku browser.
- Gambar hero disiapkan saat hover, fokus, atau sentuh; klik menunggu decode sampai 800 ms dengan indikator tipis. Perpindahan memakai fade dan pergeseran vertikal 8 px melalui View Transitions, dengan fallback navigasi biasa.
- Section di bawah viewport muncul perlahan saat masuk layar. Konten tetap terlihat tanpa JavaScript dan pada reduced motion. Tidak ada pengambilalihan scroll, parallax berat, atau blur yang mengaburkan teks.
- Target sentuh, font input mobile, menu pada landscape, ruang aman WhatsApp, dan tautan preview diperbaiki. Menu bisa ditutup melalui Escape atau tap di luar.

## Pilihan bahan: hasil audit sumber

File original upload inline tidak membawa nama dagang yang dapat dibaca dari filesystem. Berkas yang tersedia adalah ekspor remake sebelumnya, dengan nama deskriptif berikut; nama tersebut bukan bukti bahwa kain adalah Milano, Brazil, atau nama dagang lainnya.

| ID lama | Berkas tersedia | Label deskriptif |
| --- | --- | --- |
| texture-05 | fine-knit.webp | Rajutan halus |
| texture-06 | micro-mesh.webp | Pori mikro |
| texture-07 | needle-stripe.webp | Garis memanjang |
| texture-08 | dotted-knit.webp | Pori diagonal |
| texture-09 | square-knit.webp | Rajutan kotak |

`data/ASSET-INVENTORY.csv` juga mencatat foto bernama Milano/Brazil sebagai `missing-standalone`. Karena itu pasangan nama dagang tidak disimpulkan dari foto. `material-textures.ts` menyediakan field `fabricName`, saat ini null untuk kelima foto.

UI menggunakan satu selection, menggantikan dua pilihan yang sebelumnya independen. Klik foto mengubah gambar, judul, caption, status, zoom, dan pesan admin sekaligus. Jika field `fabricName` berisi nama yang telah dikonfirmasi, klik foto otomatis memilih kelas/kain terkait dan sebaliknya. Untuk bahan bernama yang belum mempunyai foto cocok, foto lama dibersihkan dan CTA meminta foto sampel bahan itu. Tidak ada lagi foto Tekstur 05 yang tetap muncul seolah-olah merupakan Milano atau bahan lain.

Semua 17 pilihan bahan existing tetap ada. URL lama `?tekstur=texture-07` tetap berlaku, dan `?bahan=Milano` dapat membuka pilihan nama kain. Nama dagang masing-masing foto masih memerlukan bukti pasangan yang benar.

## Kerah

Acuan terakhir user menggantikan 14 kerah sebelumnya: Classic 1–9 dan Normal 1–16, dengan mockup vektor yang menampilkan area leher/bahu lebih besar. Setiap opsi mempunyai nama, konstruksi binding/rib, bukaan, daun kerah, placket atau resleting yang berbeda. Preview besar, filter berdasarkan bentuk, zoom, dan pesan admin mengikuti pilihan.

Riset mengacu pada:

- TOWA, [model kerah jersey olahraga](https://towamatano.co.id/mengenal-jenis-model-kerah-baju-jersey-olahraga/): round neck, V-neck, kombinasi V, dan polo.
- Pundi Warna Kreasi, [jenis kerah jersey](https://pundiwarnakreasi.com/jenis-kerah-jersey/): konstruksi V-neck, polo, crew neck, mandarin, dan overlap.
- Knitto, [jenis kerah kaos](https://blog.knitto.co.id/jenis-jenis-kerah-kaos/): keluarga polo, mandarin, serta henley.

User kemudian memberikan gambar acuan dan meminta memakai gambar tersebut saja. Nama, kelompok, urutan, dan variasi bukaan pada vektor sekarang mengikuti acuan Classic 1–9 dan Normal 1–16, menggantikan rancangan umum dari riset di atas. Detail produksi tetap dikonfirmasi admin.

## Foto detail

Empat gambar standalone tanpa orang ditambahkan: bordir pada hijau tua, aplikasi simbol navy, patch burgundy, dan finishing jahitan/rib cream. Galeri menjadi 14 foto unik, terdiri dari sepuluh foto existing dan empat konsep baru. Home menampilkan dua preview konsep baru dan satu detail existing, semuanya dapat membuka resolusi penuh.

Asal dan ekspor gambar ada di `data/JERSEY-DETAIL-ASSETS.json`. Hero yang sudah disukai, font, harga mulai Rp70.000, tabel ukuran terkonfirmasi, produk, dan favorit tidak dihapus atau diganti.

## Penyesuaian terakhir user

Gaya halaman dipertahankan dengan lembar thumbnail kerah ringkas dan informasi di samping. Preview besar hanya muncul saat thumbnail diklik; tidak ada preview besar permanen. Klik langsung membuka dialog dan Escape mengembalikan fokus ke pilihan. Diperiksa pada 320, 390, dan 1440 px.
