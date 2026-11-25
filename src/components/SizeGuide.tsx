import { useState } from "react";
import { JerseyMeasurement } from "./JerseyMeasurement";
import { OriginalCollarOptions } from "./OriginalCollarOptions";
import { getSizeSuggestion } from "@/lib/size-chart";
import { heroBackground, useContactLinks, useSiteContent } from "./site-content-context";

export type CollarGroup = "Normal" | "Classic";
const collarGroupLabel = (group: CollarGroup) => (group === "Normal" ? "Normal / Reguler" : "Classic");

export function SizeGuide() {
  const { sizeCharts, products: originalCollars, heroes } = useSiteContent();
  const { wa } = useContactLinks();
  const [group, setGroup] = useState(sizeCharts[0]?.group ?? "");
  const chart = sizeCharts.find((c) => c.group === group) ?? sizeCharts[0];
  const rows = chart?.rows ?? [];
  const [width, setWidth] = useState("");
  const [collarGroup, setCollarGroup] = useState<CollarGroup>("Normal");
  const [selectedCollar, setSelectedCollar] = useState<string | null>(null);
  const normalizedWidth = width.trim().replace(",", ".");
  const hasWidth = normalizedWidth !== "";
  const validWidth =
    !hasWidth || (/^\d+(?:\.\d+)?$/.test(normalizedWidth) && Number(normalizedWidth) > 0);
  const suggestion =
    hasWidth && validWidth ? getSizeSuggestion(Number(normalizedWidth), rows) : null;
  const resultMessage = !validWidth
    ? "Masukkan angka lebar yang valid, misalnya 51 atau 51,5."
    : hasWidth && !suggestion && rows.length
      ? `Lebar ${normalizedWidth} cm berada di luar tabel ${group.toLowerCase()} (${rows[0].width}–${rows[rows.length - 1].width} cm). Konsultasikan ukuran ini dengan admin.`
      : "Isi lebar jersey acuanmu untuk melihat saran ukuran.";
  const selectedReference = originalCollars.find((collar) => collar.slug === selectedCollar);
  const selectedCollarName = selectedReference?.name || collarGroupLabel(collarGroup);
  const message = `Halo Insafi Sports, saya ingin konsultasi ukuran ${group.toLowerCase()}${hasWidth && validWidth ? ` dengan lebar jersey acuan ${normalizedWidth} cm` : ""}${suggestion ? `, saran terdekat ${suggestion.row.size} (lebar ${suggestion.row.width} cm)` : ""} dan kerah ${selectedCollarName}. Bisa dibantu pilihan model dan detailnya?`;
  const whatsappUrl = wa(message);

  return (
    <>
      <section
        className="page-hero size-hero"
        style={heroBackground("linear-gradient(90deg, rgba(0,0,0,.58), rgba(0,0,0,.06))", heroes.size)}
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
                {sizeCharts.map(({ group: item }) => (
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
                    {rows.map((row) => (
                      <tr
                        key={row.size}
                        aria-current={suggestion?.row.size === row.size ? "true" : undefined}
                      >
                        <th scope="row">{row.size}</th>
                        <td>{row.width} cm</td>
                        <td>{row.length} cm</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="size-data-note" id="size-data-note">
                {chart?.note ? `${chart.note} ` : ""}Toleransi jahit ±1–2 cm. Untuk ukuran di luar tabel,
                konsultasikan dengan admin.
              </p>
              <label htmlFor="width">Lebar jersey favoritmu (ketiak ke ketiak)</label>
              <div className="width-input">
                <input
                  id="width"
                  type="text"
                  inputMode="decimal"
                  value={width}
                  onChange={(event) => setWidth(event.target.value)}
                  placeholder="mis. 55"
                  aria-invalid={!validWidth}
                  aria-describedby="size-result size-data-note"
                />
                <span>cm</span>
              </div>
              <div
                id="size-result"
                className="size-recommendation"
                role="status"
                aria-live="polite"
                aria-atomic="true"
              >
                {suggestion ? (
                  <>
                    <p>
                      Paling mendekati: <strong>{suggestion.row.size}</strong> (lebar{" "}
                      {suggestion.row.width} cm).
                    </p>
                    <p>
                      {suggestion.looser ? (
                        <>
                          Kalau suka lebih longgar, pilih <strong>{suggestion.looser.size}</strong>{" "}
                          (lebar {suggestion.looser.width} cm).
                        </>
                      ) : (
                        "Butuh lebih longgar dari ukuran ini? Konsultasikan dengan admin."
                      )}
                    </p>
                    <small>Cek juga panjang jersey dan toleransi jahit ±1–2 cm.</small>
                  </>
                ) : (
                  <p>{resultMessage}</p>
                )}
              </div>
            </div>
            <div className="measure-panel">
              <div className="measure-visual measure-visual-photo">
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
      <OriginalCollarOptions
        collars={originalCollars}
        group={collarGroup}
        selectedId={selectedCollar}
        onGroupChange={(next) => {
          setCollarGroup(next);
          setSelectedCollar(null);
        }}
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
