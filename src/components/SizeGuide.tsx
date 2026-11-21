import { useId, useState } from "react";
import logoIcon from "@/assets/logo-icon.png";
import { productPhotos } from "@/lib/product-photos";

const collarReferences = [
  { number: 1, category: "Kompetitif", style: "round" },
  { number: 2, category: "Kasual", style: "round" },
  { number: 3, category: "Kompetitif", style: "v" },
  { number: 4, category: "Kompetitif", style: "v" },
  { number: 5, category: "Kasual", style: "henley" },
  { number: 6, category: "Kompetitif", style: "v" },
  { number: 7, category: "Formal", style: "polo" },
  { number: 8, category: "Formal", style: "polo" },
  { number: 9, category: "Outdoor", style: "stand" },
  { number: 10, category: "Outdoor", style: "zip" },
  { number: 11, category: "E-sport", style: "stand" },
  { number: 12, category: "Formal", style: "polo" },
  { number: 13, category: "E-sport", style: "round" },
  { number: 14, category: "Kasual", style: "henley" },
];

function CollarIllustration({ style, number }: { style: string; number: number }) {
  return (
    <svg className="collar-illustration" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="47" fill="#f5f6f3" />
      <path
        d="M10 42 29 26 39 24 Q50 33 61 24 L71 26 90 42 77 57 70 52 72 85 H28 L30 52 23 57Z"
        fill="#fff"
        stroke="#59605d"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {style === "round" && (
        <>
          <path
            d={number === 2 ? "M34 26 Q50 58 66 26" : "M35 25 Q50 49 65 25"}
            fill="none"
            stroke="#3e4541"
            strokeWidth={number === 13 ? "4" : "2.5"}
          />
          <path d="M39 27 Q50 38 61 27" fill="none" stroke="#8a908d" />
        </>
      )}
      {style === "v" && (
        <>
          <path
            d={number === 4 ? "M33 27 50 57 67 27" : "M34 26 50 48 66 26"}
            fill="none"
            stroke="#434a46"
            strokeWidth={number === 6 ? "4" : "2.5"}
            strokeLinejoin="round"
          />
          <path d="M39 26 50 36 61 26" fill="none" stroke="#a5aaa7" />
        </>
      )}
      {style === "polo" && (
        <>
          <path
            d="M37 24 50 31 44 49 31 34Z M63 24 50 31 56 49 69 34Z"
            fill={number === 8 ? "#cdd2ce" : "#eef0ec"}
            stroke="#414844"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path d="M49 33V63H55V45" fill="none" stroke="#78817b" />
          <circle cx="52" cy="46" r="1.2" fill="#515b54" />
          <circle cx="52" cy="55" r="1.2" fill="#515b54" />
        </>
      )}
      {(style === "stand" || style === "zip") && (
        <>
          <path
            d="M35 26V18Q50 25 65 18V27L54 37H46Z"
            fill="#e4e8e3"
            stroke="#3f4941"
            strokeWidth="1.8"
          />
          <path d="M50 30V65" stroke="#646f66" strokeWidth="2" />
          {style === "zip" && <path d="M47 43H53M47 48H53M47 53H53" stroke="#8c978e" />}
        </>
      )}
      {style === "henley" && (
        <>
          <path d="M35 25Q50 48 65 25" fill="none" stroke="#414a43" strokeWidth="2.5" />
          <path d="M47 37V63H54V37" fill="#edf0e9" stroke="#788178" />
          <circle cx="50.5" cy="46" r="1.2" fill="#4d594e" />
          <circle cx="50.5" cy="55" r="1.2" fill="#4d594e" />
        </>
      )}
      <path d="M29 78H71M29 27 31 47M71 27 69 47" fill="none" stroke="#c3c9c3" />
    </svg>
  );
}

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
  const [group, setGroup] = useState("Dewasa");
  const [width, setWidth] = useState("");
  const [selectedCollar, setSelectedCollar] = useState(3);
  const [filter, setFilter] = useState("Semua");
  const normalizedWidth = width.trim().replace(",", ".");
  const hasWidth = normalizedWidth !== "";
  const validWidth =
    !hasWidth || (/^\d+(?:\.\d+)?$/.test(normalizedWidth) && Number(normalizedWidth) > 0);
  const resultMessage = !validWidth
    ? "Masukkan angka lebar yang valid, misalnya 51 atau 51,5."
    : hasWidth
      ? `Lebar acuan ${normalizedWidth} cm siap dikonsultasikan. Admin akan mencocokkan dengan tabel ukuran terbaru.`
      : "Masukkan lebar jersey acuanmu untuk menyiapkan konsultasi ukuran.";
  const visibleCollars = collarReferences.filter(
    (collar) => filter === "Semua" || collar.category === filter,
  );
  const selectedReference = collarReferences.find((collar) => collar.number === selectedCollar);
  const message = `Halo Insafi Sports, saya ingin konsultasi ukuran ${group.toLowerCase()}${hasWidth && validWidth ? ` dengan lebar jersey acuan ${normalizedWidth} cm` : ""}${selectedReference ? ` dan referensi kerah tipe ${selectedReference.number}` : ""}. Bisa dibantu?`;
  const whatsappUrl = `https://wa.me/6289654269940?text=${encodeURIComponent(message)}`;

  return (
    <>
      <section
        className="page-hero size-hero"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.58), rgba(0,0,0,.06)), url('${productPhotos.scarletFront}')`,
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
                {["Dewasa", "Anak"].map((item) => (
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
                  <thead>
                    <tr>
                      <th scope="col">SIZE</th>
                      <th scope="col">LEBAR</th>
                      <th scope="col">PANJANG</th>
                      <th scope="col">LINGKAR DADA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {group === "Dewasa" ? (
                      ["S", "M", "L", "XL", "XXL", "3XL", "4XL", "5XL"].map((size) => (
                        <tr key={size}>
                          <th scope="row">{size}</th>
                          <td>—</td>
                          <td>—</td>
                          <td>—</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td className="children-size-unavailable" colSpan={4}>
                          Minta panduan ukuran anak sesuai kebutuhan tim kepada admin.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <p className="size-data-note" id="size-data-note">
                Angka ukuran {group.toLowerCase()} dikonfirmasi langsung oleh admin sebelum
                pemesanan.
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
      <section className="light-section collar-section">
        <div className="container collar-grid">
          <div
            className="collar-poster"
            style={{ backgroundImage: "linear-gradient(135deg, #f5f6f3, #e8ece7)" }}
          >
            <span className="eyebrow">INSAFI SPORTS</span>
            <h3>INSAFI COLLAR TYPE</h3>
            <div className="collar-poster-grid">
              {collarReferences.map((collar) => (
                <button
                  className={
                    selectedCollar === collar.number
                      ? "collar-poster-item active"
                      : "collar-poster-item"
                  }
                  key={collar.number}
                  type="button"
                  aria-label={`Pilih referensi kerah tipe ${collar.number}`}
                  aria-pressed={selectedCollar === collar.number}
                  onClick={() => {
                    setSelectedCollar(collar.number);
                    setFilter("Semua");
                  }}
                >
                  <CollarIllustration style={collar.style} number={collar.number} />
                  <span>TIPE {String(collar.number).padStart(2, "0")}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <div className="section-head">
              <div>
                <span className="eyebrow">COLLAR OPTIONS</span>
                <h2>
                  KERAHNYA
                  <br />
                  MAU
                  <br />
                  DIPAKAI
                  <br />
                  BUAT APA?
                </h2>
              </div>
            </div>
            <div className="tabs collar-tabs" role="group" aria-label="Gaya referensi kerah">
              {["Semua", "Kompetitif", "Kasual", "Formal", "Outdoor", "E-sport"].map((item) => (
                <button
                  key={item}
                  type="button"
                  className={filter === item ? "active" : ""}
                  aria-pressed={filter === item}
                  onClick={() => {
                    setFilter(item);
                    const firstMatch = collarReferences.find(
                      (collar) => item === "Semua" || collar.category === item,
                    );
                    if (firstMatch) setSelectedCollar(firstMatch.number);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
            <p>Pilih referensi model kerah. Ketersediaan, detail, dan biaya dikonfirmasi admin.</p>
            <div className="collar-options" role="group" aria-label="Tipe kerah">
              {visibleCollars.map((collar) => (
                <button
                  key={collar.number}
                  type="button"
                  className={selectedCollar === collar.number ? "active" : ""}
                  aria-pressed={selectedCollar === collar.number}
                  onClick={() => setSelectedCollar(collar.number)}
                >
                  Tipe {collar.number}
                </button>
              ))}
            </div>
            <a className="pill" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
              Tanya ukuran & kerah ke admin <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </section>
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
