import { useEffect, useRef, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { catalogue } from "@/lib/catalogue";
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
import { PriceGuide } from "./PriceGuide";
import { LogoGuide } from "./LogoGuide";
import { productPhotos, productGallery } from "@/lib/product-photos";
import { catalogueFeaturedProducts } from "@/lib/featured-selection";
import { pageHeroImages } from "@/lib/hero-images";
import { startingJerseyPriceLabel } from "@/lib/quotation";
import { Marquee } from "./Marquee";
import {
  MessageCircle,
  SlidersHorizontal,
  ClipboardCheck,
  PenTool,
  CreditCard,
  Scissors,
  CheckCheck,
  Truck,
} from "lucide-react";
import logo from "@/assets/logo.png";
import logoWhite from "@/assets/logo-white.png";

const phone = "6289654269940";
const instagram = "https://www.instagram.com/insafisports/";
const wa = (message: string) => `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
const consult = wa("Halo Insafi Sports, saya ingin konsultasi jersey custom.");
type Page =
  | "home"
  | "katalog"
  | "material"
  | "size"
  | "order"
  | "portfolio"
  | "about"
  | "contact"
  | "pricing";
const nav: { page: Page; href: string; label: string }[] = [
  { page: "home", href: "/", label: "Home" },
  { page: "katalog", href: "/katalog", label: "Katalog" },
  { page: "pricing", href: "/harga", label: "Harga" },
  { page: "material", href: "/material", label: "Material" },
  { page: "size", href: "/size-chart", label: "Size Chart" },
  { page: "order", href: "/how-to-order", label: "How to Order" },
  { page: "portfolio", href: "/portofolio", label: "Detail Jersey" },
  { page: "about", href: "/about-us", label: "About Us" },
  { page: "contact", href: "/contact", label: "Contact" },
];
const facts = [
  ["12 pcs", "Minimum order"],
  ["4 kelas", "Pilihan bahan"],
  ["Full print", "Jersey custom"],
  ["Bandung", "Insafi Sports"],
];
const orderSteps: [string, string][] = [
  ["Hubungi Admin", "Chat WhatsApp atau DM Instagram. Ceritakan kebutuhan tim kamu."],
  ["Tentukan Spesifikasi", "Pilih model, bahan, kerah, jumlah, dan target pemakaian."],
  ["Konfirmasi Penawaran", "Admin merangkum harga, spesifikasi, dan estimasi pesanan."],
  ["Proses Desain", "Mockup disiapkan dan detail disepakati sebelum produksi."],
  ["Konfirmasi Pembayaran", "Ikuti ketentuan pembayaran yang disampaikan admin."],
  ["Produksi", "Jersey masuk proses cetak, jahit, dan pengecekan hasil."],
  ["Pelunasan", "Konfirmasi ketentuan dan waktu pelunasan dengan admin."],
  ["Pengiriman", "Pesanan dikemas, lalu dikirim melalui ekspedisi."],
];
const faqs = [
  [
    "Berapa minimum pemesanannya?",
    "Minimum yang tercantum saat ini 12 pcs. Konfirmasi kembali dengan admin untuk kebutuhanmu.",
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
    "Lihat pilihan Reguler, Premium, Top Tier, serta Microcool / Ultracool di halaman Material.",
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
      target={href.startsWith("https://wa.me") || href === instagram ? "_blank" : undefined}
      rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
    >
      {children} <span aria-hidden="true">→</span>
    </a>
  );
}
function Header({ page }: { page: Page }) {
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
function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <h2>
            Desain. Jahit.
            <br />
            <em>Kirim.</em>
          </h2>
          <p>Custom jersey untuk tim, sekolah, komunitas, dan setiap cerita di lapangan.</p>
        </div>
        <div className="footer-grid">
          <a className="footer-brand" href="/" aria-label="Insafi Sports, Home">
            <img src={logoWhite} alt="Insafi Sports" />
          </a>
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
            <a href={instagram} target="_blank" rel="noopener noreferrer">
              Instagram @insafisports
            </a>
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
function Hero({
  eyebrow,
  title,
  note,
  image,
}: {
  eyebrow: string;
  title: string;
  note: string;
  image: string;
}) {
  return (
    <section
      className="page-hero"
      style={{
        backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.81), rgba(0,0,0,.1)), url('${image}')`,
      }}
    >
      <div className="container">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{note}</p>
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
  return (
    <>
      <section className="home-hero">
        <div className="container home-hero-inner">
          <div className="home-hero-copy">
            <span className="eyebrow">CUSTOM JERSEY · BANDUNG</span>
            <h1>
              IDENTITAS TIM.
              <br />
              KUALITAS <em>INSAFI.</em>
            </h1>
            <p>Jersey custom untuk tim, sekolah, komunitas, dan kantor.</p>
            <div className="actions">
              <ButtonLink href={consult}>Konsultasi WhatsApp</ButtonLink>
              <ButtonLink href="/katalog" outline>
                Lihat Katalog
              </ButtonLink>
            </div>
            <a className="hero-price-note" href="#harga">
              Jersey custom mulai <b>{startingJerseyPriceLabel}/pcs</b>{" "}
              <span aria-hidden="true">↘</span>
            </a>
          </div>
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
      <HomeOverview steps={orderSteps} />
    </>
  );
}
function Katalog() {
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
    const selectedProduct = catalogue.find((product) => product.id === selectedId);
    if (selectedProduct) {
      setTab(selectedProduct.kind);
      setDesignType(selectedProduct.fullKit ? "kit" : "all");
      setDetail(selectedProduct.id);
    }
  }, []);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("insafi:favorites:v1") || "[]");
      if (Array.isArray(saved))
        setFavorites([
          ...new Set(
            saved.filter(
              (id): id is string => typeof id === "string" && catalogue.some((p) => p.id === id),
            ),
          ),
        ]);
    } catch {
      setFavorites([]);
    }
  }, []);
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
  const selectedDesign = catalogue.find((p) => p.id === detail);
  const pairedDesign = catalogue.find((p) => p.id === selectedDesign?.pairedId);
  const saved = catalogue.filter((p) => favorites.includes(p.id));
  const message = saved.length
    ? `Halo Insafi Sports, saya tertarik dengan ${saved.length} pilihan desain:\n\n${saved.map((p, i) => `${i + 1}. ${p.code} — ${p.name}\n${typeof window === "undefined" ? "https://www.insafisports.com" : window.location.origin}/katalog?desain=${p.id}`).join("\n\n")}\n\nMohon info bahan dan estimasi harganya.`
    : "Halo Insafi Sports, saya ingin konsultasi pilihan desain jersey.";
  return (
    <>
      <Hero
        eyebrow="OUR CATALOGUE"
        title="KATALOG JERSEY"
        note="Desain jersey sepak bola, futsal, basket, dan e-sport untuk jadi titik awal jersey tim kamu."
        image={pageHeroImages.katalog}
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
              <article key={p.id} id={p.id}>
                <div className="catalogue-image">
                  <button
                    className="catalogue-preview"
                    onClick={() => setDetail(p.id)}
                    aria-label={`Perbesar ${p.name}`}
                  >
                    <img
                      src={p.image}
                      alt={`Referensi ${p.name}`}
                      width="800"
                      height="800"
                      loading="lazy"
                    />
                  </button>
                  <button
                    aria-label={`${favorites.includes(p.id) ? "Hapus" : "Simpan"} ${p.name}`}
                    aria-pressed={favorites.includes(p.id)}
                    className={favorites.includes(p.id) ? "heart saved" : "heart"}
                    onClick={() => toggle(p.id)}
                  >
                    {favorites.includes(p.id) ? "♥" : "♡"}
                  </button>
                </div>
                <div className="catalogue-caption">
                  <div>
                    <b>{p.code}</b>
                    <h3>{p.name}</h3>
                  </div>
                  <button onClick={() => setDetail(p.id)} aria-label={`Lihat detail ${p.name}`}>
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
              <div className="saved-design" key={product.id}>
                <img src={product.image} width="64" height="64" alt="" />
                <div>
                  <strong>{product.code}</strong>
                  <span>{product.name}</span>
                </div>
                <button
                  onClick={() => toggle(product.id)}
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
        <Dialog title={selectedDesign.name} onClose={() => setDetail(null)}>
          <img
            className="dialog-image"
            src={selectedDesign.fullImage || selectedDesign.image}
            alt={`${selectedDesign.kind}: ${selectedDesign.name}`}
          />
          <p className="catalogue-detail-code">
            {selectedDesign.code} · {selectedDesign.kind}
          </p>
          <p>
            {selectedDesign.description ||
              (selectedDesign.kind === "Pilihan Motif"
                ? "Pilihan motif untuk dikembangkan pada jersey tim. Warna, skala, dan penempatan bisa dikonsultasikan dengan admin."
                : "Referensi tampak depan. Tampak belakang dan detail akhir dapat dikonsultasikan dengan admin.")}
          </p>
          {selectedDesign.palette && (
            <div className="catalogue-palette" aria-label="Palet warna desain">
              {selectedDesign.palette.map((color) => (
                <span key={color} style={{ backgroundColor: color }} title={color} />
              ))}
              <span>Warna dapat disesuaikan</span>
            </div>
          )}
          <div className="catalogue-detail-actions">
            {pairedDesign && (
              <button className="pill" onClick={() => setDetail(pairedDesign.id)}>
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
              onClick={() => toggle(selectedDesign.id)}
              aria-pressed={favorites.includes(selectedDesign.id)}
            >
              {favorites.includes(selectedDesign.id) ? "♥ Tersimpan" : "♡ Simpan pilihan"}
            </button>
          </div>
          <ButtonLink
            href={wa(
              `Halo Insafi Sports, saya ingin memakai ${selectedDesign.kind.toLowerCase()} ${selectedDesign.code} — ${selectedDesign.name}. Bisa dibantu menyesuaikan warna, logo, nama, dan nomor tim?\n${typeof window === "undefined" ? "https://insafisports.vercel.app" : window.location.origin}/katalog?desain=${selectedDesign.id}`,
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
  return (
    <>
      <Hero
        eyebrow="CARA PESAN"
        title="HOW TO ORDER"
        note="Dari chat pertama sampai jersey tiba di tangan kamu. Begini alur pemesanan di Insafi Sports."
        image={pageHeroImages.order}
      />
      <Marquee words={["KONSULTASI", "DESAIN", "DEAL", "PRODUKSI", "KIRIM"]} />
      <section className="light-section">
        <div className="container order-grid">
          <div>
            <span className="eyebrow">8 LANGKAH</span>
            <h2>
              DARI CHAT
              <br />
              PERTAMA
              <br />
              SAMPAI PAKET
              <br />
              DI TANGAN.
            </h2>
            <p>
              Proses jelas dari awal. Mulai dari kebutuhan tim, persetujuan desain, sampai
              pengiriman.
            </p>
            <dl>
              <div>
                <dt>Minimum order</dt>
                <dd>12 pcs</dd>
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
          <div className="timeline">
            {orderSteps.map(([name, desc], i) => (
              <article key={name}>
                <span className="step-icon" aria-hidden="true">
                  {(() => {
                    const Icon = [
                      MessageCircle,
                      SlidersHorizontal,
                      ClipboardCheck,
                      PenTool,
                      CreditCard,
                      Scissors,
                      CheckCheck,
                      Truck,
                    ][i];
                    return <Icon size={18} />;
                  })()}
                </span>
                <div>
                  <small className="step-number">{String(i + 1).padStart(2, "0")}</small>
                  <h3>{name.toUpperCase()}</h3>
                  <p>{desc}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="light-section faq">
        <div className="container">
          <h2>YANG SERING DITANYAKAN</h2>
          {faqs.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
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
  const items = productGallery;
  useEffect(() => {
    const photoId = new URLSearchParams(window.location.search).get("foto");
    const index = productGallery.findIndex((photo) => photo.id === photoId);
    if (index >= 0) {
      setLimit(Math.max(18, index + 1));
      setRequestedPhoto(index);
    }
  }, []);
  useEffect(() => {
    if (requestedPhoto === null) return;
    const target = document.querySelector<HTMLButtonElement>(
      `[data-photo-id="${productGallery[requestedPhoto].id}"]`,
    );
    if (target) {
      target.focus();
      setActive(requestedPhoto);
      setRequestedPhoto(null);
    }
  }, [requestedPhoto, limit]);
  const filtered =
    filter === "Detail Jersey"
      ? items.filter((x) => x.tag === "Detail Jersey")
      : filter === "Jersey"
        ? items.filter((x) => x.tag === "Jersey")
        : filter === "Terbaru"
          ? [...items].sort((a, b) => b.addedAt.localeCompare(a.addedAt))
          : items;
  const visible = filtered.slice(0, limit);

  return (
    <>
      <Hero
        eyebrow="FOTO PRODUK & DETAIL"
        title={"DETAIL\nJERSEY"}
        note="Lihat foto produk Insafi, dari logo dan kerah sampai tekstur dan finishing."
        image={pageHeroImages.portfolio}
      />
      <Marquee words={["BORDIR", "DTF", "SUBLIM", "PATCH", "LOGO 3D"]} />
      <section className="light-section">
        <div className="container">
          <SectionHeader
            eyebrow="JERSEY & DETAILS"
            title={"LIHAT SAMPAI\nDETAILNYA."}
            note="Klik foto untuk memperbesar. Jelajahi produk dan detail yang ingin kamu lihat lebih dekat."
          />
          <div className="tabs portfolio-tabs">
            {["Semua", "Terbaru", "Jersey", "Detail Jersey"].map((x) => (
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
                  .map(({ item, index }) => (
                    <button
                      className="portfolio-item"
                      style={{ aspectRatio: item.ratio }}
                      key={item.id}
                      data-photo-id={item.id}
                      aria-label={`Lihat ${item.name}`}
                      onClick={() => setActive(index)}
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        loading={index < 3 ? "eager" : "lazy"}
                      />
                    </button>
                  ))}
              </div>
            ))}
          </div>
          {limit < filtered.length && (
            <button className="load-more" onClick={() => setLimit(limit + 9)}>
              Lihat lebih banyak ↓
            </button>
          )}
          <p className="portfolio-note">
            Foto produk dan referensi detail jersey. Konsultasikan desain dan spesifikasi pilihanmu
            dengan admin.
          </p>
          <a className="instagram-link" href={instagram} target="_blank" rel="noopener noreferrer">
            Lihat karya terbaru di Instagram →<br />
            @insafisports
          </a>
        </div>
      </section>
      <LogoGuide />
      <Cta
        title="TIM KAMU BERIKUTNYA?"
        note="Kirim referensi desain atau ide tim kamu. Kami bantu wujudkan."
      />
      {active !== null && (
        <Dialog
          title={filtered[active]?.name || "Referensi desain"}
          onClose={() => setActive(null)}
        >
          <div className="lightbox">
            <button
              aria-label="Foto sebelumnya"
              onClick={() => setActive((active + filtered.length - 1) % filtered.length)}
            >
              ←
            </button>
            <img src={filtered[active].fullImage} alt={filtered[active].name} />
            <button
              aria-label="Foto berikutnya"
              onClick={() => setActive((active + 1) % filtered.length)}
            >
              →
            </button>
          </div>
          <p>Referensi desain. Hubungi admin untuk detail produk.</p>
        </Dialog>
      )}
    </>
  );
}
function About() {
  return (
    <>
      <Hero
        eyebrow="ABOUT INSAFI"
        title="TENTANG INSAFI"
        note="Custom jersey dari Bandung untuk tim, komunitas, sekolah, dan setiap cerita di lapangan."
        image={pageHeroImages.about}
      />
      <section className="about-dark">
        <div className="container">
          <SectionHeader eyebrow="" title={"KENALI INSAFI,\nMULAI DARI DETAILNYA."} />
          <div className="facts dark-facts">
            {facts.map(([n, l], i) => (
              <div key={n}>
                <span className="fact-label">
                  {["MINIMUM ORDER", "PILIHAN BAHAN", "CUSTOM JERSEY", "BERBASIS DI"][i]}
                </span>
                <strong className="fact-value">{n}</strong>
                <span className="fact-note">
                  {
                    [
                      "Untuk kebutuhan jersey tim.",
                      "Reguler sampai Microcool.",
                      "Desain sesuai identitas tim.",
                      "Melayani tim dan komunitas.",
                    ][i]
                  }
                </span>
              </div>
            ))}
          </div>
          <div className="story-grid">
            <div className="story-photos">
              <img
                className="story-primary"
                src={productPhotos.scarletLabel}
                alt="Detail label dan identitas pada jersey Insafi"
                width="1086"
                height="1448"
                loading="lazy"
              />
              <img
                className="story-secondary"
                src={productPhotos.creamDetail}
                alt="Detail kerah jersey cream"
                width="1086"
                height="1448"
                loading="lazy"
              />
            </div>
            <div>
              <span className="eyebrow">WHY INSAFI</span>
              <h2>
                IDENTITAS TIM,
                <br />
                DIPERHATIKAN
                <br />
                SAMPAI DETAIL.
              </h2>
              <p>
                Insafi Sports membantu tim menemukan jersey yang mewakili karakter mereka. Dari
                pilihan bahan, warna, sampai detail desain, semuanya dibicarakan sejak awal.
              </p>
              <div className="values-grid">
                {["DESAIN PERSONAL", "PILIHAN BAHAN", "DETAIL YANG RAPI", "KOMUNIKASI JELAS"].map(
                  (x, i) => (
                    <div key={x}>
                      <small>0{i + 1}</small>
                      <b>{x}</b>
                      <p>
                        {
                          [
                            "Berangkat dari identitas dan kebutuhan tim.",
                            "Sesuaikan tekstur dan kelas bahan.",
                            "Perhatikan kerah, jahitan, dan finishing.",
                            "Spesifikasi dan tahapan dibahas bersama.",
                          ][i]
                        }
                      </p>
                    </div>
                  ),
                )}
              </div>
              <blockquote>Bukan sekadar seragam. Ini cara tim kamu tampil sebagai satu.</blockquote>
            </div>
          </div>
        </div>
      </section>
      <section className="light-section">
        <div className="container">
          <SectionHeader eyebrow="WHAT WE DO" title={"SATU PARTNER,\nBANYAK KEBUTUHAN."} />
          <div className="service-grid">
            {[
              [
                "Jersey Olahraga",
                "Jersey untuk berbagai cabang olahraga, dengan pilihan bahan yang sesuai.",
              ],
              [
                "Tim & Komunitas",
                "Untuk tim, komunitas, atau pendukung dengan desain yang solid dan khas.",
              ],
              ["Instansi & Event", "Jersey untuk kegiatan instansi, acara, atau komunitas."],
            ].map(([x, y]) => (
              <div key={x}>
                <h3>{x}</h3>
                <p>{y}</p>
              </div>
            ))}
          </div>
          <div className="vision-grid">
            <div>
              <span className="eyebrow">OUR VISION</span>
              <h2>
                Membantu setiap tim tampil percaya diri melalui jersey yang nyaman, berkarakter, dan
                mewakili identitas mereka.
              </h2>
            </div>
            <img
              src={productPhotos.blackFront}
              alt="Jersey Arcade Raisey dari koleksi produk Insafi"
            />
          </div>
          <span className="eyebrow">OUR VALUES</span>
          <div className="service-grid values-four">
            {[
              ["KUALITAS DI SETIAP DETAIL", "Dari bahan sampai finishing."],
              ["TERUS BELAJAR", "Terbuka pada ide dan kebutuhan baru."],
              ["PELANGGAN DIDENGAR", "Konsultasi yang jelas sejak awal."],
              ["TIM MAKIN PERCAYA DIRI", "Jersey yang terasa seperti milikmu."],
            ].map(([x, y]) => (
              <div key={x}>
                <h3>{x}</h3>
                <p>{y}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Cta title="MAU NGOBROL DULU SOAL JERSEY TIM KAMU?" />
    </>
  );
}
function Contact() {
  const [topic, setTopic] = useState("Konsultasi desain");
  const [name, setName] = useState("");
  const [team, setTeam] = useState("");
  const [qty, setQty] = useState(12);
  const message = `Halo Insafi Sports, saya ingin ${topic.toLowerCase()} jersey.${name.trim() ? `\nNama: ${name.trim()}` : ""}${team.trim() ? `\nTim / instansi: ${team.trim()}` : ""}\nPerkiraan jumlah: ${qty} pcs. Bisa dibantu?`;
  return (
    <>
      <Hero
        eyebrow="HUBUNGI KAMI"
        title="CONTACT US"
        note="Tanya harga, pilih bahan, atau diskusikan desain. Admin Insafi siap bantu."
        image={pageHeroImages.contact}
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
                min="12"
                max="300"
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
                <b>+62 896 5426 9940</b>
                <span>Konsultasi langsung dengan admin →</span>
              </a>
              <a href={instagram} target="_blank" rel="noopener noreferrer">
                <small>INSTAGRAM</small>
                <b>@insafisports</b>
                <span>Lihat karya dan kabar terbaru →</span>
              </a>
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
                <b>Bandung, Jawa Barat</b>
                <a href={consult} target="_blank" rel="noopener noreferrer">
                  Tanya alamat ke admin →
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
export function SitePage({ page }: { page: Page }) {
  const locationKey = useRouterState({ select: (state) => state.location.href });
  return (
    <>
      <Header page={page} />
      <main key={locationKey} data-page={page} id="main-content">
        {page === "home" ? (
          <Home />
        ) : page === "katalog" ? (
          <Katalog />
        ) : page === "pricing" ? (
          <PriceGuide />
        ) : page === "material" ? (
          <MaterialGuide />
        ) : page === "size" ? (
          <SizeGuide />
        ) : page === "order" ? (
          <Order />
        ) : page === "portfolio" ? (
          <Portfolio />
        ) : page === "about" ? (
          <About />
        ) : (
          <Contact />
        )}
      </main>
      <Footer />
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
