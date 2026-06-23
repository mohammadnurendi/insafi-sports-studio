import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowUpRight, MessageCircle, Instagram, Globe, Check, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  products,
  type Product,
  tiers,
  type Tier,
  jerseyPrices,
  celanaPrices,
  addOns,
  sizeAdds,
  materials,
  steps,
  formatIDR,
} from "@/lib/insafi-data";
import logo from "@/assets/logo.png";
import logoWhite from "@/assets/logo-white.png";

const WA_URL =
  "https://wa.me/6289654269940?text=Halo%20Insafi%20Sports,%20saya%20mau%20konsultasi%20jersey%20custom";

const nav = [
  { href: "#katalog", label: "Katalog" },
  { href: "#harga", label: "Harga" },
  { href: "#bahan", label: "Bahan" },
  { href: "#order", label: "Cara Order" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const },
  }),
};

const productImageBackgrounds: Partial<Record<Product["id"], string>> = {
  "matchday-blue": "bg-muted",
  "court-classic": "bg-muted",
};

const getProductImageBackground = (id: Product["id"]) =>
  productImageBackgrounds[id] ?? "bg-white";

const coverProductImages = new Set([
  "arcade-raisey",
  "vintage-cream",
  "maroon-motion",
  "scarlet-detail",
  "blue-prospect",
]);

const getProductImageFit = (id: Product["id"]) =>
  coverProductImages.has(id) ? "object-cover p-0" : "object-contain p-2";

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-6xl items-center justify-between px-5">
        <a href="#home" className="flex items-center gap-2">
          <img src={logo} alt="Insafi Sports" className="h-9 w-auto" />
        </a>
        <nav className="hidden items-center gap-8 text-sm font-semibold text-muted-foreground md:flex">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className="transition-colors hover:text-foreground">
              {n.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a
            href={WA_URL}
            target="_blank"
            rel="noopener"
            className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground shadow-[var(--shadow-lime)] transition-transform hover:-translate-y-0.5"
          >
            Konsultasi <ArrowUpRight className="h-4 w-4" />
          </a>
          <button
            onClick={() => setOpen((v) => !v)}
            className="grid h-10 w-10 place-items-center rounded-lg border border-border md:hidden"
            aria-label="Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border bg-background md:hidden"
          >
            <div className="flex flex-col gap-1 px-5 py-3 text-sm font-semibold">
              {nav.map((n) => (
                <a
                  key={n.href}
                  href={n.href}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-2 py-2.5 text-foreground hover:bg-muted"
                >
                  {n.label}
                </a>
              ))}
              <a href={WA_URL} target="_blank" rel="noopener" className="mt-1 rounded-md bg-primary px-3 py-2.5 text-center text-primary-foreground">
                Konsultasi WhatsApp
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero() {
  return (
    <section id="home" className="relative overflow-hidden" style={{ background: "var(--gradient-hero)" }}>
      <div className="absolute inset-0 grid-pattern opacity-40" aria-hidden />
      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-20 md:grid-cols-[1.1fr_0.9fr] md:py-28">
        <div>
          <motion.div initial="hidden" animate="show" variants={fadeUp} className="skew-tag text-xs font-bold uppercase tracking-[0.2em] text-[var(--charcoal)]">
            Custom Jersey & Apparel
          </motion.div>
          <motion.h1
            initial="hidden"
            animate="show"
            custom={1}
            variants={fadeUp}
            className="mt-5 font-display text-[clamp(2.4rem,5.5vw,4.4rem)] font-bold leading-[0.98]"
          >
            Jersey custom yang terlihat{" "}
            <span className="highlight-mark">rapi, premium,</span>{" "}
            dan siap tanding.
          </motion.h1>
          <motion.p initial="hidden" animate="show" custom={2} variants={fadeUp} className="mt-6 max-w-xl text-base text-muted-foreground md:text-lg">
            Insafi Sports membantu tim, komunitas, sekolah, kantor, dan brand membuat jersey dengan desain, jahitan, packaging, serta konsultasi bahan yang jelas dari awal.
          </motion.p>
          <motion.div initial="hidden" animate="show" custom={3} variants={fadeUp} className="mt-8 flex flex-wrap gap-3">
            <a href="#harga" className="inline-flex items-center gap-2 rounded-lg bg-[var(--charcoal)] px-5 py-3.5 text-sm font-bold text-[var(--charcoal-foreground)] transition-transform hover:-translate-y-0.5">
              Lihat Pricelist
            </a>
            <a href="#katalog" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-3.5 text-sm font-bold text-foreground transition-transform hover:-translate-y-0.5">
              Eksplor Katalog
            </a>
          </motion.div>
          <motion.div initial="hidden" animate="show" custom={4} variants={fadeUp} className="mt-10 grid max-w-md grid-cols-3 gap-6">
            {[
              ["12 pcs", "Minimum order"],
              ["2026", "Update harga"],
              ["Full", "Desain & packaging"],
            ].map(([s, l]) => (
              <div key={l} className="border-l-2 border-primary pl-3">
                <div className="font-display text-2xl font-bold text-[var(--charcoal)]">{s}</div>
                <div className="text-xs text-muted-foreground">{l}</div>
              </div>
            ))}
          </motion.div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <div className="col-span-2 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
              <div className="text-[10px] font-bold uppercase tracking-[0.25em] text-muted-foreground">
                Insafi Sports — Est. Workshop
              </div>
              <div className="mt-3 font-display text-2xl font-bold leading-tight text-foreground sm:text-3xl">
                Desain. Jahit. <span className="text-primary">Kirim.</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">
                Workflow rapi dari mockup digital, approval, sampai jersey siap kandang & tandang.
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-[var(--charcoal)] p-4 text-[var(--charcoal-foreground)] sm:p-5">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">Lead time</div>
              <div className="mt-2 font-display text-3xl font-bold sm:text-4xl">14<span className="text-primary">d</span></div>
              <div className="mt-1 text-xs text-white/60">Rata-rata produksi</div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Revisi desain</div>
              <div className="mt-2 font-display text-3xl font-bold text-foreground sm:text-4xl">∞</div>
              <div className="mt-1 text-xs text-muted-foreground">Sampai oke</div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Bahan</div>
              <div className="mt-2 font-display text-xl font-bold text-foreground sm:text-2xl">6+ pilihan</div>
              <div className="mt-1 text-xs text-muted-foreground">Dryfit · Serena · Milano</div>
            </div>
            <div className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Garansi</div>
              <div className="mt-2 font-display text-xl font-bold text-foreground sm:text-2xl">Reprint</div>
              <div className="mt-1 text-xs text-muted-foreground">Untuk cacat produksi</div>
            </div>
          </div>
        </motion.div>
      </div>
      <div className="border-y border-border bg-card/60 py-3 text-xs font-bold uppercase tracking-[0.25em] text-muted-foreground">
        <div className="flex animate-[marquee_30s_linear_infinite] gap-12 whitespace-nowrap px-5">
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k} className="flex gap-12">
              <span>Football</span><span>•</span>
              <span>Futsal</span><span>•</span>
              <span>Basket</span><span>•</span>
              <span>E-Sport</span><span>•</span>
              <span>Komunitas</span><span>•</span>
              <span>Sekolah</span><span>•</span>
              <span>Kantor</span><span>•</span>
              <span>Event</span><span>•</span>
            </span>
          ))}
        </div>
      </div>
      <style>{`@keyframes marquee {0%{transform:translateX(0)}100%{transform:translateX(-50%)}}`}</style>
    </section>
  );
}

function SectionTitle({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6 }}
    >
      <div className="skew-tag text-xs font-bold uppercase tracking-[0.2em] text-[var(--charcoal)]">{eyebrow}</div>
      <h2 className="mt-4 max-w-2xl font-display text-[clamp(2rem,4.2vw,3.4rem)] font-bold leading-[1.02]">
        {title}
      </h2>
      {lead && <p className="mt-4 max-w-2xl text-muted-foreground">{lead}</p>}
    </motion.div>
  );
}

function ProductCard({ p, onOpen, i }: { p: Product; onOpen: () => void; i: number }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -6 }}
      className="group relative overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm transition-shadow hover:shadow-[var(--shadow-elegant)]"
    >
      <div className={`relative aspect-[4/5] overflow-hidden ${getProductImageBackground(p.id)}`}>
        <img
          src={p.image}
          alt={p.name}
          loading="lazy"
          className={`h-full w-full transition-transform duration-700 group-hover:scale-105 ${getProductImageFit(p.id)}`}
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-4">
          <span className="inline-block rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
            {p.category}
          </span>
        </div>
        <div className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-background/95 text-foreground opacity-0 transition-opacity group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4" />
        </div>
        {p.gallery && p.gallery.length > 1 && (
          <div className="absolute left-3 top-3 rounded-full bg-background/95 px-2.5 py-1 text-[10px] font-bold text-foreground shadow-sm">
            {p.gallery.length} slide
          </div>
        )}
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-bold">{p.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{p.tagline}</p>
        <div className="mt-3 flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Mulai</span>
          <span className="font-bold text-foreground">Rp {formatIDR(p.startingPrice)}</span>
        </div>
      </div>
    </motion.button>
  );
}

function ProductGallery({ product, gallery }: { product: Product; gallery: string[] }) {
  const [active, setActive] = useState(0);
  const hasMany = gallery.length > 1;

  useEffect(() => {
    setActive(0);
  }, [product.id]);

  return (
    <>
      <img
        src={gallery[active] ?? product.image}
        alt={hasMany ? `${product.name} slide ${active + 1}` : product.name}
        className="absolute inset-0 h-full w-full object-contain p-3"
      />
      {hasMany && (
        <>
          <button
            type="button"
            onClick={() => setActive((value) => (value === 0 ? gallery.length - 1 : value - 1))}
            className="absolute left-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-foreground shadow-sm transition-colors hover:bg-white"
            aria-label="Slide sebelumnya"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setActive((value) => (value + 1) % gallery.length)}
            className="absolute right-3 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-foreground shadow-sm transition-colors hover:bg-white"
            aria-label="Slide berikutnya"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/35 px-2 py-1 backdrop-blur-sm">
            {gallery.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => setActive(index)}
                className={`h-1.5 rounded-full transition-all ${active === index ? "w-4 bg-white" : "w-1.5 bg-white/60"}`}
                aria-label={`Buka slide ${index + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}

function ProductModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const gallery = product?.gallery?.length ? product.gallery : product ? [product.image] : [];

  return (
    <Dialog open={!!product} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] max-w-3xl overflow-y-auto p-0 sm:rounded-2xl">
        {product && (
          <div className="grid md:grid-cols-[1.05fr_1fr]">
            <div className={`relative aspect-square ${getProductImageBackground(product.id)} md:aspect-auto md:min-h-[480px]`}>
              <ProductGallery product={product} gallery={gallery} />
              <div className="absolute left-4 top-4">
                <span className="rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                  {product.category}
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-4 p-6 md:p-7">
              <DialogHeader className="text-left">
                <DialogTitle className="font-display text-2xl font-bold">{product.name}</DialogTitle>
                <DialogDescription className="text-sm">{product.tagline}</DialogDescription>
              </DialogHeader>
              <p className="text-sm text-muted-foreground">{product.description}</p>

              <div className="rounded-xl border border-border bg-muted/40 p-4">
                <div className="text-xs uppercase tracking-wider text-muted-foreground">Mulai dari</div>
                <div className="mt-1 font-display text-3xl font-bold text-foreground">
                  Rp {formatIDR(product.startingPrice)}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">/ pcs</span>
                </div>
                <div className="mt-2 text-xs text-muted-foreground">
                  Rekomendasi bahan: <span className="font-semibold text-foreground">{product.recommendedFabric}</span>
                </div>
              </div>

              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Fitur</div>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {product.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-4 w-4 text-primary" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Palet warna</div>
                <div className="mt-2 flex gap-2">
                  {product.colors.map((c) => (
                    <span key={c} className="h-7 w-7 rounded-full border border-border" style={{ background: c }} />
                  ))}
                </div>
              </div>

              <a
                href={`https://wa.me/6289654269940?text=Halo%20Insafi,%20saya%20tertarik%20desain%20${encodeURIComponent(product.name)}`}
                target="_blank"
                rel="noopener"
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-bold text-primary-foreground transition-transform hover:-translate-y-0.5"
              >
                <MessageCircle className="h-4 w-4" /> Konsultasi desain ini
              </a>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Catalog() {
  const cats = ["Semua", "Football", "Futsal", "Basket", "E-Sport"] as const;
  const [filter, setFilter] = useState<(typeof cats)[number]>("Semua");
  const [active, setActive] = useState<Product | null>(null);
  const filtered = filter === "Semua" ? products : products.filter((p) => p.category === filter);

  return (
    <section id="katalog" className="border-t border-border bg-muted/30 py-20 md:py-28">
      <div className="mx-auto w-full max-w-6xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle
            eyebrow="Katalog Desain"
            title="Referensi visual untuk mulai briefing."
            lead="Klik desain untuk lihat detail, rekomendasi bahan, dan harga mulai."
          />
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (
              <button
                key={c}
                onClick={() => setFilter(c)}
                className={`rounded-full border px-4 py-2 text-xs font-bold transition-colors ${
                  filter === c
                    ? "border-[var(--charcoal)] bg-[var(--charcoal)] text-[var(--charcoal-foreground)]"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {filtered.map((p, i) => (
              <ProductCard key={p.id} p={p} i={i} onOpen={() => setActive(p)} />
            ))}
          </AnimatePresence>
        </div>
      </div>
      <ProductModal product={active} onClose={() => setActive(null)} />
    </section>
  );
}

function PriceTable({ title, data }: { title: string; data: Record<string, Record<Tier, number>> }) {
  const [tier, setTier] = useState<Tier>("12-49");
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6 }}
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-[var(--charcoal)] px-5 py-4 text-[var(--charcoal-foreground)]">
        <h3 className="font-display text-lg font-bold">{title}</h3>
        <div className="flex flex-wrap gap-1">
          {tiers.map((t) => (
            <button
              key={t}
              onClick={() => setTier(t)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                tier === t ? "bg-primary text-primary-foreground" : "text-white/60 hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="px-5 py-3 font-semibold">Kain</th>
              {tiers.map((t) => (
                <th
                  key={t}
                  className={`px-3 py-3 text-right font-semibold ${tier === t ? "text-foreground" : ""}`}
                >
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Object.entries(data).map(([fabric, prices]) => (
              <tr key={fabric} className="border-t border-border transition-colors hover:bg-muted/40">
                <td className="px-5 py-3 font-semibold text-foreground">{fabric}</td>
                {tiers.map((t) => (
                  <td
                    key={t}
                    className={`px-3 py-3 text-right tabular-nums ${
                      tier === t ? "bg-primary/15 font-bold text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {formatIDR(prices[t])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
        Harga per pcs · sudah termasuk desain & packaging
      </div>
    </motion.div>
  );
}

function Pricing() {
  return (
    <section id="harga" className="py-20 md:py-28">
      <div className="mx-auto w-full max-w-6xl px-5">
        <SectionTitle
          eyebrow="Pricelist Juni 2026"
          title="Harga jelas per pcs, transparan tanpa hidden cost."
          lead="Pilih tier jumlah pcs di atas tabel untuk melihat harga yang berlaku."
        />

        <div className="mt-10 grid gap-6">
          <PriceTable title="Jersey" data={jerseyPrices} />
          <PriceTable title="Celana" data={celanaPrices} />
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-[1.4fr_1fr]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-border bg-card p-6"
          >
            <h3 className="font-display text-lg font-bold">Add-on</h3>
            <p className="mt-1 text-xs text-muted-foreground">Tambahan opsional di luar harga dasar.</p>
            <ul className="mt-4 divide-y divide-border">
              {addOns.map((a) => (
                <li key={a.name} className="flex items-center justify-between py-2.5">
                  <div>
                    <div className="text-sm font-semibold">{a.name}</div>
                    {a.note && <div className="text-xs text-muted-foreground">{a.note}</div>}
                  </div>
                  <div className="font-bold tabular-nums text-primary-foreground">
                    <span className="rounded-md bg-primary px-2 py-1 text-xs">+{formatIDR(a.price)}</span>
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="rounded-2xl border border-border bg-card p-6"
          >
            <h3 className="font-display text-lg font-bold">Ukuran Tambahan</h3>
            <p className="mt-1 text-xs text-muted-foreground">Untuk ukuran di atas XL.</p>
            <ul className="mt-4 grid grid-cols-2 gap-3">
              {sizeAdds.map((s) => (
                <li key={s.size} className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5">
                  <span className="text-sm font-bold">{s.size}</span>
                  <span className="text-xs font-bold text-foreground">+{formatIDR(s.price)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 rounded-xl border border-border bg-muted/40 p-4 text-xs leading-relaxed text-muted-foreground">
              <strong className="text-foreground">Info penting:</strong> Min. order 12 pcs per desain.
              Gratis ongkir wilayah Bandung Raya. Luar Bandung mengikuti tarif ekspedisi.
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Materials() {
  return (
    <section id="bahan" className="border-t border-border bg-muted/30 py-20 md:py-28">
      <div className="mx-auto w-full max-w-6xl px-5">
        <SectionTitle eyebrow="Keterangan Bahan" title="Pilih material sesuai karakter tim." />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {materials.map((m, i) => {
            return (
              <motion.article
                key={m.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 transition-shadow hover:shadow-[var(--shadow-elegant)]"
              >
                <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary/10 transition-transform group-hover:scale-150" />
                <div className="relative flex items-center justify-between">
                  <span className="font-display text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
                    0{i + 1}
                  </span>
                  <span className="h-1.5 w-8 rounded-full bg-primary" />
                </div>
                <h3 className="relative mt-5 font-display text-lg font-bold">{m.name}</h3>
                <p className="relative mt-1 text-sm text-muted-foreground">{m.desc}</p>
                <div className="relative mt-3 flex flex-wrap gap-1.5">
                  {m.items.map((it) => (
                    <span key={it} className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground">
                      {it}
                    </span>
                  ))}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Order() {
  return (
    <section id="order" className="py-20 md:py-28">
      <div className="mx-auto w-full max-w-6xl px-5">
        <SectionTitle
          eyebrow="Cara Order"
          title="Alur sederhana dari briefing sampai kirim."
          lead="Lima langkah jelas — tanpa drama, tanpa biaya tersembunyi."
        />

        <div className="relative mt-12">
          <div className="absolute left-0 right-0 top-7 hidden h-px bg-border md:block" />
          <motion.div
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
            className="absolute left-0 top-7 hidden h-px origin-left bg-primary md:block"
            style={{ right: "8%" }}
          />
          <div className="absolute bottom-8 left-7 top-7 w-px bg-border md:hidden" />

          <div className="grid gap-4 md:grid-cols-5 md:gap-6">
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.6, delay: i * 0.15, ease: [0.22, 1, 0.36, 1] }}
                className="relative grid grid-cols-[3.5rem_1fr] gap-4 md:block"
              >
                <motion.div
                  initial={{ opacity: 0.75, scale: 0.92 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.5, delay: i * 0.15 + 0.2, type: "spring", stiffness: 200 }}
                  className="relative z-10 grid h-14 w-14 place-items-center self-start rounded-full bg-primary font-display text-base font-bold text-primary-foreground shadow-[var(--shadow-lime)]"
                >
                  <span className="absolute inset-0 -z-10 rounded-full bg-primary/30 motion-safe:animate-ping md:hidden" />
                  <span className="relative">{s.n}</span>
                </motion.div>
                <div className="rounded-2xl border border-border bg-card p-5 shadow-sm md:mt-4 md:border-0 md:bg-transparent md:p-0 md:shadow-none">
                  <h3 className="font-display text-base font-bold">{s.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CTA() {
  return (
    <section id="kontak" className="px-5 py-16 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-3xl bg-[var(--charcoal)] p-8 md:p-12"
      >
        <div className="absolute inset-0 grid-pattern opacity-10" />
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="font-display text-3xl font-bold text-[var(--charcoal-foreground)] md:text-5xl">
              Siap bikin jersey untuk <span className="text-primary">tim kamu?</span>
            </h2>
            <p className="mt-3 max-w-lg text-sm text-white/70 md:text-base">
              Kirim jumlah order, jenis produk, deadline, dan referensi desain. Admin akan bantu hitung estimasi paling pas.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <a
              href={WA_URL}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-4 text-sm font-bold text-primary-foreground transition-transform hover:-translate-y-0.5"
            >
              <MessageCircle className="h-4 w-4" /> Chat WhatsApp
            </a>
            <a
              href="https://www.instagram.com/insafisports/"
              target="_blank"
              rel="noopener"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-4 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              <Instagram className="h-4 w-4" /> @insafisports
            </a>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-[var(--charcoal)] text-white/80">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <img src={logoWhite} alt="Insafi Sports" className="h-10 w-auto" />
          <p className="mt-4 max-w-sm text-sm text-white/60">
            Custom jersey & apparel untuk tim olahraga, komunitas, sekolah, kantor, dan event.
          </p>
        </div>
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Menu</h3>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="text-white/60 hover:text-primary">{n.label}</a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-white">Kontak</h3>
          <div className="mt-3 flex flex-col gap-2 text-sm">
            <a href={WA_URL} target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-white/60 hover:text-primary">
              <MessageCircle className="h-3.5 w-3.5" /> 0896 5426 9940
            </a>
            <a href="https://www.instagram.com/insafisports/" target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-white/60 hover:text-primary">
              <Instagram className="h-3.5 w-3.5" /> @insafisports
            </a>
            <a href="https://insafisports.vercel.app" target="_blank" rel="noopener" className="inline-flex items-center gap-2 text-white/60 hover:text-primary">
              <Globe className="h-3.5 w-3.5" /> insafisports.vercel.app
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/50">
        © 2026 Insafi Sports. Custom Jersey & Apparel Bandung.
      </div>
    </footer>
  );
}

export function InsafiLanding() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <Catalog />
        <Pricing />
        <Materials />
        <Order />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}

export default InsafiLanding;
// Unused import guard
void Button;
