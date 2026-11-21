import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { materials } from "@/lib/insafi-data";
import { Marquee } from "./Marquee";
import { materialTextures } from "@/lib/material-textures";
import { pageHeroImages } from "@/lib/hero-images";

const materialSummaries = [
  "Pilihan ekonomis",
  "Tekstur emboss",
  "Pilihan berkarakter",
  "Microcool / Ultracool",
];

export function MaterialGuide() {
  const [selection, setSelection] = useState({ tierIndex: 0, fabricIndex: 0 });
  const [zoomOpen, setZoomOpen] = useState(false);
  const [textureIndex, setTextureIndex] = useState(0);
  const selectedTexture = materialTextures[textureIndex];
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("tekstur");
    const index = materialTextures.findIndex((texture) => texture.id === id);
    if (index >= 0) setTextureIndex(index);
  }, []);
  const selectedTier = materials[selection.tierIndex];
  const selectedFabric = selectedTier.items[selection.fabricIndex];
  const selectedPhoto = selectedTexture.image;
  const message = `Halo Insafi Sports, saya ingin konsultasi bahan ${selectedFabric} pada kelas ${selectedTier.name} dan foto referensi ${selectedTexture.name}. Mohon dibantu mencocokkan sampelnya.\n\nhttps://insafisports.vercel.app/material?tekstur=${selectedTexture.id}`;
  const whatsappUrl = `https://wa.me/6289654269940?text=${encodeURIComponent(message)}`;

  return (
    <>
      <section
        className="page-hero material-hero"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(0,0,0,.48), rgba(0,0,0,.04)), url('${pageHeroImages.material}')`,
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
      <Marquee words={["REGULER", "PREMIUM", "TOP TIER", "MICROCOOL"]} />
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
              Jelajahi contoh tekstur dan pilihan kelas bahan. Admin bantu mencocokkan sampel untuk
              kebutuhan tim kamu.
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
                    className="fabric-image material-texture-image"
                    aria-label={`Perbesar ${selectedTexture.name}`}
                  >
                    <img
                      src={selectedPhoto}
                      alt={selectedTexture.description}
                      width={selectedTexture.width}
                      height={selectedTexture.height}
                    />
                    <span className="fabric-zoom-icon" aria-hidden="true">
                      <Search size={21} strokeWidth={1.8} />
                    </span>
                  </button>
                </DialogTrigger>
                <DialogContent className="material-zoom-dialog">
                  <DialogTitle>{selectedTexture.name}</DialogTitle>
                  <DialogDescription>
                    {selectedTexture.description} Konfirmasikan jenis kain dan sampel pilihanmu
                    kepada admin.
                  </DialogDescription>
                  <img
                    className="dialog-image"
                    src={selectedPhoto}
                    alt={selectedTexture.description}
                    width={selectedTexture.width}
                    height={selectedTexture.height}
                  />
                  <div className="texture-dialog-controls">
                    <button
                      type="button"
                      aria-label="Tekstur sebelumnya"
                      onClick={() =>
                        setTextureIndex(
                          (textureIndex + materialTextures.length - 1) % materialTextures.length,
                        )
                      }
                    >
                      ←
                    </button>
                    <a href={selectedPhoto} target="_blank" rel="noopener noreferrer">
                      Buka resolusi penuh ↗
                    </a>
                    <button
                      type="button"
                      aria-label="Tekstur berikutnya"
                      onClick={() => setTextureIndex((textureIndex + 1) % materialTextures.length)}
                    >
                      →
                    </button>
                  </div>
                </DialogContent>
              </Dialog>
              <div className="texture-caption">
                <b>{selectedTexture.name}</b>
                <p>{selectedTexture.description}</p>
              </div>
              <div
                className="fabric-thumbs material-texture-thumbs"
                role="group"
                aria-label="Pilihan foto tekstur"
              >
                {materialTextures.map((texture, index) => (
                  <button
                    key={texture.id}
                    type="button"
                    className={textureIndex === index ? "active" : ""}
                    aria-pressed={textureIndex === index}
                    onClick={() => setTextureIndex(index)}
                  >
                    <img src={texture.thumbnail} alt="" width="320" height="200" loading="lazy" />
                    <small>{texture.name}</small>
                  </button>
                ))}
              </div>
            </div>
            <div className="fabric-copy" aria-live="polite">
              <span className="eyebrow">BAHAN {selectedTier.name.toUpperCase()}</span>
              <h2>{selectedFabric.toUpperCase()}</h2>
              <div className="fabric-options" role="group" aria-label="Pilihan kain">
                {selectedTier.items.map((fabric, fabricIndex) => (
                  <button
                    key={fabric}
                    type="button"
                    className={selection.fabricIndex === fabricIndex ? "active" : ""}
                    aria-pressed={selection.fabricIndex === fabricIndex}
                    onClick={() => setSelection({ tierIndex: selection.tierIndex, fabricIndex })}
                  >
                    {fabric}
                  </button>
                ))}
              </div>
              <p>
                Pilih kain untuk kebutuhan timmu. Foto di samping adalah referensi tekstur;
                konfirmasikan kecocokan jenis kain dan sampelnya bersama admin.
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
