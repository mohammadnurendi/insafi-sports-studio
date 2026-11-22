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

type Selection =
  { kind: "fabric"; tier: number; fabric: number } | { kind: "texture"; index: number };
export function MaterialGuide() {
  const [selection, setSelection] = useState<Selection>({ kind: "texture", index: 0 });
  const [zoomOpen, setZoomOpen] = useState(false);
  const [referenceIndex, setReferenceIndex] = useState(0);
  const tierIndex = selection.kind === "fabric" ? selection.tier : 0;
  const tier = materials[tierIndex];
  const fabric = selection.kind === "fabric" ? tier.items[selection.fabric] : null;
  const texture =
    selection.kind === "texture"
      ? materialTextures[selection.index]
      : materialTextures.find((t) => t.fabricName === fabric);
  const previewTexture = texture || materialTextures[referenceIndex];
  function chooseTexture(index: number) {
    setReferenceIndex(index);
    const name = materialTextures[index].fabricName;
    for (let ti = 0; name && ti < materials.length; ti++) {
      const fi = materials[ti].items.indexOf(name);
      if (fi >= 0) {
        setSelection({ kind: "fabric", tier: ti, fabric: fi });
        return;
      }
    }
    setSelection({ kind: "texture", index });
  }
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const name = query.get("bahan");
    for (let ti = 0; name && ti < materials.length; ti++) {
      const fi = materials[ti].items.indexOf(name);
      if (fi >= 0) {
        setSelection({ kind: "fabric", tier: ti, fabric: fi });
        return;
      }
    }
    const index = materialTextures.findIndex((t) => t.id === query.get("tekstur"));
    if (index >= 0) chooseTexture(index);
  }, []);
  const share = fabric ? `bahan=${encodeURIComponent(fabric)}` : `tekstur=${texture!.id}`;
  const message = fabric
    ? `Halo Insafi Sports, saya ingin konsultasi bahan ${fabric} pada kelas ${tier.name}. Mohon kirimkan foto sampel bahan ini.\n\nhttps://insafisports.vercel.app/material?${share}`
    : `Halo Insafi Sports, saya tertarik foto referensi ${texture!.name}. Mohon bantu cocokkan dengan nama bahan dan sampel yang tersedia.\n\nhttps://insafisports.vercel.app/material?${share}`;
  const whatsappUrl = `https://wa.me/6289654269940?text=${encodeURIComponent(message)}`;
  const textureIndex = materialTextures.findIndex((t) => t.id === previewTexture.id);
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
      <section className="light-section material-section swatch-book">
        <div className="container">
          <header className="swatch-heading" data-motion="reveal">
            <div>
              <span className="eyebrow">INSAFI MATERIALS</span>
              <h2>
                PILIHAN
                <br />
                <em>BAHAN.</em>
              </h2>
            </div>
            <p>
              Lihat permukaan kain dari dekat.
              <br />
              Tentukan pilihan setelah mencoba sampelnya.
            </p>
          </header>
          <div className="swatch-layout">
            <div className="swatch-gallery">
              <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="swatch-main-photo"
                    aria-label={`Perbesar ${previewTexture.name}`}
                  >
                    <img
                      key={previewTexture.id}
                      src={previewTexture.image}
                      alt={previewTexture.description}
                      width={previewTexture.width}
                      height={previewTexture.height}
                    />
                    <span aria-hidden="true">
                      <Search size={23} />
                    </span>
                  </button>
                </DialogTrigger>
                <DialogContent className="material-zoom-dialog">
                  <DialogTitle>{previewTexture.name}</DialogTitle>
                  <DialogDescription>
                    {previewTexture.description} Cocokkan nama bahan dan sampelnya dengan admin.
                  </DialogDescription>
                  <img
                    className="dialog-image"
                    src={previewTexture.image}
                    alt={previewTexture.description}
                    width={previewTexture.width}
                    height={previewTexture.height}
                  />
                  <div className="texture-dialog-controls">
                    <button
                      aria-label="Tekstur sebelumnya"
                      onClick={() =>
                        chooseTexture(
                          (textureIndex + materialTextures.length - 1) % materialTextures.length,
                        )
                      }
                    >
                      ←
                    </button>
                    <a href={previewTexture.image} target="_blank" rel="noopener noreferrer">
                      Buka resolusi penuh ↗
                    </a>
                    <button
                      aria-label="Tekstur berikutnya"
                      onClick={() => chooseTexture((textureIndex + 1) % materialTextures.length)}
                    >
                      →
                    </button>
                  </div>
                </DialogContent>
              </Dialog>
              <div className="swatch-photo-caption">
                <b>{previewTexture.name}</b>
                <span>Foto referensi tekstur</span>
              </div>
              <div className="swatch-samples" role="group" aria-label="Pilihan foto tekstur">
                {materialTextures.map((item, i) => (
                  <button
                    type="button"
                    key={item.id}
                    aria-label={item.name}
                    aria-pressed={previewTexture.id === item.id}
                    onClick={() => chooseTexture(i)}
                  >
                    <img src={item.thumbnail} alt="" width="320" height="164" loading="lazy" />
                    <span>{item.name}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="swatch-selection">
              <span className="eyebrow">UNTUK JERSEY TIMMU</span>
              <h3>{fabric || "Temukan kain yang pas."}</h3>
              <p>Pilih kelas dan nama kain untuk dibahas bersama admin.</p>
              <label htmlFor="fabric-tier">Kelas bahan</label>
              <select
                id="fabric-tier"
                value={selection.kind === "fabric" ? tierIndex : ""}
                onChange={(event) =>
                  setSelection({ kind: "fabric", tier: Number(event.target.value), fabric: 0 })
                }
              >
                <option value="" disabled>
                  Pilih kelas bahan
                </option>
                {materials.map((item, i) => (
                  <option key={item.name} value={i}>
                    {item.name}
                  </option>
                ))}
              </select>
              <label htmlFor="fabric-name">Nama kain</label>
              <select
                id="fabric-name"
                value={selection.kind === "fabric" ? selection.fabric : ""}
                onChange={(event) =>
                  setSelection({
                    kind: "fabric",
                    tier: tierIndex,
                    fabric: Number(event.target.value),
                  })
                }
              >
                <option value="" disabled>
                  Pilih nama kain
                </option>
                {tier.items.map((item, i) => (
                  <option key={item} value={i}>
                    {item}
                  </option>
                ))}
              </select>
              <p className="swatch-sample-note">
                {fabric
                  ? `Minta foto sampel ${fabric} untuk memastikan tekstur dan warna. Foto yang ditampilkan adalah referensi tekstur, bukan penanda nama kain.`
                  : "Nama kain dan foto sampelnya dicocokkan bersama admin. Harga mengikuti pilihan dan kebutuhan tim."}
              </p>
              <a
                className="swatch-consult"
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {fabric ? `Minta sampel ${fabric}` : "Diskusikan pilihan bahan"}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="cta">
        <div className="container">
          <h2>MASIH BINGUNG PILIH BAHAN?</h2>
          <p>Ceritakan kebutuhan timmu. Admin bantu mencocokkan pilihan bahan dan sampelnya.</p>
          <a className="pill" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
            Chat Admin di WhatsApp <span aria-hidden="true">→</span>
          </a>
        </div>
      </section>
    </>
  );
}
