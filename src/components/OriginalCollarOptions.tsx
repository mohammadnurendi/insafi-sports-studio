import { originalCollars, type CollarGroup } from "@/lib/original-collars";
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";

export function OriginalCollarOptions({
  group,
  selectedId,
  onGroupChange,
  onSelect,
  whatsappUrl,
}: {
  group: CollarGroup;
  selectedId: string | null;
  onGroupChange: (group: CollarGroup) => void;
  onSelect: (id: string) => void;
  whatsappUrl: string;
}) {
  const models = originalCollars.filter((model) => model.group === group);
  return (
    <section className="light-section original-collar-section" id="pilihan-kerah">
      <div className="container original-collar-layout">
        <div className="original-collar-sheet">
          <span className="eyebrow">INSAFI SPORTS · PILIHAN KERAH</span>
          <h3>KERAH {group.toUpperCase()}</h3>
          <div className="original-collar-tabs" role="group" aria-label="Kelompok kerah">
            {(["Normal", "Classic"] as const).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={group === item}
                onClick={() => onGroupChange(item)}
              >
                {item === "Normal" ? "Normal / Reguler" : "Classic"}
              </button>
            ))}
          </div>
          {models.length > 0 ? (
            <>
              <p className="original-collar-hint">
                {models.length} pilihan · Klik model untuk melihat lebih dekat.
              </p>
              <div className="original-collar-circles">
                {models.map((model) => (
                  <Dialog key={model.id}>
                    <DialogTrigger asChild>
                      <button
                        className="original-collar-option"
                        type="button"
                        aria-label={`Perbesar kerah ${model.name}`}
                        aria-pressed={selectedId === model.id}
                        onClick={() => onSelect(model.id)}
                      >
                        <span>
                          <img
                            src={model.image}
                            alt={`Gambar asli kerah ${model.name}`}
                            width={384}
                            height={384}
                            loading="lazy"
                            decoding="async"
                          />
                        </span>
                        <b>{model.name}</b>
                      </button>
                    </DialogTrigger>
                    <DialogContent className="dialog site-dialog original-collar-dialog">
                      <DialogTitle>{model.name}</DialogTitle>
                      <DialogDescription>
                        Lihat bentuk dan detail model kerah pilihanmu.
                      </DialogDescription>
                      <img
                        className="dialog-image"
                        src={model.fullImage}
                        alt={`Preview besar kerah ${model.name}`}
                        width={1500}
                        height={1500}
                      />
                      <p>
                        {model.group === "Normal"
                          ? "Normal / Reguler · Gratis"
                          : "Classic · Tambahan Rp10.000"}
                      </p>
                      <p className="original-collar-button-note">Tambahan kancing +Rp2.000.</p>
                      <a
                        className="pill"
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Tanya kerah ini ke admin ↗
                      </a>
                    </DialogContent>
                  </Dialog>
                ))}
              </div>
            </>
          ) : (
            <div className="original-collar-consult">
              <p className="original-collar-consult-title">
                Cocokkan modelnya
                <br />
                dengan jersey timmu.
              </p>
              <p>
                Minta foto pilihan kerah {group === "Normal" ? "Normal / Reguler" : "Classic"} saat
                konsultasi agar bentuk dan detailnya sesuai kebutuhan.
              </p>
              <a
                href={whatsappUrl}
                className="original-collar-text-link"
                target="_blank"
                rel="noopener noreferrer"
              >
                Minta foto pilihan kerah ↗
              </a>
            </div>
          )}
        </div>
        <div className="original-collar-copy">
          <span className="eyebrow">MODEL & BIAYA TAMBAHAN</span>
          <h2>
            PILIH KERAH.
            <br />
            LENGKAPI
            <br />
            DETAILNYA.
          </h2>
          <p>
            Normal / Reguler dan Classic dipisahkan agar pilihan model serta biaya tambahannya mudah
            dibandingkan.
          </p>
          <div className="original-collar-prices">
            <button
              type="button"
              aria-pressed={group === "Normal"}
              onClick={() => onGroupChange("Normal")}
            >
              <span>
                <b>Normal / Reguler</b>
                <small>Biaya kerah</small>
              </span>
              <strong>Gratis</strong>
            </button>
            <button
              type="button"
              aria-pressed={group === "Classic"}
              onClick={() => onGroupChange("Classic")}
            >
              <span>
                <b>Classic</b>
                <small>Tambahan biaya kerah</small>
              </span>
              <strong>+Rp10.000</strong>
            </button>
            <div>
              <span>
                <b>Kancing</b>
                <small>Jika memakai tambahan kancing</small>
              </span>
              <strong>+Rp2.000</strong>
            </div>
          </div>
          <p className="original-collar-price-note">
            Biaya tambahan di luar harga jersey. Bahas model dan kebutuhan kancing bersama admin
            sebelum memesan.
          </p>
          <a className="pill" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            Tanya ukuran & kerah ke admin ↗
          </a>
        </div>
      </div>
    </section>
  );
}
