import { useState } from "react";
import { FeaturedCarousel } from "./FeaturedCarousel";
import { OrderCardStack } from "./OrderCardStack";
import { LandingDetailStudio } from "./LandingDetailStudio";
import { PriceTable } from "./PriceTable";
import { formatRupiah, startingPrice } from "@/lib/site-content";
import { imageByRole, useContactLinks, useSiteContent } from "./site-content-context";

// Short captions for the detail photos on the home page (portfolio slugs; photos come from the CMS).
const detailCaptions: [slug: string, title: string, text: string][] = [
  ["detail-hem-square-patch", "Patch & label", "Patch kotak Insafi dan jalur jahitan pada tepi bawah jersey."],
  ["detail-neck-woven-label", "Label leher", "Label woven pada bagian dalam leher jersey."],
  ["detail-collar-v-binding", "Detail kerah", "Pertemuan rib dan sambungan jahitan pada kerah."],
  ["detail-raised-silicone", "Logo 3D", "Permukaan logo timbul pada kain jersey hitam."],
  ["detail-dtf-ivory", "Aplikasi DTF", "Aplikasi logo hijau pada kain jersey ivory."],
  ["detail-inside-overlock", "Jahitan dalam", "Jalur jahitan obras di sisi dalam jersey."],
];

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
  const { products: catalogue, portfolio, pricing } = useSiteContent();
  const { wa } = useContactLinks();
  const from = startingPrice(pricing);
  const catalogueFeaturedProducts = catalogue.filter((p) => p.kind === "Pilihan Desain" && !p.fullKit);
  const motifs = catalogue.filter((p) => p.kind === "Pilihan Motif");
  const products = collection === "jersey" ? catalogueFeaturedProducts : motifs;
  const catalogueLink =
    collection === "jersey" ? "/katalog" : "/katalog?jenis=motif#pilihan-desain";
  const previews = detailCaptions.flatMap(([slug, title, text]) => {
    const image = imageByRole(portfolio.find((p) => p.slug === slug)?.images ?? [], "main");
    return image ? [{ id: slug, image, title, text }] : [];
  });
  return (
    <div className="home-overview">
      <section className="overview-section overview-collection ins-collection" id="koleksi">
        <div className="container">
          <div className="overview-head">
            <div>
              <span className="eyebrow">KOLEKSI PILIHAN</span>
              <h2>
                Pilih desain
                <br />
                timmu.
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
                  ["motif", "Pilihan motif", motifs.length],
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

      <section className="overview-section overview-next ins-home-next" id="harga">
        <div className="container overview-next-grid">
          <div className="overview-price" data-motion="reveal">
            <span className="eyebrow">JERSEY CUSTOM</span>
            <h2 className="overview-price-number ins-price-title">
              {from !== null ? (
                <>
                  <span>Mulai dari</span>
                  <strong>
                    {formatRupiah(from)}
                    <small>/pcs</small>
                  </strong>
                </>
              ) : (
                <span>Harga jersey</span>
              )}
            </h2>
            <p>
              Minimum order {pricing.minOrder} pcs. Harga per pcs mengikuti kelas bahan; kerah dan
              aplikasi logo menambah biaya. Admin bantu susun penawaran untuk timmu.
            </p>
            <PriceTable pricing={pricing} />
            <MoreLink
              href={wa(
                from !== null
                  ? `Halo Insafi Sports, saya tertarik jersey custom mulai ${formatRupiah(from)}/pcs. Bisa dibantu penawaran untuk kebutuhan tim saya?`
                  : "Halo Insafi Sports, saya ingin penawaran jersey custom untuk tim saya.",
              )}
            >
              Chat admin untuk penawaran
            </MoreLink>
            <a className="overview-text-link" href="/how-to-order">
              Lihat alur pemesanan <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="overview-order">
            <div>
              <span className="eyebrow">DARI KONSULTASI SAMPAI KIRIM</span>
              <h2>Cara pesan.</h2>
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
        <a href="/contact">
          Hubungi kami <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  );
}
