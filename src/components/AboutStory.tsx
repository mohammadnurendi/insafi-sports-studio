import { ArrowDown, ArrowUpRight } from "lucide-react";
import { productPhotos } from "@/lib/product-photos";

const conversations = [
  {
    title: "Mulai dari tim kalian.",
    text: "Ceritakan cabang olahraga, warna tim, dan referensi yang kamu suka. Desain bisa berangkat dari ide sendiri atau pilihan yang sudah ada.",
    href: "/katalog",
    link: "Lihat pilihan desain",
  },
  {
    title: "Pilih sampai detailnya.",
    text: "Bahan, bentuk kerah, logo, nama, dan nomor dibicarakan bersama. Cocokkan juga ukuran dengan jersey yang nyaman dipakai.",
    href: "/material",
    link: "Kenali pilihan bahan",
  },
  {
    title: "Susun satu kebutuhan tim.",
    text: "Dari atasan saja sampai satu set baju dan celana. Kirim jumlah serta ukuran, lalu bahas spesifikasi dan penawarannya dengan admin.",
    href: "/how-to-order",
    link: "Pelajari cara pesan",
  },
];

export function AboutStory() {
  return (
    <div className="ins-about">
      <section className="ins-about-intro" aria-labelledby="ins-about-title">
        <div className="container">
          <div className="ins-about-origin">
            <span>INSAFI SPORTS</span>
            <span>
              Bandung, Indonesia <ArrowUpRight size={13} aria-hidden="true" />
            </span>
          </div>
          <div className="ins-about-opening">
            <header className="ins-about-intro-copy" data-motion="reveal">
              <h2 id="ins-about-title">
                Jersey yang
                <br />
                terasa milik <em>kalian.</em>
              </h2>
            </header>
            <figure className="ins-about-jersey">
              <img
                src={productPhotos.creamFront}
                alt="Jersey cream bergaris dengan kerah hijau dari koleksi Insafi Sports"
                width="896"
                height="1194"
                loading="lazy"
              />
              <figcaption>
                <span>Warna, pola, dan karakter tim.</span>
                <span>Jersey Insafi</span>
              </figcaption>
            </figure>
            <div className="ins-about-intro-context">
              <div className="ins-about-place">
                <span className="ins-about-kicker">TIM OLAHRAGA · SEKOLAH · KOMUNITAS</span>
                <p>
                  Berangkat dari
                  <br />
                  Bandung.
                </p>
                <a className="ins-about-jump" href="#cerita-detail">
                  Tentang cara kami bekerja <ArrowDown size={16} aria-hidden="true" />
                </a>
              </div>
              <div className="ins-about-description">
                <p>
                  Ada warna yang selalu kalian pilih. Ada nama yang dibawa ke lapangan. Kami
                  membantu merangkainya jadi jersey tim.
                </p>
                <p>
                  Insafi Sports adalah layanan jersey custom dari Bandung. Mulai dari pilihan
                  desain, bahan, ukuran, sampai detail terakhir, kita bicarakan bersama.
                </p>
                <a className="pill" href="/katalog">
                  Temukan gaya timmu <ArrowUpRight size={17} aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className="ins-about-craft"
        id="cerita-detail"
        aria-labelledby="ins-about-craft-title"
      >
        <div className="container">
          <div className="ins-about-craft-heading" data-motion="reveal">
            <span className="ins-about-kicker">YANG KAMI PERHATIKAN</span>
            <h2 id="ins-about-craft-title">Di balik satu jersey.</h2>
            <p>
              Identitas tim ada di keseluruhan jersey. Pada pilihan warna, letak logo, sampai detail
              kecil yang baru terlihat dari dekat.
            </p>
          </div>

          <div className="ins-about-detail-pair">
            <figure className="ins-about-detail-wide">
              <img
                src={productPhotos.blueDetail}
                alt="Detail logo putih, kain biru, dan sambungan panel merah pada jersey Insafi"
                width="1280"
                height="1603"
                loading="lazy"
              />
              <figcaption>Logo dan warna yang membawa identitas.</figcaption>
            </figure>
            <figure className="ins-about-detail-small">
              <img
                src={productPhotos.maroonDetail}
                alt="Detail rib burgundy dan jahitan pada lengan jersey cream Insafi"
                width="1280"
                height="1603"
                loading="lazy"
              />
              <figcaption>Rib lengan dan pertemuan jahitan.</figcaption>
            </figure>
          </div>

          <div className="ins-about-work">
            <div className="ins-about-work-heading" data-motion="reveal">
              <span className="ins-about-kicker">DARI OBROLAN JADI PILIHAN</span>
              <h2>
                Mulainya
                <br />
                dari kalian.
              </h2>
              <p>
                Tidak perlu datang dengan semuanya sudah siap. Bawa kebutuhan tim dan referensi yang
                kamu suka.
              </p>
              <span className="ins-about-order-note">Pemesanan jersey tim mulai 12 pcs.</span>
            </div>
            <div className="ins-about-conversations">
              {conversations.map((conversation) => (
                <article key={conversation.title} data-motion="reveal">
                  <h3>{conversation.title}</h3>
                  <p>{conversation.text}</p>
                  <a href={conversation.href}>
                    {conversation.link} <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
