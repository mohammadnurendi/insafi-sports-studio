import { useState } from "react";
import { ArrowUpRight } from "lucide-react";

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

const photos = [
  "embroidered-crest",
  "dtf-ivory",
  "sublimation-contour",
  "woven-patch",
  "raised-silicone",
];

export function LogoGuide() {
  const [active, setActive] = useState(0);
  const selected = techniques[active];
  return (
    <section
      className="logo-guide logo-lookbook"
      id="aplikasi-logo"
      aria-labelledby="logo-guide-title"
    >
      <div className="container">
        <header className="logo-lookbook-heading" data-motion="reveal">
          <span className="eyebrow">APLIKASI LOGO</span>
          <h2 id="logo-guide-title">
            PILIH
            <br />
            <em>FINISHING.</em>
          </h2>
          <p>Pilih cara identitas timmu terasa di atas kain.</p>
        </header>
        <div className="logo-lookbook-grid">
          <div className="logo-lookbook-options">
            {techniques.map((technique, index) => (
              <div
                className="logo-lookbook-option"
                key={technique.id}
                id={`teknik-${technique.id}`}
              >
                <button
                  type="button"
                  onClick={() => setActive(index)}
                  aria-expanded={active === index}
                  aria-controls={`logo-info-${technique.id}`}
                >
                  <span>{technique.name}</span>
                  <span aria-hidden="true">{active === index ? "−" : "+"}</span>
                </button>
                <div id={`logo-info-${technique.id}`} hidden={active !== index}>
                  <img
                    className="logo-inline-photo"
                    src={`/media/jersey-details/${photos[index]}.preview.webp`}
                    alt={`Referensi ${technique.name.toLowerCase()} pada jersey`}
                    width="1080"
                    height="1350"
                    loading="lazy"
                  />
                  <p>{technique.text}</p>
                  <a
                    className="edit-link"
                    target="_blank"
                    rel="noopener noreferrer"
                    href={`https://wa.me/6289654269940?text=${encodeURIComponent(`Halo Insafi Sports, saya ingin konsultasi aplikasi logo ${technique.name} untuk jersey. Apakah cocok dengan bahan pilihan saya?`)}`}
                  >
                    Bahas {technique.name.toLowerCase()}{" "}
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
          <figure className="logo-lookbook-photo">
            <img
              key={selected.id}
              src={`/media/jersey-details/${photos[active]}.preview.webp`}
              alt={`Referensi ${selected.name.toLowerCase()} pada jersey`}
              width="1080"
              height="1350"
              loading="lazy"
            />
            <figcaption>
              <b>{selected.name}</b>
              <span>{selected.texture}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
