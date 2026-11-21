const techniques = [
  {
    id: "bordir",
    name: "Bordir",
    texture: "Tekstur benang",
    text: "Logo dibentuk dengan jahitan benang. Ukuran dan kepadatan bordir perlu disesuaikan dengan kain jersey.",
  },
  {
    id: "dtf",
    name: "DTF",
    texture: "Lapisan di permukaan",
    text: "Desain dicetak pada film, lalu dipindahkan ke kain menggunakan panas dan tekanan. Bisa memuat logo dengan banyak warna.",
  },
  {
    id: "sublimasi",
    name: "Sublimasi",
    texture: "Warna menyatu dengan serat",
    text: "Tinta mewarnai serat polyester. Digunakan untuk motif, warna, nama, dan nomor yang menjadi bagian dari desain jersey.",
  },
  {
    id: "patch",
    name: "Patch / emblem",
    texture: "Lencana terpisah",
    text: "Logo dibuat sebagai lencana tersendiri, lalu dijahit atau diaplikasikan dengan panas sesuai jenis patch dan bahan.",
  },
  {
    id: "3d",
    name: "Logo 3D",
    texture: "Efek timbul",
    text: "Memberi dimensi pada identitas tim. Bahan, ketebalan, dan cara aplikasinya disesuaikan dengan bentuk logo serta jersey.",
  },
];

export function LogoGuide() {
  return (
    <section className="logo-guide" id="aplikasi-logo" aria-labelledby="logo-guide-title">
      <div className="container">
        <div className="overview-head">
          <div>
            <span className="eyebrow">KENALI APLIKASI LOGO</span>
            <h2 id="logo-guide-title">
              LOGO SAMA.
              <br />
              HASIL BISA BERBEDA.
            </h2>
          </div>
          <p>Kenali perbedaan tampilannya sebelum menentukan detail jersey timmu.</p>
        </div>
        <div className="logo-techniques">
          {techniques.map((technique, index) => (
            <article key={technique.id} id={`teknik-${technique.id}`}>
              <span className="technique-number">0{index + 1}</span>
              <h3>{technique.name}</h3>
              <span className="technique-texture">{technique.texture}</span>
              <p>{technique.text}</p>
              <a
                className="overview-text-link"
                href={`https://wa.me/6289654269940?text=${encodeURIComponent(`Halo Insafi Sports, saya ingin konsultasi aplikasi logo ${technique.name} untuk jersey. Apakah tersedia dan cocok dengan bahan pilihan saya?`)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Tanya teknik ini <span aria-hidden="true">↗</span>
              </a>
            </article>
          ))}
        </div>
        <p className="logo-guide-note">
          Bordir, DTF, sublim, patch, dan logo 3D tersedia untuk dikonsultasikan. Pilihannya
          disesuaikan dengan desain, kain, dan penawaran timmu.
        </p>
      </div>
    </section>
  );
}
