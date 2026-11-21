import { useEffect, useRef, useState } from "react";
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
import { OrderCardStack } from "./OrderCardStack";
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
import vintageCollar from "@/assets/instagram/basket-vintage-cream-2.jpg";
import printedDetail from "@/assets/instagram/football-instagram-slide-1.jpg";

const phone = "6289654269940";
const instagram = "https://www.instagram.com/insafisports/";
const wa = (message: string) => `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
const consult = wa("Halo Insafi Sports, saya ingin konsultasi jersey custom.");
type Page = "home" | "katalog" | "material" | "size" | "order" | "portfolio" | "about" | "contact";
const nav: { page: Page; href: string; label: string }[] = [
  { page: "home", href: "/", label: "Home" },
  { page: "katalog", href: "/katalog", label: "Katalog" },
  { page: "material", href: "/material", label: "Material" },
  { page: "size", href: "/size-chart", label: "Size Chart" },
  { page: "order", href: "/how-to-order", label: "How to Order" },
  { page: "portfolio", href: "/portofolio", label: "Portofolio" },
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
    return () => window.removeEventListener("keydown", close);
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
          <a href="/">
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
  const categories = [
    ["SPORT", "/media/remake/details/jersey-hanging.webp", "/katalog"],
    ["APPAREL", "/media/remake/details/polo-black.webp", "/katalog"],
    ["CUSTOM", "/media/remake/custom-hanging.webp", "/katalog"],
    ["DAILY", "/media/remake/details/polo-blue.webp", "/katalog"],
    ["TIMELESS", "/media/remake/timeless.webp", "/katalog"],
    ["STYLISH", "/media/remake/stylish.webp", "/katalog"],
  ];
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
      <section className="light-section">
        <div className="container">
          <SectionHeader
            eyebrow="OUR COLLECTION"
            title={"PILIH\nGAYANYA,\nKAMI YANG\nJAHIT."}
            note="Berbagai pilihan jersey dan apparel custom yang bisa disesuaikan dengan kebutuhan tim kamu."
          />
          <div className="category-grid">
            {categories.map(([name, image, href], i) => (
              <a
                className={`category-tile tile-${i}`}
                key={name}
                href={href}
                style={{
                  backgroundImage: `linear-gradient(0deg, rgba(0,0,0,.55), transparent 55%), url('${image}')`,
                }}
              >
                <strong>{name}</strong>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="light-section featured">
        <div className="container">
          <SectionHeader
            eyebrow="PRODUK UNGGULAN"
            title={"JERSEY CUSTOM,\nUNTUK SATU TIM.\nMULAI 12 PCS."}
            note="Pilih desain, tentukan bahan, dan wujudkan jersey tim kamu bersama Insafi Sports."
          />
          <FeaturedCarousel />
          <h3 className="details-tag">
            CLEAR DETAILS.
            <br />
            FROM THE FIRST CHAT.
          </h3>
          <div className="facts">
            {facts.map(([n, l]) => (
              <div key={n}>
                <strong>{n}</strong>
                <span>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="why">
        <div className="container">
          <SectionHeader
            eyebrow="WHY INSAFI"
            title="Why Insafi?"
            note="Alasan kenapa banyak tim dan komunitas mempercayakan jersey custom-nya ke Insafi Sports."
          />
          <div className="why-grid">
            <img
              src="/media/remake/why-detail.webp"
              alt="Detail tekstur jersey bermotif kontur"
              width="1122"
              height="1402"
              loading="lazy"
            />
            <div>
              {[
                "Desain sesuai identitas tim",
                "Pilihan bahan sesuai kebutuhan",
                "Pilihan bahan beragam",
                "Jahitan rapi, lolos QC",
                "Detail sesuai kebutuhan",
                "Konsultasi sampai siap produksi",
              ].map((x, i) => (
                <details key={x} open={i === 0}>
                  <summary>
                    <span>0{i + 1}</span>
                    {x}
                  </summary>
                  <p>
                    Konsultasikan detail {x.toLowerCase()} bersama admin untuk menyesuaikan
                    kebutuhan tim.
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="light-section home-order">
        <div className="container home-order-grid">
          <div>
            <h2>
              HOW TO
              <br />
              ORDER
            </h2>
            <p>Ikuti panduan pemesanan jersey custom di Insafi Sports dengan mudah.</p>
            <ButtonLink href="/how-to-order">Lihat panduan lengkap</ButtonLink>
          </div>
          <OrderCardStack steps={orderSteps} />
        </div>
      </section>
      <section className="home-banner">
        <div className="container">
          <h2>
            SIAP BIKIN JERSEY
            <br />
            TIM KAMU?
          </h2>
          <p>
            Wujudkan jersey custom untuk tim, komunitas, atau organisasi kamu bersama Insafi Sports.
          </p>
          <div className="actions">
            <ButtonLink href={consult}>Konsultasi sekarang</ButtonLink>
            <ButtonLink href="/katalog" outline>
              Lihat katalog
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
function Katalog() {
  const [tab, setTab] = useState("Pilihan Desain");
  const [limit, setLimit] = useState(16);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [detail, setDetail] = useState<string | null>(null);
  const [selectionOpen, setSelectionOpen] = useState(false);
  useEffect(() => {
    const selectedId = new URLSearchParams(window.location.search).get("desain");
    const selectedProduct = catalogue.find((product) => product.id === selectedId);
    if (selectedProduct) {
      setTab(selectedProduct.kind);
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
  const visible = catalogue.filter((p) => p.kind === tab).slice(0, limit);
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
        image="/media/remake/team-hero.webp"
      />
      <section className="light-section">
        <div className="container">
          <SectionHeader
            eyebrow="FEATURED DESIGNS"
            title={"PILIH DESAINNYA.\nBUAT JADI\nMILIK TIMMU."}
            note="Pilih referensi, sesuaikan warna, nama, nomor, dan logo tim. Konsultasikan detailnya bersama admin."
          />
          <FeaturedCarousel variant="catalogue" />
        </div>
      </section>
      <section className="light-section library">
        <div className="container">
          <SectionHeader
            eyebrow="DESIGN LIBRARY"
            title={"KUMPULKAN\nYANG KAMU\nSUKA,\nKIRIM\nSEKALIGUS."}
            note="Tekan ikon hati untuk menyimpan pilihan. Kirim semua desain favoritmu ke admin dalam satu pesan WhatsApp."
          />
          <div className="tabs" role="group" aria-label="Jenis katalog">
            {["Pilihan Desain", "Pilihan Motif", "Set Lengkap"].map((t) => (
              <button
                key={t}
                className={tab === t ? "active" : ""}
                onClick={() => {
                  setTab(t);
                  setLimit(16);
                }}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="catalogue-grid">
            {visible.map((p) => (
              <article key={p.id} id={p.id}>
                <div className="catalogue-image">
                  <img src={p.image} alt={`Referensi ${p.name}`} loading="lazy" />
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
                  <b>{p.code}</b>
                  <button onClick={() => setDetail(p.id)}>Lihat detail</button>
                </div>
              </article>
            ))}
          </div>
          {visible.length === 0 && (
            <p className="empty-catalogue">
              Contoh motif terpisah sedang disiapkan. Konsultasikan referensi motif dengan admin.
            </p>
          )}
          {limit < catalogue.filter((p) => p.kind === tab).length && (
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
      {detail && (
        <Dialog
          title={catalogue.find((p) => p.id === detail)?.name || "Detail desain"}
          onClose={() => setDetail(null)}
        >
          <img
            className="dialog-image"
            src={catalogue.find((p) => p.id === detail)?.image}
            alt="Tampilan depan desain"
          />
          <p>
            Referensi tampak depan. Tampak belakang dan detail akhir dapat dikonsultasikan dengan
            admin.
          </p>
          <ButtonLink
            href={wa(
              `Halo Insafi Sports, saya ingin tanya desain ${catalogue.find((p) => p.id === detail)?.code}.`,
            )}
          >
            Tanya desain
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
        image="/media/remake/order-hero.webp"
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
  const items = [
    ["details/embroidery-cream", "Bordir benang ivory", "Detail Jersey", 209 / 276],
    ["details/hem-stitch", "Jahitan tepi jersey", "Detail Jersey", 209 / 134],
    ["detail-embroidery", "Bordir Insafi pada jersey navy", "Detail Jersey", 209 / 222],
    [vintageCollar, "Detail kerah dan printing jersey cream", "Detail Jersey", 209 / 129],
    ["details/cuff-black", "Finishing rib pada lengan", "Detail Jersey", 209 / 204],
    ["custom-hanging", "Pilihan jersey custom", "Jersey", 209 / 120],
    ["details/collar-burgundy", "Kerah dan label jersey burgundy", "Detail Jersey", 198 / 242],
    ["details/folded-kits", "Set jersey navy, burgundy dan cream", "Jersey", 198 / 126],
    ["timeless", "Detail kerah klasik", "Detail Jersey", 198 / 264],
    ["details/sublimation-blue", "Detail sublimasi biru", "Detail Jersey", 198 / 120],
    ["detail-collar", "Detail kerah dan label", "Detail Jersey", 198 / 215],
    [printedDetail, "Detail printing jersey motif gelap", "Detail Jersey", 198 / 118],
    ["why-detail", "Motif kontur dan jahitan", "Detail Jersey", 206 / 260],
    ["details/jersey-hanging", "Jersey burgundy dan navy", "Jersey", 206 / 134],
    ["stylish", "Tekstur dan finishing", "Detail Jersey", 206 / 240],
    ["details/jersey-flatlay", "Set jersey hijau dan cream", "Jersey", 206 / 132],
    ["fabric-hero", "Tekstur rajut dan bordir", "Detail Jersey", 206 / 177],
    ["size-hero", "Potongan jersey hitam", "Jersey", 206 / 142],
  ].map(([asset, name, tag, ratio], i) => ({
    id: `concept-${i + 1}`,
    image: String(asset).startsWith("/") ? String(asset) : `/media/remake/${asset}.webp`,
    name: String(name),
    tag: String(tag),
    ratio: Number(ratio),
    addedAt: "2026-11-21",
  }));
  const filtered =
    filter === "Detail Jersey"
      ? items.filter((x) => x.tag === "Detail Jersey")
      : filter === "Jersey"
        ? items.filter((x) => x.tag === "Jersey")
        : filter === "Terbaru"
          ? [...items].sort((a, b) => b.addedAt.localeCompare(a.addedAt))
          : items;
  const visible = filtered.slice(0, limit);
  const columnSize = Math.ceil(visible.length / 3);
  return (
    <>
      <Hero
        eyebrow="OUR PORTFOLIO"
        title={"DIPAKAI DI\nLAPANGAN"}
        note="Pilihan jersey, bordir, dan finishing untuk identitas tim kamu."
        image="/media/remake/fabric-hero.webp"
      />
      <Marquee words={["FOOTBALL", "FUTSAL", "BASKET", "COMMUNITY"]} />
      <section className="light-section">
        <div className="container">
          <SectionHeader
            eyebrow="JERSEY & DETAILS"
            title={"INSPIRASI\nUNTUK\nIDENTITAS\nTIMMU."}
            note="Jelajahi pilihan desain dan detail bahan sebagai inspirasi untuk jersey tim kamu."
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
                {visible.slice(column * columnSize, (column + 1) * columnSize).map((item, i) => (
                  <button
                    className="portfolio-item"
                    style={{ aspectRatio: item.ratio }}
                    key={item.id}
                    aria-label={`Lihat ${item.name}`}
                    onClick={() => setActive(column * columnSize + i)}
                  >
                    <img src={item.image} alt={`Referensi ${item.name}`} loading="eager" />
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
            Pilihan foto produk dan konsep detail jersey untuk referensi desain. Tanyakan
            dokumentasi pesanan lainnya kepada admin.
          </p>
          <a className="instagram-link" href={instagram} target="_blank" rel="noopener noreferrer">
            Lihat karya terbaru di Instagram →<br />
            @insafisports
          </a>
        </div>
      </section>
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
            <img src={filtered[active].image} alt={filtered[active].name} />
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
        image="/media/remake/about-hands.webp"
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
                src="/media/remake/detail-embroidery.webp"
                alt="Detail bordir pada bahan jersey navy"
                width="1086"
                height="1448"
                loading="lazy"
              />
              <img
                className="story-secondary"
                src="/media/remake/detail-collar.webp"
                alt="Detail kerah jersey burgundy"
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
              src="/media/remake/details/folded-kits.webp"
              alt="Detail set jersey navy, burgundy dan cream"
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
        image="/media/remake/fabric-hero.webp"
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
  return (
    <>
      <Header page={page} />
      <main data-page={page}>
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
        WA
      </a>
    </>
  );
}
