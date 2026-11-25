import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useRouterState } from "@tanstack/react-router";
import {
  Dialog as AccessibleDialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { MaterialGuide } from "./MaterialGuide";
import { SizeGuide } from "./SizeGuide";
import { FeaturedCarousel } from "./FeaturedCarousel";
import { HomeOverview } from "./HomeOverview";
import { LogoGuide } from "./LogoGuide";
import type { LoadedPage } from "@/lib/content.functions";
import { formatRupiah, paragraphs, startingPrice, type ApiImage as ApiImageData, type CmsProduct, type Page, type Pricing } from "@/lib/site-content";
import {
  ApiImage,
  SiteContentProvider,
  heroBackground,
  imageByRole,
  useContactLinks,
  useOrigin,
  useSiteContent,
} from "./site-content-context";
import { Marquee } from "./Marquee";
import { OrderTimeline } from "./OrderTimeline";
import logo from "@/assets/logo.png";
import logoWhite from "@/assets/logo-white.png";

// Shared-element morph: `from` is named in the old snapshot, `to()` in the new one. Plain update elsewhere.
function morphPhoto(
  from: HTMLElement | null | undefined,
  update: () => void,
  to: () => HTMLElement | null | undefined,
) {
  if (
    !from ||
    !("startViewTransition" in document) ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return update();
  const root = document.documentElement;
  let target: HTMLElement | null | undefined;
  from.style.viewTransitionName = "product-photo";
  root.dataset.transition = "photo";
  const transition = document.startViewTransition(() => {
    from.style.viewTransitionName = "";
    flushSync(update);
    target = to();
    if (target) target.style.viewTransitionName = "product-photo";
  });
  void transition.ready.catch(() => undefined);
  void transition.finished
    .catch(() => undefined)
    .finally(() => {
      if (target) target.style.viewTransitionName = "";
      if (root.dataset.transition === "photo") delete root.dataset.transition;
    });
}
const gridPhoto = (id: string | null) => {
  const photo = id ? document.getElementById(id)?.querySelector("img") : null;
  const box = photo?.getBoundingClientRect();
  return box && box.bottom > 0 && box.top < innerHeight ? photo : null;
};
const dialogPhoto = () => document.querySelector<HTMLElement>(".site-dialog .dialog-image");
// `cta` is the footer link text when this page is the next stop (footer follows menu order).
const nav: { page: Page; href: string; label: string; cta: string }[] = [
  { page: "home", href: "/", label: "Home", cta: "Kembali ke Home" },
  { page: "katalog", href: "/katalog", label: "Katalog", cta: "Jelajahi katalog" },
  { page: "material", href: "/material", label: "Material", cta: "Lihat pilihan material" },
  { page: "size", href: "/size-chart", label: "Size Chart", cta: "Cek size chart" },
  { page: "order", href: "/how-to-order", label: "How to Order", cta: "Lihat cara pesan" },
  { page: "portfolio", href: "/portofolio", label: "Detail Jersey", cta: "Lihat detail jersey" },
  { page: "contact", href: "/contact", label: "Contact", cta: "Hubungi kami" },
];
/** Class names on sale for jerseys, e.g. "Reguler, Premium, dan Pro" (from the price list). */
const jerseyClasses = (pricing: Pricing) => {
  const names = pricing.materials.filter((m) => m.jersey !== null).map((m) => m.name);
  return names.length > 1 ? `${names.slice(0, -1).join(", ")}, dan ${names.at(-1)}` : (names[0] ?? "");
};
const faqs = (pricing: Pricing) => [
  [
    "Berapa minimum pemesanannya?",
    `Minimum yang tercantum saat ini ${pricing.minOrder} pcs. Konfirmasi kembali dengan admin untuk kebutuhanmu.`,
  ],
  [
    "Bagaimana ketentuan pembayarannya?",
    "Admin akan menjelaskan ketentuan pembayaran bersama penawaran pesanan.",
  ],
  [
    "Kapan pesanan masuk produksi?",
    "Setelah spesifikasi, desain, dan pembayaran dikonfirmasi admin.",
  ],
  [
    "Berapa lama proses produksinya?",
    "Waktu produksi bergantung pada jumlah dan spesifikasi. Minta estimasi langsung ke admin.",
  ],
  [
    "Bahan apa saja yang tersedia?",
    `Lihat pilihan kelas ${jerseyClasses(pricing)} beserta jenis kainnya di halaman Material.`,
  ],
  [
    "Bagaimana kalau ragu soal ukuran?",
    "Ukur jersey yang nyaman dipakai, lalu konsultasikan ukuran dengan admin.",
  ],
  ["Bisa kirim ke luar Bandung?", "Tanyakan lokasi pengiriman kepada admin saat konsultasi."],
];
function ButtonLink({
  href,
  children,
  outline = false,
}: {
  href: string;
  children: React.ReactNode;
  outline?: boolean;
}) {
  return (
    <a
      className={outline ? "pill outline" : "pill"}
      href={href}
      target={href.startsWith("https://") ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
    >
      {children} <span aria-hidden="true">→</span>
    </a>
  );
}
function Header({ page }: { page: Page }) {
  const { consult } = useContactLinks();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    navigation.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    window.addEventListener("keydown", close);
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!navigation.current?.contains(target) && !menuButton.current?.contains(target))
        setOpen(false);
    };
    window.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("keydown", close);
      window.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="/" aria-label="Insafi Sports, Home">
          <img src={logo} alt="Insafi Sports" />
        </a>
        <nav
          id="primary-navigation"
          ref={navigation}
          aria-label="Navigasi utama"
          className={open ? "nav-links open" : "nav-links"}
        >
          {nav.map((item) => (
            <a
              key={item.page}
              href={item.href}
              aria-current={item.page === page ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <a className="pill header-talk" href={consult} target="_blank" rel="noopener noreferrer">
          Let's Talk →
        </a>
        <button
          ref={menuButton}
          className="menu-toggle"
          aria-label="Buka navigasi"
          aria-controls="primary-navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "Tutup ×" : "Menu ☰"}
        </button>
      </div>
    </header>
  );
}
function Footer({ page }: { page: Page }) {
  const next = nav[(nav.findIndex((item) => item.page === page) + 1) % nav.length];
  const { consult, instagram, contact } = useContactLinks();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <h2>
            MADE FOR TEAMS.
            <br />
            <em>BUILT FOR IDENTITY.</em>
          </h2>
          <div className="footer-intro">
            <p>
              Dari jersey pertandingan sampai seragam komunitas, semuanya bisa kamu sesuaikan. Pilih
              model, bahan, dan desainnya—kami bantu wujudkan untuk timmu.
            </p>
            <a href={next.href}>
              {next.cta} <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
        <div className="footer-grid">
          <div className="footer-about">
            <a className="footer-brand" href="/" aria-label="Insafi Sports, Home">
              <img src={logoWhite} alt="Insafi Sports" />
            </a>
            <p>
              Workshop jersey custom di Bandung. Desain, printing, sampai jahit kami kerjakan
              sendiri.
            </p>
          </div>
          <div>
            <b>Navigasi</b>
            {nav.slice(0, 4).map((n) => (
              <a href={n.href} key={n.page}>
                {n.label}
              </a>
            ))}
          </div>
          <div>
            <b>Panduan</b>
            {nav.slice(4).map((n) => (
              <a href={n.href} key={n.page}>
                {n.label}
              </a>
            ))}
          </div>
          <div>
            <b>Hubungi Kami</b>
            <a href={consult} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            {instagram && (
              <a href={instagram} target="_blank" rel="noopener noreferrer">
                Instagram @{contact?.instagram}
              </a>
            )}
          </div>
        </div>
        <small>© 2026 Insafi Sports</small>
      </div>
    </footer>
  );
}
function Cta({
  title,
  note = "Ceritakan kebutuhan tim kamu. Admin bantu dari pilihan bahan, desain, sampai ukuran.",
}: {
  title: string;
  note?: string;
}) {
  const { consult } = useContactLinks();
  return (
    <section className="cta">
      <div className="container">
        <h2>{title}</h2>
        <p>{note}</p>
        <ButtonLink href={consult}>Chat Admin di WhatsApp</ButtonLink>
      </div>
    </section>
  );
}
/** Page hero: title and intro from the CMS page when filled, else the built-in text; photo from the CMS. */
function Hero({ eyebrow, title, note }: { eyebrow: string; title: string; note: string }) {
  const { cmsPage } = useSiteContent();
  const intro = paragraphs(cmsPage?.intro ?? "");
  return (
    <section
      className="page-hero"
      style={heroBackground("linear-gradient(90deg, rgba(0,0,0,.81), rgba(0,0,0,.1))", cmsPage?.hero)}
    >
      <div className="container">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{cmsPage?.title.trim() || title}</h1>
        {intro.length ? intro.map((line) => <p key={line}>{line}</p>) : <p>{note}</p>}
      </div>
    </section>
  );
}
function SectionHeader({
  eyebrow,
  title,
  note,
}: {
  eyebrow: string;
  title: string;
  note?: string;
}) {
  return (
    <div className="section-head">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {note && <p>{note}</p>}
    </div>
  );
}
function Home() {
  const { pricing, steps } = useSiteContent();
  const { consult } = useContactLinks();
  const from = startingPrice(pricing);
  return (
    <>
      <section className="home-hero">
        <div className="container home-hero-inner">
          <div className="home-hero-copy">
            <span className="eyebrow">Workshop jersey custom di Bandung</span>
            <h1>
              CUSTOM JERSEY &amp;
              <br />
              APPAREL <em>SPECIALIST</em>
            </h1>
            <p className="home-hero-tagline">“Represent Your Identity”</p>
            <p>
              Jersey dan apparel custom untuk tim, sekolah, komunitas, hingga perusahaan. Pilihan
              bahan dan desain yang bisa disesuaikan dengan kebutuhan serta karakter timmu.
            </p>
            <div className="actions">
              <ButtonLink href={consult}>Konsultasi WhatsApp</ButtonLink>
              <ButtonLink href="/katalog" outline>
                Lihat Katalog
              </ButtonLink>
            </div>
            {from !== null && (
              <a className="hero-price-note" href="#harga">
                Jersey custom mulai <b>{formatRupiah(from)}/pcs</b> <span aria-hidden="true">↘</span>
              </a>
            )}
          </div>
          <a className="home-scroll-cue" href="#koleksi">
            <span>Jelajahi Insafi</span>
            <span aria-hidden="true">↓</span>
          </a>
          <img
            className="hero-model"
            src="/assets/heroes/insafi-hero-model.png"
            alt="Model mengenakan jersey navy Insafi Sports"
            width="1024"
            height="1536"
            fetchPriority="high"
          />
        </div>
      </section>
      <Marquee words={["FUTSAL", "FOOTBALL", "BASKET", "E-SPORT"]} />
      <HomeOverview steps={steps} />
    </>
  );
}
function Katalog() {
  const { products: catalogue } = useSiteContent();
  const { wa } = useContactLinks();
  const origin = useOrigin();
  const catalogueFeaturedProducts = catalogue.filter((p) => p.kind === "Pilihan Desain" && !p.fullKit);
  const [tab, setTab] = useState("Pilihan Desain");
  const [designType, setDesignType] = useState("all");
  const [limit, setLimit] = useState(16);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [detail, setDetail] = useState<string | null>(null);
  const [selectionOpen, setSelectionOpen] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const selectedId = params.get("desain");
    if (params.get("jenis") === "motif") setTab("Pilihan Motif");
    if (params.get("jenis") === "produk") setTab("Produk Jadi");
    if (params.get("jenis") === "set") setDesignType("kit");
    const selectedProduct = catalogue.find((product) => product.slug === selectedId);
    if (selectedProduct) {
      setTab(selectedProduct.kind);
      setDesignType(selectedProduct.fullKit ? "kit" : "all");
      setDetail(selectedProduct.slug);
    }
  }, [catalogue]);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("insafi:favorites:v1") || "[]");
      if (Array.isArray(saved))
        setFavorites([
          ...new Set(
            saved.filter(
              (id): id is string => typeof id === "string" && catalogue.some((p) => p.slug === id),
            ),
          ),
        ]);
    } catch {
      setFavorites([]);
    }
  }, [catalogue]);
  const toggle = (id: string) =>
    setFavorites((current) => {
      const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
      try {
        localStorage.setItem("insafi:favorites:v1", JSON.stringify(next));
      } catch {
        /* In-memory selection remains available. */
      }
      return next;
    });
  const matchingProducts = catalogue.filter(
    (p) => p.kind === tab && (tab !== "Pilihan Desain" || designType === "all" || p.fullKit),
  );
  const visible = matchingProducts.slice(0, limit);
  const categoryTotal = matchingProducts.length;
  const openDetail = (id: string) => morphPhoto(gridPhoto(id), () => setDetail(id), dialogPhoto);
  const selectedDesign = catalogue.find((p) => p.slug === detail);
  const pairedDesign = catalogue.find((p) => p.slug === selectedDesign?.pairedSlug);
  const saved = catalogue.filter((p) => favorites.includes(p.slug));
  const message = saved.length
    ? `Halo Insafi Sports, saya tertarik dengan ${saved.length} pilihan desain:\n\n${saved.map((p, i) => `${i + 1}. ${p.code} — ${p.name}\n${origin}/katalog?desain=${p.slug}`).join("\n\n")}\n\nMohon info bahan dan estimasi harganya.`
    : "Halo Insafi Sports, saya ingin konsultasi pilihan desain jersey.";
  return (
    <>
      <Hero
        eyebrow="OUR CATALOGUE"
        title="KATALOG JERSEY"
        note="Desain jersey sepak bola, futsal, basket, dan e-sport untuk jadi titik awal jersey tim kamu."
      />
      <section className="light-section">
        <div className="container">
          <SectionHeader
            eyebrow="FEATURED DESIGNS"
            title={"PILIH DESAINNYA.\nBUAT JADI\nMILIK TIMMU."}
            note="Pilih referensi, sesuaikan warna, nama, nomor, dan logo tim. Konsultasikan detailnya bersama admin."
          />
          <FeaturedCarousel variant="catalogue" products={catalogueFeaturedProducts} />
        </div>
      </section>
      <section className="light-section library" id="pilihan-desain">
        <div className="container">
          <SectionHeader
            eyebrow="DESIGN LIBRARY"
            title={"KUMPULKAN\nYANG KAMU\nSUKA,\nKIRIM\nSEKALIGUS."}
            note="Tekan ikon hati untuk menyimpan pilihan. Kirim semua desain favoritmu ke admin dalam satu pesan WhatsApp."
          />
          <div className="tabs" role="group" aria-label="Jenis katalog">
            {["Pilihan Desain", "Pilihan Motif", "Produk Jadi"].map((t) => (
              <button
                key={t}
                className={tab === t ? "active" : ""}
                aria-pressed={tab === t}
                onClick={() => {
                  setTab(t);
                  setLimit(16);
                }}
              >
                {t}
                <span className="catalogue-tab-count">
                  {catalogue.filter((p) => p.kind === t).length}
                </span>
              </button>
            ))}
          </div>
          {tab === "Pilihan Desain" && (
            <div
              className="catalogue-design-types"
              role="group"
              aria-label="Tampilan pilihan desain"
            >
              <button
                aria-pressed={designType === "all"}
                onClick={() => {
                  setDesignType("all");
                  setLimit(16);
                }}
              >
                Semua desain
              </button>
              <button
                aria-pressed={designType === "kit"}
                onClick={() => {
                  setDesignType("kit");
                  setLimit(16);
                }}
              >
                Set baju + celana <span>{catalogue.filter((p) => p.fullKit).length}</span>
              </button>
            </div>
          )}
          <p className="catalogue-status" aria-live="polite">
            {visible.length} dari {categoryTotal}{" "}
            {tab === "Pilihan Desain" && designType === "kit"
              ? "set baju + celana"
              : tab.toLowerCase()}
            . Warna, nama, nomor, dan logo bisa disesuaikan.
          </p>
          <div className="catalogue-grid">
            {visible.map((p) => (
              <article key={p.slug} id={p.slug}>
                <div className="catalogue-image">
                  <button
                    className="catalogue-preview"
                    onClick={() => openDetail(p.slug)}
                    aria-label={`Perbesar ${p.name}`}
                  >
                    <ProductImage product={p} alt={`Referensi ${p.name}`} sizes="(max-width: 680px) 50vw, 25vw" />
                  </button>
                  <button
                    aria-label={`${favorites.includes(p.slug) ? "Hapus" : "Simpan"} ${p.name}`}
                    aria-pressed={favorites.includes(p.slug)}
                    className={favorites.includes(p.slug) ? "heart saved" : "heart"}
                    onClick={() => toggle(p.slug)}
                  >
                    {favorites.includes(p.slug) ? "♥" : "♡"}
                  </button>
                </div>
                <div className="catalogue-caption">
                  <div>
                    <b>{p.code}</b>
                    <h3>{p.name}</h3>
                  </div>
                  <button onClick={() => openDetail(p.slug)} aria-label={`Lihat detail ${p.name}`}>
                    Lihat detail
                  </button>
                </div>
              </article>
            ))}
          </div>
          {visible.length === 0 && (
            <p className="empty-catalogue">
              Contoh motif terpisah sedang disiapkan. Konsultasikan referensi motif dengan admin.
            </p>
          )}
          {limit < matchingProducts.length && (
            <button className="load-more" onClick={() => setLimit(limit + 8)}>
              Tampilkan lebih banyak ↓
            </button>
          )}
          <div className="selection-bar">
            <button
              className="selection-count"
              disabled={!saved.length}
              onClick={() => setSelectionOpen(true)}
            >
              ♥ {saved.length} desain dipilih
            </button>
            <div>
              {saved.length > 0 && (
                <button
                  onClick={() =>
                    setFavorites((current) => {
                      try {
                        localStorage.setItem("insafi:favorites:v1", "[]");
                      } catch {
                        // Selection still clears in memory when storage is unavailable.
                      }
                      return [];
                    })
                  }
                >
                  Hapus semua
                </button>
              )}
              {wa(message).length > 6000 ? (
                <button onClick={() => navigator.clipboard?.writeText(message)}>Salin pesan</button>
              ) : (
                <ButtonLink href={wa(message)}>Kirim ke WhatsApp</ButtonLink>
              )}
            </div>
          </div>
        </div>
      </section>
      <Cta
        title="ADA DESAIN YANG COCOK?"
        note="Kirim pilihan desain, bahan, dan jumlah pesananmu. Admin bantu hitungkan."
      />
      {selectionOpen && (
        <Dialog title="Pilihan desain kamu" onClose={() => setSelectionOpen(false)}>
          <div className="saved-designs">
            {saved.map((product) => (
              <div className="saved-design" key={product.slug}>
                <ProductImage product={product} alt="" sizes="64px" />
                <div>
                  <strong>{product.code}</strong>
                  <span>{product.name}</span>
                </div>
                <button
                  onClick={() => toggle(product.slug)}
                  aria-label={`Hapus pilihan ${product.name}`}
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
          {!saved.length && <p>Pilihan desain sudah kosong.</p>}
          <ButtonLink href={wa(message)}>Kirim pilihan ke WhatsApp</ButtonLink>
        </Dialog>
      )}
      {selectedDesign && (
        <Dialog
          title={selectedDesign.name}
          onClose={() =>
            morphPhoto(
              dialogPhoto(),
              () => setDetail(null),
              () => gridPhoto(detail),
            )
          }
        >
          {imageByRole(selectedDesign.images, "full") && (
            <ApiImage
              className="dialog-image"
              image={imageByRole(selectedDesign.images, "full")!}
              alt={`${selectedDesign.kind}: ${selectedDesign.name}`}
              sizes="(max-width: 680px) 100vw, 640px"
            />
          )}
          <p className="catalogue-detail-code">
            {selectedDesign.code} · {selectedDesign.kind}
          </p>
          <p>
            {selectedDesign.description ||
              (selectedDesign.kind === "Pilihan Motif"
                ? "Pilihan motif untuk dikembangkan pada jersey tim. Warna, skala, dan penempatan bisa dikonsultasikan dengan admin."
                : "Referensi tampak depan. Tampak belakang dan detail akhir dapat dikonsultasikan dengan admin.")}
          </p>
          {selectedDesign.palette.length > 0 && (
            <div className="catalogue-palette" aria-label="Palet warna desain">
              {selectedDesign.palette.map((color) => (
                <span key={color} style={{ backgroundColor: color }} title={color} />
              ))}
              <span>Warna dapat disesuaikan</span>
            </div>
          )}
          <div className="catalogue-detail-actions">
            {pairedDesign && (
              <button className="pill" onClick={() => setDetail(pairedDesign.slug)}>
                {selectedDesign.kind === "Pilihan Motif" ? "Lihat contoh jersey" : "Lihat motifnya"}{" "}
                ↗
              </button>
            )}
            {selectedDesign.vectorFile && (
              <a
                className="pill"
                href={selectedDesign.vectorFile}
                download={`${selectedDesign.code}-${selectedDesign.name}.svg`}
              >
                Unduh motif SVG ↓
              </a>
            )}
            <button
              className="pill"
              onClick={() => toggle(selectedDesign.slug)}
              aria-pressed={favorites.includes(selectedDesign.slug)}
            >
              {favorites.includes(selectedDesign.slug) ? "♥ Tersimpan" : "♡ Simpan pilihan"}
            </button>
          </div>
          <ButtonLink
            href={wa(
              `Halo Insafi Sports, saya ingin memakai ${selectedDesign.kind.toLowerCase()} ${selectedDesign.code} — ${selectedDesign.name}. Bisa dibantu menyesuaikan warna, logo, nama, dan nomor tim?\n${origin}/katalog?desain=${selectedDesign.slug}`,
            )}
          >
            Pakai pilihan ini · Chat admin
          </ButtonLink>
        </Dialog>
      )}
    </>
  );
}
function Dialog({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  const previousFocus = useRef(
    typeof document === "undefined" ? null : (document.activeElement as HTMLElement),
  );
  return (
    <AccessibleDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className="dialog site-dialog"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          previousFocus.current?.focus();
        }}
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription className="sr-only">
          Detail pilihan dan gambar Insafi Sports.
        </DialogDescription>
        {children}
      </DialogContent>
    </AccessibleDialog>
  );
}
function Order() {
  const { pricing, steps } = useSiteContent();
  const { consult } = useContactLinks();
  return (
    <>
      <Hero
        eyebrow="CARA PESAN"
        title="HOW TO ORDER"
        note="Dari chat pertama sampai jersey tiba di tangan kamu. Begini alur pemesanan di Insafi Sports."
      />
      <Marquee words={["KONSULTASI", "DESAIN", "DEAL", "PRODUKSI", "KIRIM"]} />
      <section className="light-section order-flow">
        <div className="container order-grid">
          <div>
            <span className="eyebrow">{steps.length} LANGKAH, 4 FASE</span>
            <h2>DARI CHAT PERTAMA SAMPAI PAKET DI TANGAN.</h2>
          </div>
          <div>
            <p>
              Proses jelas dari awal. Mulai dari kebutuhan tim, persetujuan desain, sampai
              pengiriman.
            </p>
            <dl>
              <div>
                <dt>Minimum order</dt>
                <dd>{pricing.minOrder} pcs</dd>
              </div>
              <div>
                <dt>Pembayaran</dt>
                <dd>Konfirmasi ke admin</dd>
              </div>
              <div>
                <dt>Pelunasan</dt>
                <dd>Konfirmasi ke admin</dd>
              </div>
            </dl>
            <ButtonLink href={consult}>Mulai dari langkah 1</ButtonLink>
          </div>
        </div>
        <div className="container">
          <OrderTimeline steps={steps} />
        </div>
      </section>
      <section className="light-section faq">
        <div className="container faq-grid">
          <div className="faq-head">
            <h2>YANG SERING DITANYAKAN</h2>
            <p>Belum terjawab? Tanya langsung ke admin.</p>
            <ButtonLink href={consult} outline>
              Tanya admin
            </ButtonLink>
          </div>
          <div className="faq-list">
            {faqs(pricing).map(([q, a], index) => (
              <details key={q} open={index === 0}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <Cta
        title="SUDAH SIAP MULAI?"
        note="Ceritakan jersey yang kamu inginkan. Admin bantu dari langkah pertama."
      />
    </>
  );
}
function Portfolio() {
  const [filter, setFilter] = useState("Semua");
  const [limit, setLimit] = useState(18);
  const [active, setActive] = useState<number | null>(null);
  const [requestedPhoto, setRequestedPhoto] = useState<number | null>(null);
  const { portfolio } = useSiteContent();
  const { instagram, contact } = useContactLinks();
  const items = portfolio;
  useEffect(() => {
    const photoId = new URLSearchParams(window.location.search).get("foto");
    const index = items.findIndex((photo) => photo.slug === (galleryPhotoAliases[photoId || ""] || photoId));
    if (index >= 0) {
      setLimit(Math.max(18, index + 1));
      setRequestedPhoto(index);
    }
  }, []);
  useEffect(() => {
    if (requestedPhoto === null) return;
    const target = document.querySelector<HTMLButtonElement>(
      `[data-photo-id="${items[requestedPhoto].slug}"]`,
    );
    if (target) {
      target.focus();
      setActive(requestedPhoto);
      setRequestedPhoto(null);
    }
  }, [requestedPhoto, limit]);
  const filtered =
    filter === "Terbaru" ? [...items].sort((a, b) => b.date.localeCompare(a.date)) : items;
  const visible = filtered.slice(0, limit);

  return (
    <>
      <Hero
        eyebrow="DETAIL & FINISHING"
        title={"DETAIL\nJERSEY"}
        note="Lihat lebih dekat: jahitan, kerah, rib, label, dan aplikasi logo jersey."
      />
      <Marquee words={["BORDIR", "DTF", "SUBLIM", "PATCH", "LOGO 3D"]} />
      <section className="light-section">
        <div className="container">
          <SectionHeader
            eyebrow="DETAIL JERSEY"
            title={"LIHAT SAMPAI\nDETAILNYA."}
            note="Klik foto untuk melihat tekstur dan finishing lebih dekat."
          />
          <div className="tabs portfolio-tabs">
            {["Semua", "Terbaru"].map((x) => (
              <button
                key={x}
                className={filter === x ? "active" : ""}
                onClick={() => {
                  setFilter(x);
                  setLimit(18);
                }}
              >
                {x}
              </button>
            ))}
          </div>
          <div className="portfolio-grid">
            {Array.from({ length: 3 }, (_, column) => (
              <div className="portfolio-column" key={column}>
                {visible
                  .map((item, index) => ({ item, index }))
                  .filter(({ index }) => index % 3 === column)
                  .map(({ item, index }) => {
                    const photo = imageByRole(item.images, "main");
                    return (
                      <button
                        className="portfolio-item"
                        style={photo ? { aspectRatio: photo.width / photo.height } : undefined}
                        key={item.slug}
                        data-photo-id={item.slug}
                        aria-label={`Lihat ${item.title}`}
                        onClick={() => setActive(index)}
                      >
                        {photo && (
                          <ApiImage
                            image={photo}
                            alt={item.title}
                            sizes="(max-width: 680px) 50vw, 33vw"
                            loading={index < 3 ? "eager" : "lazy"}
                          />
                        )}
                      </button>
                    );
                  })}
              </div>
            ))}
          </div>
          {limit < filtered.length && (
            <button className="load-more" onClick={() => setLimit(limit + 9)}>
              Lihat lebih banyak ↓
            </button>
          )}
          <p className="portfolio-note">
            Referensi detail dan finishing jersey. Konsultasikan desain dan spesifikasi pilihanmu
            dengan admin.
          </p>
          {instagram && (
            <a className="instagram-link" href={instagram} target="_blank" rel="noopener noreferrer">
              Lihat karya terbaru di Instagram →<br />@{contact?.instagram}
            </a>
          )}
        </div>
      </section>
      <LogoGuide />
      <Cta
        title="TIM KAMU BERIKUTNYA?"
        note="Kirim referensi desain atau ide tim kamu. Kami bantu wujudkan."
      />
      {active !== null && (
        <Dialog title="DETAIL JERSEY" onClose={() => setActive(null)}>
          <div className="lightbox">
            <button
              aria-label="Foto sebelumnya"
              onClick={() => setActive((active + filtered.length - 1) % filtered.length)}
            >
              ←
            </button>
            {imageByRole(filtered[active].images, "full") && (
              <ApiImage image={imageByRole(filtered[active].images, "full")!} alt={filtered[active].title} sizes="100vw" />
            )}
            <button
              aria-label="Foto berikutnya"
              onClick={() => setActive((active + 1) % filtered.length)}
            >
              →
            </button>
          </div>
          <p>Referensi detail. Diskusikan pilihan finishing bersama admin.</p>
        </Dialog>
      )}
    </>
  );
}
function Contact() {
  const { pricing } = useSiteContent();
  const { wa, consult, instagram, contact } = useContactLinks();
  const address = paragraphs(contact?.address ?? "");
  const [topic, setTopic] = useState("Konsultasi desain");
  const [name, setName] = useState("");
  const [team, setTeam] = useState("");
  const [qty, setQty] = useState(pricing.minOrder);
  const message = `Halo Insafi Sports, saya ingin ${topic.toLowerCase()} jersey.${name.trim() ? `\nNama: ${name.trim()}` : ""}${team.trim() ? `\nTim / instansi: ${team.trim()}` : ""}\nPerkiraan jumlah: ${qty} pcs. Bisa dibantu?`;
  return (
    <>
      <Hero
        eyebrow="HUBUNGI KAMI"
        title="CONTACT US"
        note="Tanya harga, pilih bahan, atau diskusikan desain. Admin Insafi siap bantu."
      />
      <section className="light-section">
        <div className="container contact-grid">
          <form
            className="contact-form"
            onSubmit={(e) => {
              e.preventDefault();
              window.open(wa(message), "_blank", "noopener,noreferrer");
            }}
          >
            <span className="eyebrow">LET'S START A CONVERSATION</span>
            <h2>RANGKAI PESAN, KIRIM SEKALI KLIK.</h2>
            <p>Isi kebutuhanmu di bawah. Pesan WhatsApp akan tersusun dan siap kamu kirim.</p>
            <fieldset>
              <legend>Mau ngobrolin apa?</legend>
              <div className="topic-list">
                {[
                  "Konsultasi desain",
                  "Tanya harga",
                  "Cek ukuran",
                  "Pilih bahan",
                  "Mulai order",
                ].map((x) => (
                  <button
                    type="button"
                    key={x}
                    className={topic === x ? "active" : ""}
                    aria-pressed={topic === x}
                    onClick={() => setTopic(x)}
                  >
                    {x}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="form-row">
              <label>
                Nama kamu
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="mis. Rizky"
                />
              </label>
              <label>
                Tim / instansi
                <input
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  placeholder="mis. Tim Garuda"
                />
              </label>
            </div>
            <label htmlFor="qty">Perkiraan jumlah</label>
            <div className="range-row">
              <input
                id="qty"
                type="range"
                min={pricing.minOrder}
                max={Math.max(300, pricing.minOrder)}
                step="1"
                value={qty}
                onChange={(e) => setQty(Number(e.target.value))}
              />
              <output htmlFor="qty">{qty} pcs</output>
            </div>
            <div className="message-preview">
              <small>PESAN UNTUK INSAFI</small>
              <p>{message}</p>
            </div>
            <button type="submit" className="pill form-submit">
              Kirim lewat WhatsApp →
            </button>
          </form>
          <div className="contact-info">
            <div className="contact-cards">
              <a href={consult} target="_blank" rel="noopener noreferrer">
                <small>WHATSAPP</small>
                <b>{contact ? formatPhone(contact.whatsapp) : "Hubungi admin"}</b>
                <span>Konsultasi langsung dengan admin →</span>
              </a>
              {instagram && (
                <a href={instagram} target="_blank" rel="noopener noreferrer">
                  <small>INSTAGRAM</small>
                  <b>@{contact?.instagram}</b>
                  <span>Lihat karya dan kabar terbaru →</span>
                </a>
              )}
              {[
                ["KATALOG", "Cari desainmu", "/katalog"],
                ["MATERIAL", "Kenali bahannya", "/material"],
                ["SIZE GUIDE", "Cek ukuran", "/size-chart"],
              ].map(([k, v, href]) => (
                <a href={href} key={k}>
                  <small>{k}</small>
                  <b>{v}</b>
                  <span>Buka panduan →</span>
                </a>
              ))}
            </div>
            <div className="location">
              <div className="map-art">
                <span>◆</span>
                <strong>BANDUNG</strong>
              </div>
              <div>
                <small>LOKASI</small>
                {address.length ? (
                  <address className="contact-address">
                    {address.map((line) => (
                      <b key={line}>{line}</b>
                    ))}
                  </address>
                ) : (
                  <b>Bandung, Jawa Barat</b>
                )}
                <a href={consult} target="_blank" rel="noopener noreferrer">
                  {address.length ? "Tanya rute ke admin →" : "Tanya alamat ke admin →"}
                </a>
                <p>Konfirmasi lokasi sebelum berkunjung.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Cta
        title="BELUM TAHU MAU MULAI DARI MANA?"
        note="Cukup kirim pesan “mau bikin jersey” ke admin. Sisanya kami bantu pandu."
      />
    </>
  );
}
export function SitePage({ content }: { content: LoadedPage }) {
  return (
    <SiteContentProvider value={content}>
      <SitePageBody page={content.page} />
    </SiteContentProvider>
  );
}
function SitePageBody({ page }: { page: Page }) {
  const locationKey = useRouterState({ select: (state) => state.location.href });
  const { consult } = useContactLinks();
  return (
    <>
      <Header page={page} />
      <main key={locationKey} data-page={page} id="main-content">
        {page === "home" ? (
          <Home />
        ) : page === "katalog" ? (
          <Katalog />
        ) : page === "material" ? (
          <MaterialGuide />
        ) : page === "size" ? (
          <SizeGuide />
        ) : page === "order" ? (
          <Order />
        ) : page === "portfolio" ? (
          <Portfolio />
        ) : (
          <Contact />
        )}
      </main>
      <Footer page={page} />
      <a
        className="floating-wa"
        href={consult}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat Insafi Sports di WhatsApp"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path
            d="M21 11.5a9 9 0 0 1-13.45 7.83L3 20.5l1.2-4.35A9 9 0 1 1 21 11.5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            fill="currentColor"
            d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.372-.025-.52-.074-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.273.297-1.04 1.016-1.04 2.479s1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.71.306 1.263.489 1.694.625.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.247-.694.247-1.29.173-1.413-.074-.124-.272-.198-.57-.347Z"
          />
        </svg>
      </a>
    </>
  );
}

// Old ?foto= links keep working after the gallery moved to CMS slugs.
const galleryPhotoAliases: Record<string, string> = {
  "cream-detail": "detail-collar-v-binding",
  "blue-detail": "detail-raglan-join",
  "label-detail": "detail-neck-woven-label",
  "maroon-detail": "detail-rib-cuff",
  "black-detail": "detail-sublimation-contour",
  "scarlet-detail": "detail-hem-square-patch",
};
/** WhatsApp number (country code 62) shown as "+62 xxx xxxx xxxx". */
const formatPhone = (whatsapp: string) => `+62 ${whatsapp.slice(2).replace(/^(\d{3})(\d{4})(\d+)$/, "$1 $2 $3")}`;
function ProductImage({ product, alt, sizes }: { product: CmsProduct; alt: string; sizes: string }) {
  const image: ApiImageData | null = imageByRole(product.images, "main");
  return image ? <ApiImage image={image} alt={alt} sizes={sizes} loading="lazy" /> : null;
}
