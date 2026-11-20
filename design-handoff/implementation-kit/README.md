# Modul dasar yang siap diadaptasi
Berkas ini bukan aplikasi frontend lengkap. Mereka tidak merender delapan halaman.
- design-tokens.css: token awal, sesuaikan proporsi melalui PNG.
- whatsapp.mjs: payload dan URL composer, validasi jumlah, deduplikasi produk, URL publik same-origin.
- favorites.mjs: store persisten dengan fallback memory dan subscription.
- size-guide.mjs: input lebar, approval gate data, exact/between/outside-range.
- catalogue.mjs: filter katalog/portfolio dan pemilihan material yang konsisten.

Contoh integrasi:
```js
import { contactMessage, whatsappUrl } from "./whatsapp.mjs";
const message = contactMessage(formState, { minimum: config.minimumOrder.value });
const href = whatsappUrl(config.whatsapp.value, message);
// Render <a href={href}> sebagai aksi eksplisit pengguna. Tidak auto-send.
```
Uji dengan node --test scripts/core.test.mjs dari root paket.
Dukungan long-message UI, modal/focus, carousel, routing, keyboard dan rendering harus diimplementasikan Codex mengikuti functional spec.
Jangan menganggap modul dasar memenuhi acceptance seluruh website.

