import { useRef, useState } from "react";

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
      <section className="about-manifesto">
        <div className="container">
          <div className="about-section-index">
            <span>01 / CERITA INSAFI</span>
            <span>BANDUNG, INDONESIA ↗</span>
          </div>
          <div className="about-manifesto-grid">
            <h2>
              SATU TIM.
              <br />
              <span>SATU</span>
              <br />
              IDENTITAS.
            </h2>
            <div className="about-manifesto-copy">
              <p className="about-lead">Ada cerita di balik warna yang kalian pakai.</p>
              <p>
                Insafi Sports adalah layanan jersey custom dari Bandung untuk tim olahraga, sekolah,
                dan komunitas. Kami memulai dari karakter timmu: warna, logo, dan cara kalian ingin
                tampil bersama.
              </p>
              <p>
                Dari atasan sampai set baju dan celana, desain, bahan, ukuran, dan detailnya
                dibicarakan bersama. Supaya setiap pilihan punya alasan.
              </p>
              <a
                className="about-text-link"
                href={consult}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ceritakan tentang timmu <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <dl className="about-facts">
            <div>
              <dt>DARI</dt>
              <dd>Bandung</dd>
            </div>
            <div>
              <dt>MINIMUM PEMESANAN</dt>
              <dd>12 pcs</dd>
            </div>
            <div>
              <dt>PILIHAN BAHAN</dt>
              <dd>4 kelas</dd>
            </div>
            <div>
              <dt>UNTUK TIMMU</dt>
              <dd>Bisa satu set</dd>
            </div>
          </dl>
          <div
            className="about-photo-sequence"
            aria-label="Dari karakter jersey hingga detail identitas"
          >
            <a href="/katalog?desain=ins-13" aria-label="Lihat desain Forest Pinstripe">
              <img
                src="/media/collection-2026/forest-pinstripe.webp"
                alt="Jersey Forest Pinstripe dengan aksen ivory"
                width="1254"
                height="1254"
                loading="lazy"
              />
              <span>
                Warna timmu. <b aria-hidden="true">↗</b>
              </span>
            </a>
            <a
              href="/portofolio?foto=detail-embroidered-gold"
              aria-label="Lihat detail bordir emas"
            >
              <img
                src="/media/jersey-details/embroidered-gold.webp"
                alt="Detail benang bordir emas pada jersey hijau"
                width="1122"
                height="1402"
                loading="lazy"
              />
              <span>
                Karakter di setiap benang. <b aria-hidden="true">↗</b>
              </span>
            </a>
            <a
              href="/portofolio?foto=detail-neck-woven-label"
              aria-label="Lihat detail label leher"
            >
              <img
                src="/media/jersey-details/neck-woven-label.webp"
                alt="Label Insafi Sports pada bagian dalam leher jersey navy"
                width="1122"
                height="1402"
                loading="lazy"
              />
              <span>
                Identitas kalian. <b aria-hidden="true">↗</b>
              </span>
            </a>
          </div>
        </div>
      </section>

      <section className="about-explore">
        <div className="container">
          <div className="about-section-index">
            <span>02 / KENALI DARI DEKAT</span>
            <span>DESAIN · BAHAN · DETAIL</span>
          </div>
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
              <span className="about-photo-count">
                0{chapter + 1}
                <span> / 03</span>
              </span>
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
                    <span>0{index + 1}</span>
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

      <section className="about-together">
        <div className="container">
          <div className="about-section-index">
            <span>03 / MULAI DARI TIMMU</span>
            <span>KITA BICARAKAN BERSAMA ↙</span>
          </div>
          <div className="about-together-grid">
            <div>
              <h2>
                CERITA KALIAN.
                <br />
                TITIK MULAINYA.
              </h2>
              <p>
                Tidak perlu menyiapkan semuanya sekaligus. Bawa kebutuhan tim dan referensi yang
                kamu suka, lalu kita susun pilihannya bersama admin.
              </p>
              <div className="about-actions">
                <a className="pill" href={consult} target="_blank" rel="noopener noreferrer">
                  Mulai ngobrol <span aria-hidden="true">↗</span>
                </a>
                <a className="about-text-link" href="/how-to-order">
                  Lihat cara pesan ↗
                </a>
              </div>
              <ol className="about-start-points">
                <li>
                  <span>01</span> Ceritakan kebutuhan tim.
                </li>
                <li>
                  <span>02</span> Cocokkan desain, bahan, dan ukuran.
                </li>
                <li>
                  <span>03</span> Bahas spesifikasi dan penawaran.
                </li>
              </ol>
            </div>
            <div className="about-questions">
              <span className="eyebrow">SEBELUM MULAI</span>
              <details>
                <summary>Belum punya desain sendiri?</summary>
                <p>
                  Jadikan pilihan desain dan motif di katalog sebagai awal. Bahas penyesuaian warna,
                  nama, nomor, dan logo tim dengan admin.{" "}
                  <a href="/katalog#pilihan-desain">Jelajahi desain ↗</a>
                </p>
              </details>
              <details>
                <summary>Bisa pesan baju dan celana?</summary>
                <p>
                  Seri INS-01–INS-16 menampilkan referensi set baju dan celana yang serasi.{" "}
                  <a href="/katalog?jenis=set#pilihan-desain">Lihat pilihan set ↗</a>
                </p>
              </details>
              <details>
                <summary>Bagaimana menentukan ukuran?</summary>
                <p>
                  Ukur jersey yang nyaman kamu pakai dan cocokkan lebar serta panjangnya dengan
                  tabel dewasa atau anak. <a href="/size-chart">Buka panduan ukuran ↗</a>
                </p>
              </details>
              <details>
                <summary>Bagaimana dengan harganya?</summary>
                <p>
                  Penawaran mengikuti jumlah, bahan, dan detail jersey pilihanmu. Susun kebutuhan
                  tim, lalu konsultasikan dengan admin.{" "}
                  <a href={consult} target="_blank" rel="noopener noreferrer">
                    Tanya penawaran ke admin ↗
                  </a>
                </p>
              </details>
            </div>
          </div>
          <div className="about-signature" aria-hidden="true">
            INSAFI<span>SPORTS ↗</span>
          </div>
        </div>
      </section>
    </div>
  );
}
