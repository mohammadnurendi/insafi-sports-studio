import { useState } from "react";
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
import { catalogue } from "@/lib/catalogue";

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
  const [collection, setCollection] = useState<"jersey" | "motif">("jersey");
  const products =
    collection === "jersey"
      ? catalogueFeaturedProducts
      : catalogue
          .filter((product) => product.kind === "Pilihan Motif")
          .map((product) => ({ ...product, homeLabel: product.name }));
  const catalogueLink =
    collection === "jersey" ? "/katalog" : "/katalog?jenis=motif#pilihan-desain";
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
              Mulai dari desain yang kamu suka. Sesuaikan warna, nama, nomor, dan logo untuk timmu.
            </p>
          </div>
          <div className="landing-collection-bar">
            <div className="landing-collection-switch" role="group" aria-label="Pilihan koleksi">
              {(
                [
                  ["jersey", "Desain jersey", catalogueFeaturedProducts.length],
                  [
                    "motif",
                    "Pilihan motif",
                    catalogue.filter((product) => product.kind === "Pilihan Motif").length,
                  ],
                ] as const
              ).map(([value, label, count]) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={collection === value}
                  aria-controls="landing-collection-results"
                  onClick={() => setCollection(value)}
                >
                  {label}
                  <span>{String(count).padStart(2, "0")}</span>
                </button>
              ))}
            </div>
          </div>
          <div id="landing-collection-results">
            <FeaturedCarousel
              key={collection}
              products={products}
              label={collection === "jersey" ? "Pilihan jersey unggulan" : "Pilihan motif unggulan"}
              imageKind={collection === "jersey" ? "Jersey" : "Motif"}
            />
          </div>
          <div className="landing-collection-footer">
            <p role="status" aria-live="polite">
              {products.length} {collection === "jersey" ? "desain jersey" : "pilihan motif"}. Bisa
              disesuaikan untuk timmu.
            </p>
            <a className="pill landing-catalogue-link" href={catalogueLink}>
              {collection === "jersey" ? "Lihat semua desain" : "Lihat semua motif"}{" "}
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      <LandingDetailStudio details={previews} />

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
