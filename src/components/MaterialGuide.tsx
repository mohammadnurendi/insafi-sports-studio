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
const summaries = [
  "Pilihan ekonomis",
  "Tekstur emboss",
  "Pilihan berkarakter",
  "Microcool / Ultracool",
];
export function MaterialGuide() {
  const [selection, setSelection] = useState<Selection>({ kind: "texture", index: 0 });
  const [zoomOpen, setZoomOpen] = useState(false);
  const tierIndex = selection.kind === "fabric" ? selection.tier : 0;
  const tier = materials[tierIndex];
  const fabric = selection.kind === "fabric" ? tier.items[selection.fabric] : null;
  const texture =
    selection.kind === "texture"
      ? materialTextures[selection.index]
      : materialTextures.find((t) => t.fabricName === fabric);
  const title = fabric || texture!.name;
  function chooseTexture(index: number) {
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
  const textureIndex = texture ? materialTextures.findIndex((t) => t.id === texture.id) : -1;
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
              Klik pilihan bahan atau foto untuk melihat detailnya. Minta sampel kepada admin
              sebelum menentukan pilihan timmu.
            </p>
          </div>
          <div className="tier-grid" role="group" aria-label="Kelas bahan">
            {materials.map((item, i) => (
              <button
                key={item.name}
                type="button"
                className={selection.kind === "fabric" && tierIndex === i ? "active" : ""}
                aria-pressed={selection.kind === "fabric" && tierIndex === i}
                onClick={() => setSelection({ kind: "fabric", tier: i, fabric: 0 })}
              >
                <div className="tier-title">
                  <small>{String(i + 1).padStart(2, "0")}</small>
                  <b>{i === 3 ? "Microcool" : item.name}</b>
                </div>
                <span>{summaries[i]}</span>
              </button>
            ))}
          </div>
          <div className="material-detail">
            <div>
              {texture ? (
                <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
                  <DialogTrigger asChild>
                    <button
                      type="button"
                      className="fabric-image material-texture-image"
                      aria-label={`Perbesar ${title}`}
                    >
                      <img
                        key={texture.id}
                        src={texture.image}
                        alt={texture.description}
                        width={texture.width}
                        height={texture.height}
                      />
                      <span className="fabric-zoom-icon" aria-hidden="true">
                        <Search size={21} />
                      </span>
                    </button>
                  </DialogTrigger>
                  <DialogContent className="material-zoom-dialog">
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>
                      {texture.description} Cocokkan nama bahan dan sampelnya dengan admin.
                    </DialogDescription>
                    <img
                      className="dialog-image"
                      src={texture.image}
                      alt={texture.description}
                      width={texture.width}
                      height={texture.height}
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
                      <a href={texture.image} target="_blank" rel="noopener noreferrer">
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
              ) : (
                <div className="fabric-sample-placeholder">
                  <b>Sampel {fabric}</b>
                  <p>
                    Minta foto sampel {fabric} kepada admin untuk melihat tekstur dan warna yang
                    tersedia.
                  </p>
                  <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                    Minta foto sampel ↗
                  </a>
                </div>
              )}
              <div className="texture-caption">
                <b>{title}</b>
                <p>{texture ? texture.description : `Pilihan bahan ${tier.name}.`}</p>
              </div>
              <div
                className="fabric-thumbs material-texture-thumbs"
                role="group"
                aria-label="Pilihan foto tekstur"
              >
                <p className="texture-list-title">Jelajahi foto referensi</p>
                {materialTextures.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    className={texture?.id === item.id ? "active" : ""}
                    aria-pressed={texture?.id === item.id}
                    onClick={() => chooseTexture(i)}
                  >
                    <img src={item.thumbnail} alt="" width="320" height="164" loading="lazy" />
                    <small>{item.fabricName || item.name}</small>
                  </button>
                ))}
              </div>
            </div>
            <div className="fabric-copy" aria-live="polite">
              <span className="eyebrow">
                {fabric ? `BAHAN ${tier.name.toUpperCase()}` : "REFERENSI TEKSTUR"}
              </span>
              <h2>{title.toUpperCase()}</h2>
              <div className="fabric-options" role="group" aria-label="Pilihan kain">
                {tier.items.map((item, i) => (
                  <button
                    key={item}
                    type="button"
                    className={fabric === item ? "active" : ""}
                    aria-pressed={fabric === item}
                    onClick={() => setSelection({ kind: "fabric", tier: tierIndex, fabric: i })}
                  >
                    {item}
                  </button>
                ))}
              </div>
              <p>
                {fabric
                  ? `Kamu memilih ${fabric}. Konsultasikan foto sampel, warna, dan kebutuhan pemakaiannya bersama admin.`
                  : "Foto ini menunjukkan karakter rajutan. Admin bantu mencocokkannya dengan nama kain dan sampel yang tersedia."}
              </p>
              <dl>
                <div>
                  <dt>{fabric ? "Kelas bahan" : "Pilihan foto"}</dt>
                  <dd>{fabric ? tier.name : title}</dd>
                </div>
                <div>
                  <dt>{fabric ? "Pilihan aktif" : "Nama kain"}</dt>
                  <dd>{fabric || "Cocokkan dengan admin"}</dd>
                </div>
                <div>
                  <dt>Harga</dt>
                  <dd>Konfirmasi admin</dd>
                </div>
              </dl>
              <a className="pill" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                {fabric ? `Tanya bahan ${fabric}` : "Konfirmasi sampel ke admin"}
                <span aria-hidden="true">→</span>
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
