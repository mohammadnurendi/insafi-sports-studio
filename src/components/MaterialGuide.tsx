import { useState } from "react";
import { Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { materials } from "@/lib/insafi-data";

const materialSummaries = [
  "Pilihan ekonomis",
  "Tekstur emboss",
  "Pilihan berkarakter",
  "Microcool / Ultracool",
];

function materialPhoto(tierIndex: number, fabricIndex: number) {
  const imageIndex = ((tierIndex * 2 + fabricIndex) % 6) + 1;
  return `/media/remake/fabric-${String(imageIndex).padStart(2, "0")}.webp`;
}

export function MaterialGuide() {
  const [selection, setSelection] = useState({ tierIndex: 0, fabricIndex: 0 });
  const [zoomOpen, setZoomOpen] = useState(false);
  const selectedTier = materials[selection.tierIndex];
  const selectedFabric = selectedTier.items[selection.fabricIndex];
  const selectedPhoto = materialPhoto(selection.tierIndex, selection.fabricIndex);
  const message = `Halo Insafi Sports, saya ingin tanya bahan ${selectedFabric} pada kelas ${selectedTier.name}. Bisa dibantu?`;
  const whatsappUrl = `https://wa.me/6289654269940?text=${encodeURIComponent(message)}`;

  return (
    <>
      <section
        className="page-hero material-hero"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(0,0,0,.48), rgba(0,0,0,.04)), url('/media/remake/fabric-hero.webp')",
        }}
      >
        <div className="container">
          <span className="eyebrow">MATERIAL GUIDE</span>
          <h1>
            BAHAN YANG KAMI
            <br />
            PAKAI
          </h1>
          <p>Kenali tekstur dan pilihan bahan sebelum menentukan jersey tim kamu.</p>
        </div>
      </section>
      <div className="marquee">
        <div className="container">
          <span>REGULER</span>
          <span>
            <i>/</i>PREMIUM
          </span>
          <span>
            <i>/</i>TOP TIER
          </span>
          <span>
            <i>/</i>MICROCOOL
          </span>
        </div>
      </div>
      <section className="light-section material-section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">EXPLORE OUR FABRICS</span>
              <h2>
                PILIH
                <br />
                BAHAN,
                <br />
                RASAKAN
                <br />
                BEDANYA.
              </h2>
            </div>
            <p>
              Pilih kelas bahan, lalu lihat teksturnya. Temukan pilihan yang sesuai dengan kebutuhan
              tim kamu.
            </p>
          </div>
          <div className="tier-grid" role="group" aria-label="Kelas bahan">
            {materials.map((tier, tierIndex) => (
              <button
                key={tier.name}
                type="button"
                className={selection.tierIndex === tierIndex ? "active" : ""}
                aria-pressed={selection.tierIndex === tierIndex}
                onClick={() => setSelection({ tierIndex, fabricIndex: 0 })}
              >
                <div className="tier-title">
                  <small>{String(tierIndex + 1).padStart(2, "0")}</small>
                  <b>{tierIndex === 3 ? "Microcool" : tier.name}</b>
                </div>
                <span>{materialSummaries[tierIndex]}</span>
              </button>
            ))}
          </div>
          <div className="material-detail">
            <div>
              <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="fabric-image"
                    aria-label={`Perbesar referensi tekstur ${selectedFabric}`}
                  >
                    <img
                      src={selectedPhoto}
                      alt={`Ilustrasi tekstur kain untuk pilihan ${selectedFabric}`}
                      width="1024"
                      height="1024"
                    />
                    <span className="fabric-zoom-icon" aria-hidden="true">
                      <Search size={21} strokeWidth={1.8} />
                    </span>
                    <div className="fabric-photo-caption">
                      <b>{selectedFabric.toUpperCase()}</b>
                      <small>{selectedTier.name}</small>
                    </div>
                  </button>
                </DialogTrigger>
                <DialogContent className="material-zoom-dialog">
                  <DialogTitle>Tekstur {selectedFabric}</DialogTitle>
                  <DialogDescription>
                    Referensi visual tekstur. Konfirmasikan sampel bahan dengan admin.
                  </DialogDescription>
                  <img
                    className="dialog-image"
                    src={selectedPhoto}
                    alt={`Referensi tekstur pilihan ${selectedFabric} diperbesar`}
                    width="1024"
                    height="1024"
                  />
                </DialogContent>
              </Dialog>
              <div className="fabric-thumbs" role="group" aria-label="Pilihan kain">
                {selectedTier.items.map((fabric, fabricIndex) => (
                  <button
                    key={fabric}
                    type="button"
                    className={selection.fabricIndex === fabricIndex ? "active" : ""}
                    aria-pressed={selection.fabricIndex === fabricIndex}
                    onClick={() => setSelection({ tierIndex: selection.tierIndex, fabricIndex })}
                  >
                    <img
                      src={materialPhoto(selection.tierIndex, fabricIndex)}
                      alt=""
                      width="150"
                      height="110"
                      loading="lazy"
                    />
                    <small>{fabric}</small>
                  </button>
                ))}
              </div>
            </div>
            <div className="fabric-copy" aria-live="polite">
              <span className="eyebrow">BAHAN {selectedTier.name.toUpperCase()}</span>
              <h2>{selectedFabric.toUpperCase()}</h2>
              <p>
                Salah satu pilihan bahan untuk jersey tim. Bandingkan teksturnya dan konsultasikan
                kebutuhanmu dengan admin.
              </p>
              <div className="tags">
                <span>{selectedTier.name}</span>
                <span>Jersey custom</span>
                <span>Pilihan tim</span>
              </div>
              <dl>
                <div>
                  <dt>Kelas bahan</dt>
                  <dd>{selectedTier.name}</dd>
                </div>
                <div>
                  <dt>Pilihan aktif</dt>
                  <dd>{selectedFabric}</dd>
                </div>
                <div>
                  <dt>Harga</dt>
                  <dd>Konfirmasi admin</dd>
                </div>
              </dl>
              <a className="pill" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                Tanya bahan {selectedFabric} via WhatsApp <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="cta">
        <div className="container">
          <h2>MASIH BINGUNG PILIH BAHAN?</h2>
          <p>
            Ceritakan jersey ini mau dipakai untuk apa. Admin bantu rekomendasikan bahan yang
            sesuai.
          </p>
          <a className="pill" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            Chat Admin di WhatsApp <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    </>
  );
}
