// Last-resort HTML when the app itself cannot render. No backend details, no external resources.
export function renderErrorPage(status: 500 | 503 = 500): string {
  const [title, text] =
    status === 503
      ? ["Website sedang dipelihara", "Konten website belum bisa dimuat. Coba lagi dalam beberapa menit."]
      : ["Halaman gagal dimuat", "Terjadi kesalahan di sisi kami. Coba muat ulang atau kembali ke beranda."];
  return `<!doctype html>
<html lang="id">
  <head>
    <meta charset="utf-8" />
    <title>${title} — Insafi Sports</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <style>
      body { font: 15px/1.5 system-ui, -apple-system, sans-serif; background: #fafafa; color: #111; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 28rem; width: 100%; text-align: center; padding: 2rem; }
      h1 { font-size: 1.25rem; margin: 0 0 0.5rem; }
      p { color: #4b5563; margin: 0 0 1.5rem; }
      .actions { display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap; }
      a { padding: 0.5rem 1rem; border-radius: 0.375rem; font: inherit; text-decoration: none; border: 1px solid transparent; }
      .primary { background: #111; color: #fff; }
      .secondary { background: #fff; color: #111; border-color: #d1d5db; }
    </style>
  </head>
  <body>
    <main class="card">
      <h1>${title}</h1>
      <p>${text}</p>
      <div class="actions">
        <a class="primary" href="">Coba lagi</a>
        <a class="secondary" href="/">Ke beranda</a>
      </div>
    </main>
  </body>
</html>`;
}
