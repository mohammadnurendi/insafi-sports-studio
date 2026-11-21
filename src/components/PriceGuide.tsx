import { useState } from "react";
import { buildQuotation, quotationMaterials, startingJerseyPriceLabel } from "@/lib/quotation";
import { productPhotos } from "@/lib/product-photos";

export function PriceGuide() {
  const [quantity, setQuantity] = useState("24");
  const [material, setMaterial] = useState<string>(quotationMaterials[0]);
  const [outfit, setOutfit] = useState("Jersey saja");
  const [note, setNote] = useState("");
  const quote = buildQuotation({ quantity, material, outfit, note });
  return (
    <>
      <section
        className="page-hero"
        style={{
          backgroundImage: `linear-gradient(90deg, #000c, #0004), url('${productPhotos.creamFront}')`,
        }}
      >
        <div className="container">
          <span className="eyebrow">HARGA & KEBUTUHAN TIM</span>
          <h1>
            BUAT JERSEY.
            <br />
            SESUAI KEBUTUHAN.
          </h1>
          <p>Pilih jumlah dan bahan. Dapatkan penawaran yang sesuai dengan rencana tim kamu.</p>
        </div>
      </section>
      <section className="quotation-section">
        <div className="container quotation-grid">
          <div>
            <span className="eyebrow">MULAI DARI SPESIFIKASI</span>
            <h2>
              MULAI DARI
              <br />
              KEBUTUHAN
              <br />
              TIMMU.
            </h2>
            <div className="quotation-starting-price">
              <span>Jersey custom mulai</span>
              <strong>
                {startingJerseyPriceLabel}
                <small>/pcs</small>
              </strong>
            </div>
            <p>
              Jumlah pesanan, pilihan bahan, setelan, dan detail logo menentukan penawaran. Minimum
              pemesanan 12 pcs. Harga final dikonfirmasi admin sesuai spesifikasi pesanan.
            </p>
            <div className="quotation-factors">
              {[
                "Jumlah pesanan",
                "Kelas bahan",
                "Jersey atau setelan",
                "Aplikasi logo & detail",
              ].map((item, i) => (
                <div key={item}>
                  <span>0{i + 1}</span>
                  {item}
                </div>
              ))}
            </div>
            <a className="overview-text-link" href="/material">
              Kenali pilihan bahan <span aria-hidden="true">↗</span>
            </a>
          </div>
          <div className="quotation-card">
            <h2>Susun kebutuhan tim</h2>
            <p>Preview pesan di bawah akan mengikuti pilihanmu.</p>
            <div className="quotation-fields">
              <label>
                Jumlah pesanan (pcs)
                <input
                  value={quantity}
                  inputMode="numeric"
                  type="text"
                  maxLength={9}
                  aria-invalid={!!quote.error}
                  aria-describedby={quote.error ? "quantity-error" : undefined}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </label>
              {quote.error && (
                <p className="quotation-error" id="quantity-error" role="alert">
                  {quote.error}
                </p>
              )}
              <label>
                <span id="quote-outfit-label">Kebutuhan</span>
                <select
                  aria-labelledby="quote-outfit-label"
                  value={outfit}
                  onChange={(e) => setOutfit(e.target.value)}
                >
                  <option>Jersey saja</option>
                  <option>Jersey + celana</option>
                </select>
              </label>
              <label>
                <span id="quote-material-label">Kelas bahan</span>
                <select
                  aria-labelledby="quote-material-label"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                >
                  {quotationMaterials.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                  <option>Belum menentukan bahan</option>
                </select>
              </label>
              <label>
                Catatan (opsional)
                <textarea
                  rows={3}
                  value={note}
                  maxLength={600}
                  placeholder="Misalnya warna tim, model kerah, atau kebutuhan logo."
                  onChange={(e) => setNote(e.target.value)}
                />
              </label>
            </div>
            <div className="quotation-preview" aria-live="polite">
              <span className="eyebrow">PESAN UNTUK ADMIN</span>
              <p>{quote.message || "Lengkapi jumlah pesanan untuk melihat preview pesan."}</p>
            </div>
            {quote.url ? (
              <a className="pill" href={quote.url} target="_blank" rel="noopener noreferrer">
                Minta penawaran di WhatsApp <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <button className="pill" disabled>
                Lengkapi jumlah pesanan
              </button>
            )}
            <small>Harga dan spesifikasi final dikonfirmasi bersama admin.</small>
          </div>
        </div>
      </section>
    </>
  );
}
