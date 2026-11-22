import { FeaturedCarousel } from "./FeaturedCarousel";
import { OrderCardStack } from "./OrderCardStack";
import { LandingDetailStudio } from "./LandingDetailStudio";
import {
  constructionDetails,
  editorialDetails,
  extraJerseyDetails,
  heroJerseyDetails,
} from "@/lib/product-photos";
import { catalogueFeaturedProducts } from "@/lib/featured-selection";
import { startingJerseyPriceLabel } from "@/lib/quotation";
import { materialTextures } from "@/lib/material-textures";

function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      className="pill overview-more"
      href={href}
      target={href.startsWith("https://") ? "_blank" : undefined}
      rel={href.startsWith("https://") ? "noopener noreferrer" : undefined}
    >
      {children}
      <span aria-hidden="true">↗</span>
    </a>
  );
}

export function HomeOverview({ steps }: { steps: [string, string][] }) {
  const previews = [
    {
      id: editorialDetails[0].id,
      image: editorialDetails[0].image,
      title: "Logo & identitas",
      text: "Lihat referensi benang bordir dan penempatan simbol dari dekat.",
    },
    {
      id: constructionDetails[5].id,
      image: constructionDetails[5].image,
      title: "Kerah & karakter",
      text: "Perhatikan bentuk kerah dan komposisi desain.",
    },
    {
      id: editorialDetails[3].id,
      image: editorialDetails[3].image,
      title: "Kain & finishing",
      text: "Intip referensi rib, tepi lengan, dan jalur jahitan.",
    },
    {
      id: extraJerseyDetails[0].id,
      image: extraJerseyDetails[0].image,
      title: "Logo 3D",
      text: "Lihat permukaan timbul dan tepi logo dari dekat.",
    },
    {
      id: extraJerseyDetails[1].id,
      image: extraJerseyDetails[1].image,
      title: "DTF & aplikasi logo",
      text: "Contoh logo dengan hasil matte pada kain ivory.",
    },
    {
      id: heroJerseyDetails[6].id,
      image: heroJerseyDetails[6].image,
      title: "Rib & jahitan",
      text: "Aksen hijau, susunan rib, dan pertemuan jahitan.",
    },
  ];
  return (
    <div className="home-overview">
      <div className="landing-intro container">
        <div className="landing-intro-heading" data-motion="reveal">
          <span className="eyebrow">BUAT VERSI TIMMU.</span>
          <p>Dari pilihan desain sampai detail terakhir.</p>
        </div>
        <nav className="overview-paths" data-motion="stagger" aria-label="Jelajahi isi Home">
          {[
            ["#koleksi", "Pilih desain", "Jersey untuk timmu"],
            ["#detail", "Lihat detail", "Logo sampai jahitan"],
            ["#bahan", "Kenali bahan", "Bahan & panduan ukuran"],
            ["#harga", "Cek harga", "Susun kebutuhan tim"],
          ].map(([href, title, note], index) => (
            <a href={href} key={href}>
              <span className="overview-path-number">0{index + 1}</span>
              <span>
                <b>{title}</b>
                <small>{note}</small>
              </span>
              <span aria-hidden="true">↘</span>
            </a>
          ))}
        </nav>
      </div>

      <section className="overview-section overview-collection" id="koleksi">
        <div className="container">
          <div className="overview-head">
            <div>
              <span className="eyebrow">KOLEKSI PILIHAN</span>
              <h2>
                GAYA TIM.
                <br />
                IDENTITAS SENDIRI.
              </h2>
            </div>
            <p>
              Beberapa pilihan untuk mulai mencari arah desain. Buka katalog untuk melihat koleksi
              lainnya.
            </p>
          </div>
          <div className="overview-categories" aria-label="Kategori koleksi">
            {["SPORT", "APPAREL", "CUSTOM", "DAILY", "TIMELESS", "STYLISH"].map((category) => (
              <a key={category} href="/katalog">
                {category}
                <span aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
          <FeaturedCarousel products={catalogueFeaturedProducts} />
          <div className="overview-section-end">
            <p>Mulai dari desain jersey atau jelajahi motif untuk dikembangkan bersama admin.</p>
            <MoreLink href="/katalog?jenis=motif#pilihan-desain">Jelajahi pilihan motif</MoreLink>
            <MoreLink href="/katalog">Lihat semua desain</MoreLink>
          </div>
        </div>
      </section>

      <LandingDetailStudio details={previews} />

      <section className="overview-section overview-material" id="bahan">
        <div className="container overview-material-grid">
          <a
            className="overview-material-photo"
            data-motion="parallax"
            href="/material?tekstur=texture-07"
            aria-label="Lihat detail tekstur bahan"
          >
            <img
              src={materialTextures[2].image}
              alt="Detail garis rajutan pada contoh tekstur bahan"
              width="1750"
              height="899"
              loading="lazy"
            />
          </a>
          <div className="overview-material-copy" data-motion="reveal">
            <span className="eyebrow">BAHAN & UKURAN</span>
            <h2>
              NYAMAN DIPAKAI.
              <br />
              PAS DI TIMMU.
            </h2>
            <p>
              Kenali pilihan bahan, lalu cocokkan ukuran dengan jersey yang paling nyaman kamu
              pakai.
            </p>
            <div className="overview-material-links">
              <a href="/material">
                <span>01</span>
                <div>
                  <h3>Pilihan bahan</h3>
                  <b>
                    Lihat panduan bahan <span aria-hidden="true">↗</span>
                  </b>
                </div>
              </a>
              <a href="/size-chart">
                <span>02</span>
                <div>
                  <h3>Panduan ukuran</h3>
                  <b>
                    Buka panduan ukuran <span aria-hidden="true">↗</span>
                  </b>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="overview-section overview-next" id="harga">
        <div className="container overview-next-grid">
          <div className="overview-price" data-motion="reveal">
            <span className="eyebrow">HARGA JERSEY CUSTOM</span>
            <h2>
              JERSEY
              <br />
              UNTUK TIMMU.
            </h2>
            <p className="overview-price-number">
              <span>Mulai dari</span>
              <strong>
                {startingJerseyPriceLabel}
                <small>/pcs</small>
              </strong>
            </p>
            <p>
              Minimum order 12 pcs. Harga menyesuaikan jumlah, bahan, dan aplikasi logo. Admin bantu
              susun penawaran untuk timmu.
            </p>
            <MoreLink
              href={`https://wa.me/6289654269940?text=${encodeURIComponent(`Halo Insafi Sports, saya tertarik jersey custom mulai ${startingJerseyPriceLabel}/pcs. Bisa dibantu penawaran untuk kebutuhan tim saya?`)}`}
            >
              Chat admin untuk penawaran
            </MoreLink>
            <a className="overview-text-link" href="/how-to-order">
              Lihat alur pemesanan <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="overview-order">
            <div>
              <span className="eyebrow">CARA PESAN</span>
              <h2>
                PESAN MUDAH.
                <br />
                LANGKAH JELAS.
              </h2>
            </div>
            <OrderCardStack steps={steps} />
            <a className="overview-text-link" href="/how-to-order">
              Lihat semua langkah pemesanan <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>
      <div className="overview-about container">
        <p>Kenali partner di balik jersey timmu.</p>
        <a href="/about-us">
          Tentang Insafi <span aria-hidden="true">↗</span>
        </a>
        <a href="/contact">
          Hubungi kami <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  );
}
