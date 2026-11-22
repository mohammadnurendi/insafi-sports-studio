import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";

const consult = `https://wa.me/6289654269940?text=${encodeURIComponent("Halo Insafi Sports, saya ingin ngobrol soal jersey untuk tim saya. Bisa dibantu dari pilihan desain dan bahannya?")}`;
const chapters = [
  {
    title: "Warna yang mewakili.",
    label: "Desain & karakter",
    text: "Mulai dari warna tim, lalu susun motif, nama, nomor, dan logo. Referensi menjadi awal untuk menemukan tampilan yang terasa milik kalian.",
    image: "/media/collection-2026/cobalt-atlas.webp",
    alt: "Referensi jersey biru dengan motif kontur dan aksen ivory",
    href: "/katalog#pilihan-desain",
    link: "Temukan arah desainmu",
  },
  {
    title: "Kenali dari teksturnya.",
    label: "Bahan & kenyamanan",
    text: "Setiap tim punya kebutuhan pemakaian yang berbeda. Kenali pilihan bahan dari Reguler hingga Microcool, lalu bahas bahan dan ukuran yang sesuai bersama admin.",
    image: "/media/page-heroes/material-jacquard.webp",
    alt: "Tampilan dekat tekstur tenunan jacquard jersey",
    href: "/material",
    link: "Jelajahi pilihan bahan",
  },
  {
    title: "Identitas sampai detail.",
    label: "Logo & finishing",
    text: "Dari bordir dan DTF sampai sublim, patch, atau logo 3D. Perhatikan juga rib, label, kerah, dan jahitan untuk melengkapi karakter jersey timmu.",
    image: "/media/jersey-details/hem-square-patch.webp",
    alt: "Patch kotak Insafi Sports dan dua jalur jahitan pada hem ivory",
    href: "/portofolio?foto=detail-hem-square-patch",
    link: "Lihat detail lebih dekat",
  },
];

export function AboutStory() {
  const [chapter, setChapter] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = chapters[chapter];

  return (
    <div className="about-story">
      <section className="brand-origin">
        <div className="container brand-origin-layout">
          <div className="brand-origin-photos" data-motion="reveal">
            <a className="brand-origin-jersey" href="/katalog?desain=d-25">
              <img
                src="/media/collection-2026/forest-pinstripe.webp"
                alt="Jersey Forest Pinstripe dengan aksen ivory"
                width="1254"
                height="1254"
                loading="lazy"
              />
            </a>
            <a className="brand-origin-label" href="/portofolio?foto=detail-neck-woven-label">
              <img
                src="/media/jersey-details/neck-woven-label.webp"
                alt="Label Insafi Sports pada bagian dalam leher jersey navy"
                width="1122"
                height="1402"
                loading="lazy"
              />
            </a>
          </div>
          <div className="brand-origin-copy" data-motion="reveal">
            <span className="eyebrow">INSAFI SPORTS / BANDUNG</span>
            <h2>
              DIBUAT
              <br />
              UNTUK
              <br />
              <em>TIMMU.</em>
            </h2>
            <p className="brand-origin-lead">
              Warna yang sama.
              <br />
              Rasa memiliki yang sama.
            </p>
            <p>
              Insafi Sports membantu tim, sekolah, dan komunitas membuat jersey custom. Dari
              Bandung, kami membahas desain, bahan, ukuran, hingga detail logo bersama kamu.
            </p>
            <p>
              Atasan atau satu set baju dan celana. Mulai dari referensi yang kamu suka, lalu
              sesuaikan untuk identitas timmu.
            </p>
            <a className="edit-link" href={consult} target="_blank" rel="noopener noreferrer">
              Kenalkan timmu ke kami <ArrowUpRight size={20} aria-hidden="true" />
            </a>
            <div className="brand-origin-footnote">Custom jersey · Mulai 12 pcs</div>
          </div>
        </div>
      </section>

      <section className="about-explore">
        <div className="container">
          <h2>
            DARI IDE.
            <br />
            SAMPAI DETAIL.
          </h2>
          <div className="about-explore-grid">
            <div className="about-focus-photo" id="about-focus-photo">
              <img
                key={selected.image}
                src={selected.image}
                alt={selected.alt}
                width="1122"
                height="1402"
                loading="lazy"
              />
            </div>
            <div className="about-explore-copy">
              <p className="about-explore-intro">
                Satu jersey, banyak pilihan kecil yang membentuk keseluruhannya. Mulai jelajahi dari
                sini.
              </p>
              <div className="about-chapters" role="group" aria-label="Jelajahi karakter jersey">
                {chapters.map((item, index) => (
                  <button
                    key={item.label}
                    ref={(node) => {
                      buttons.current[index] = node;
                    }}
                    type="button"
                    aria-pressed={chapter === index}
                    aria-controls="about-chapter-detail"
                    onClick={() => setChapter(index)}
                    onKeyDown={(event) => {
                      let next = index;
                      if (["ArrowRight", "ArrowDown"].includes(event.key))
                        next = (index + 1) % chapters.length;
                      else if (["ArrowLeft", "ArrowUp"].includes(event.key))
                        next = (index + chapters.length - 1) % chapters.length;
                      else if (event.key === "Home") next = 0;
                      else if (event.key === "End") next = chapters.length - 1;
                      else return;
                      event.preventDefault();
                      setChapter(next);
                      buttons.current[next]?.focus();
                    }}
                  >
                    <b>{item.label}</b>
                    <span aria-hidden="true">{chapter === index ? "↗" : "+"}</span>
                  </button>
                ))}
              </div>
              <div
                className="about-chapter-detail"
                id="about-chapter-detail"
                aria-live="polite"
                aria-atomic="true"
              >
                <h3>{selected.title}</h3>
                <p>{selected.text}</p>
                <a className="about-text-link" href={selected.href}>
                  {selected.link} <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="brand-invitation">
        <div className="container">
          <div className="brand-invitation-banner" data-motion="reveal">
            <div>
              <span className="eyebrow">SUDAH ADA GAMBARAN?</span>
              <h2>
                BAWA IDEMU.
                <br />
                KITA BIKIN
                <br />
                <em>JERSEY TIMMU.</em>
              </h2>
              <p>
                Kirim referensi, jumlah pesanan, dan kebutuhan tim. Detail desain dan penawarannya
                kita bahas bersama.
              </p>
            </div>
            <a
              href={consult}
              target="_blank"
              rel="noopener noreferrer"
              className="brand-invitation-link"
            >
              <ArrowUpRight aria-hidden="true" />
              <span>Mulai percakapan</span>
            </a>
          </div>
          <div className="brand-before-order">
            <h3>Sebelum pesan.</h3>
            <div className="brand-answer-grid">
              <article>
                <h4>Belum punya desain?</h4>
                <p>
                  Mulai dari pilihan jersey dan motif yang tersedia, lalu sesuaikan warna, nama,
                  nomor, serta logo.
                </p>
                <a href="/katalog#pilihan-desain">Buka katalog ↗</a>
              </article>
              <article>
                <h4>Ingin satu set?</h4>
                <p>INS-01–INS-16 menampilkan referensi baju dan celana yang serasi untuk tim.</p>
                <a href="/katalog?jenis=set#pilihan-desain">Pilihan set jersey ↗</a>
              </article>
              <article>
                <h4>Masih ragu ukuran?</h4>
                <p>
                  Gunakan lebar dan panjang jersey yang nyaman sebagai acuan, lalu cek tabel dewasa
                  atau anak.
                </p>
                <a href="/size-chart">Panduan ukuran ↗</a>
              </article>
              <article>
                <h4>Berapa harganya?</h4>
                <p>
                  Penawaran mengikuti jumlah, bahan, dan detail jersey. Sampaikan kebutuhanmu kepada
                  admin.
                </p>
                <a href="/how-to-order">Lihat cara pesan ↗</a>
              </article>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
