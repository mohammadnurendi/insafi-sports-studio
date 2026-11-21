import { useId, useState } from "react";
import logoIcon from "@/assets/logo-icon.png";
import { sizeCharts, type SizeGroup } from "@/lib/size-chart";
import { CollarGuide } from "./CollarGuide";
import { collarReferences } from "@/lib/collars";
import { pageHeroImages } from "@/lib/hero-images";

function JerseyMeasurement() {
  const graphicId = useId().replaceAll(":", "");
  return (
    <svg
      className="measurement-drawing"
      viewBox="0 0 420 390"
      role="img"
      aria-label="Diagram mengukur lebar jersey dari ketiak ke ketiak dan panjang dari bahu ke ujung bawah"
    >
      <defs>
        <linearGradient id={`${graphicId}-shirt`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#d4d7d5" />
          <stop offset="0.5" stopColor="#a5aaa7" />
          <stop offset="1" stopColor="#c2c5c3" />
        </linearGradient>
        <linearGradient id={`${graphicId}-shadow`} x1="0" x2="1">
          <stop offset="0" stopColor="#737b75" />
          <stop offset="1" stopColor="#c2c5c3" />
        </linearGradient>
        <marker
          id={`${graphicId}-lime-arrow`}
          viewBox="0 0 10 10"
          markerWidth="7"
          markerHeight="7"
          refX="5"
          refY="5"
          orient="auto-start-reverse"
        >
          <path d="M1 1 6 5 1 9" fill="none" stroke="#c4ef00" strokeWidth="2" />
        </marker>
        <marker
          id={`${graphicId}-white-arrow`}
          viewBox="0 0 10 10"
          markerWidth="7"
          markerHeight="7"
          refX="5"
          refY="5"
          orient="auto-start-reverse"
        >
          <path d="M1 1 6 5 1 9" fill="none" stroke="#fff" strokeWidth="2" />
        </marker>
      </defs>
      <ellipse cx="202" cy="347" rx="121" ry="12" fill="#000" opacity=".28" />
      <path
        d="M119 58 170 40Q202 61 233 40L282 58 332 131 287 159 267 128 278 329Q202 348 126 329L136 128 117 159 72 131Z"
        fill={`url(#${graphicId}-shirt)`}
        stroke="#a9afaa"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M170 40Q202 91 233 40L228 39Q202 69 176 39Z"
        fill="#717974"
        stroke="#d1d5d2"
        strokeWidth="2"
      />
      <path
        d="M119 58 136 128 126 329 141 316 151 135Z M282 58 267 128 278 329 262 316 252 135Z"
        fill={`url(#${graphicId}-shadow)`}
        opacity=".45"
      />
      <path
        d="M79 126 116 149M287 149 325 126M129 321Q202 339 275 321M170 44Q202 94 233 44"
        fill="none"
        stroke="#929a94"
        strokeWidth="1.4"
      />
      <image href={logoIcon} x="233" y="77" width="28" height="28" />
      <line
        x1="139"
        y1="180"
        x2="266"
        y2="180"
        stroke="#c4ef00"
        strokeWidth="4"
        markerStart={`url(#${graphicId}-lime-arrow)`}
        markerEnd={`url(#${graphicId}-lime-arrow)`}
      />
      <text x="202" y="166" textAnchor="middle" fill="#c4ef00" fontSize="29" fontWeight="800">
        L
      </text>
      <line
        x1="348"
        y1="52"
        x2="348"
        y2="328"
        stroke="#fff"
        strokeWidth="3.5"
        markerStart={`url(#${graphicId}-white-arrow)`}
        markerEnd={`url(#${graphicId}-white-arrow)`}
      />
      <text x="364" y="202" fill="#fff" fontSize="29" fontWeight="800">
        P
      </text>
    </svg>
  );
}

export function SizeGuide() {
  const [group, setGroup] = useState<SizeGroup>("Dewasa");
  const [width, setWidth] = useState("");
  const [selectedCollar, setSelectedCollar] = useState(3);
  const normalizedWidth = width.trim().replace(",", ".");
  const hasWidth = normalizedWidth !== "";
  const validWidth =
    !hasWidth || (/^\d+(?:\.\d+)?$/.test(normalizedWidth) && Number(normalizedWidth) > 0);
  const resultMessage = !validWidth
    ? "Masukkan angka lebar yang valid, misalnya 51 atau 51,5."
    : hasWidth
      ? `Lebar acuan ${normalizedWidth} cm siap dikonsultasikan. Cocokkan dengan tabel ${group.toLowerCase()} di atas, lalu diskusikan pilihanmu dengan admin.`
      : "Masukkan lebar jersey acuanmu untuk menyiapkan konsultasi ukuran.";
  const selectedReference = collarReferences.find((collar) => collar.number === selectedCollar);
  const message = `Halo Insafi Sports, saya ingin konsultasi ukuran ${group.toLowerCase()}${hasWidth && validWidth ? ` dengan lebar jersey acuan ${normalizedWidth} cm` : ""}${selectedReference ? ` dan kerah ${selectedReference.name}` : ""}. Bisa dibantu?`;
  const whatsappUrl = `https://wa.me/6289654269940?text=${encodeURIComponent(message)}`;

  return (
    <>
      <section
        className="page-hero size-hero"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.58), rgba(0,0,0,.06)), url('${pageHeroImages.size}')`,
        }}
      >
        <div className="container">
          <span className="eyebrow">SIZE GUIDE</span>
          <h1>PANDUAN UKURAN</h1>
          <p>Cara mengukur dan pilihan model kerah. Cek dulu sebelum kirim data ukuran tim.</p>
        </div>
      </section>
      <section className="size-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">FIND YOUR FIT</span>
              <h2>
                CARI
                <br />
                UKURAN
                <br />
                YANG PAS.
              </h2>
            </div>
            <p>Ukur jersey yang paling nyaman kamu pakai, lalu cocokkan dengan panduan ukuran.</p>
          </div>
          <div className="size-grid">
            <div className="size-panel">
              <div className="tabs" role="group" aria-label="Kelompok ukuran">
                {(["Dewasa", "Anak"] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={item === group ? "active" : ""}
                    aria-pressed={item === group}
                    onClick={() => setGroup(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <div className="size-table">
                <table className="production-size-table">
                  <caption>Ukuran {group.toLowerCase()} · satuan cm</caption>
                  <thead>
                    <tr>
                      <th scope="col">SIZE</th>
                      <th scope="col">LEBAR</th>
                      <th scope="col">PANJANG</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sizeCharts[group].map((row) => (
                      <tr key={row.size}>
                        <th scope="row">{row.size}</th>
                        <td>{row.width} cm</td>
                        <td>{row.length} cm</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="size-data-note" id="size-data-note">
                Toleransi jahit ±1–2 cm. Untuk ukuran di luar tabel, konsultasikan dengan admin.
              </p>
              <label htmlFor="width">Lebar jersey favoritmu (ketiak ke ketiak)</label>
              <div className="width-input">
                <input
                  id="width"
                  type="text"
                  inputMode="decimal"
                  value={width}
                  onChange={(event) => setWidth(event.target.value)}
                  placeholder="mis. 51"
                  aria-invalid={!validWidth}
                  aria-describedby="size-result size-data-note"
                />
                <span>cm</span>
              </div>
              <p id="size-result" aria-live="polite">
                {resultMessage}
              </p>
            </div>
            <div className="measure-panel">
              <div
                className="measure-visual"
                style={{ backgroundImage: "linear-gradient(135deg, #f5f6f3, #e8ece7)" }}
              >
                <JerseyMeasurement />
              </div>
              <h3>CARA MENGUKUR</h3>
              <p>
                <b>L</b> · Lebar dari ketiak kiri ke ketiak kanan.
              </p>
              <p>
                <b>P</b> · Panjang dari bahu tertinggi ke ujung bawah jersey.
              </p>
              <small>Gunakan jersey yang nyaman dipakai sebagai acuan.</small>
            </div>
          </div>
        </div>
      </section>
      <CollarGuide
        selected={selectedCollar}
        onSelect={setSelectedCollar}
        whatsappUrl={whatsappUrl}
      />
      <section className="cta">
        <div className="container">
          <h2>BUTUH BANTUAN SOAL UKURAN?</h2>
          <p>Kirim ukuran jersey acuanmu. Admin bantu cek pilihan ukuran tim satu per satu.</p>
          <a className="pill" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            Chat Admin di WhatsApp <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    </>
  );
}
