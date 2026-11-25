import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { formatRupiah, type CmsProduct } from "@/lib/site-content";
import { ApiImage, imageByRole, useSiteContent } from "./site-content-context";
import type { CollarGroup } from "./SizeGuide";

export function OriginalCollarOptions({
  collars,
  group,
  selectedId,
  onGroupChange,
  onSelect,
  whatsappUrl,
}: {
  collars: CmsProduct[];
  group: CollarGroup;
  selectedId: string | null;
  onGroupChange: (group: CollarGroup) => void;
  onSelect: (id: string) => void;
  whatsappUrl: string;
}) {
  const { pricing } = useSiteContent();
  const models = collars.filter((model) => model.category === group);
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
                  <Dialog key={model.slug}>
                    <DialogTrigger asChild>
                      <button
                        className="original-collar-option"
                        type="button"
                        aria-label={`Perbesar kerah ${model.name}`}
                        aria-pressed={selectedId === model.slug}
                        onClick={() => onSelect(model.slug)}
                      >
                        <span>
                          {imageByRole(model.images, "main") && (
                            <ApiImage
                              image={imageByRole(model.images, "main")!}
                              alt={`Gambar asli kerah ${model.name}`}
                              sizes="96px"
                              loading="lazy"
                            />
                          )}
                        </span>
                        <b>{model.name}</b>
                      </button>
                    </DialogTrigger>
                    <DialogContent className="dialog site-dialog original-collar-dialog">
                      <DialogTitle>{model.name}</DialogTitle>
                      <DialogDescription>
                        Lihat bentuk dan detail model kerah pilihanmu.
                      </DialogDescription>
                      {imageByRole(model.images, "full") && (
                        <ApiImage
                          className="dialog-image"
                          image={imageByRole(model.images, "full")!}
                          alt={`Preview besar kerah ${model.name}`}
                          sizes="(max-width: 680px) 100vw, 640px"
                        />
                      )}
                      <p>{model.category === "Normal" ? "Normal / Reguler" : "Classic"}</p>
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
            {pricing.collars.map((collar) => (
              <div key={collar.id}>
                <span>
                  <b>{collar.name}</b>
                  <small>{collar.fee ? "Tambahan biaya kerah" : "Biaya kerah"}</small>
                </span>
                <strong>{collar.fee ? `+${formatRupiah(collar.fee)}` : "Gratis"}</strong>
              </div>
            ))}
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
