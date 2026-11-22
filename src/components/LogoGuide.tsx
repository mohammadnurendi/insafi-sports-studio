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
      className="logo-guide theme-logo-guide"
      id="aplikasi-logo"
      aria-labelledby="logo-guide-title"
    >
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
        <div className="tabs theme-technique-tabs" role="group" aria-label="Teknik aplikasi logo">
          {techniques.map((technique, index) => (
            <button
              type="button"
              key={technique.id}
              className={active === index ? "active" : ""}
              aria-pressed={active === index}
              aria-controls="theme-technique-detail"
              onClick={() => setActive(index)}
            >
              {technique.name}
            </button>
          ))}
        </div>
        <div className="theme-technique-detail" id="theme-technique-detail">
          <img
            key={selected.id}
            src={`/media/jersey-details/${photos[active]}.preview.webp`}
            alt={`Referensi ${selected.name.toLowerCase()} pada jersey`}
            width="1080"
            height="1350"
            loading="lazy"
          />
          <div>
            <span className="eyebrow">APLIKASI LOGO</span>
            <h3>{selected.name}</h3>
            <p className="theme-technique-texture">{selected.texture}</p>
            <p>{selected.text}</p>
            <a
              className="pill"
              href={`https://wa.me/6289654269940?text=${encodeURIComponent(`Halo Insafi Sports, saya ingin konsultasi aplikasi logo ${selected.name} untuk jersey. Apakah cocok dengan bahan pilihan saya?`)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Tanya teknik ini <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
