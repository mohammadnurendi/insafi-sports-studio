import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Circle, Search } from "lucide-react";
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
  const [referenceIndex, setReferenceIndex] = useState(0);
  const [activeTier, setActiveTier] = useState(0);
  const tierIndex = selection.kind === "fabric" ? selection.tier : activeTier;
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
        setActiveTier(ti);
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
        setActiveTier(ti);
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
      <section className="ins-material" aria-labelledby="material-selection-title">
        <div className="container">
          <header className="ins-material-heading" data-motion="reveal">
            <div>
              <span className="eyebrow">PILIHAN BAHAN</span>
              <h2 id="material-selection-title">Kain, dari dekat.</h2>
            </div>
            <p>
              Mulai dari kelas bahan, lalu pilih kain untuk timmu. Buka fotonya untuk memperhatikan
              permukaan dan rajutannya.
            </p>
          </header>
          <div className="ins-material-classes" role="group" aria-label="Kelas bahan">
            {materials.map((item, i) => (
              <button
                key={item.name}
                type="button"
                aria-pressed={tierIndex === i}
                onClick={() => {
                  setActiveTier(i);
                  setSelection({ kind: "fabric", tier: i, fabric: 0 });
                }}
              >
                <span>{i === 3 ? "Microcool" : item.name}</span>
              </button>
            ))}
          </div>
          <div className="ins-material-workbench">
            <div className="ins-material-picker">
              <div className="ins-material-current" aria-live="polite">
                <span className="eyebrow">
                  {fabric ? `KELAS ${tier.name.toUpperCase()}` : "KELAS PILIHAN"}
                </span>
                <h3 key={`${tierIndex}-${fabric || "class"}`}>
                  {fabric || (tierIndex === 3 ? "Microcool" : tier.name)}
                </h3>
                <p>
                  {fabric
                    ? `Pilihanmu: ${fabric}. Bahas sampel, warna, dan kebutuhan timmu bersama admin.`
                    : summaries[tierIndex]}
                </p>
              </div>
              <div className="ins-material-fabric-heading">
                <span>PILIH KAIN</span>
                <span>{tier.items.length} pilihan</span>
              </div>
              <div className="ins-material-fabrics" role="group" aria-label="Pilihan kain">
                {tier.items.map((item, i) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={fabric === item}
                    onClick={() => setSelection({ kind: "fabric", tier: tierIndex, fabric: i })}
                  >
                    <span>{item}</span>
                    {fabric === item ? (
                      <Check size={17} aria-hidden="true" />
                    ) : (
                      <Circle size={8} aria-hidden="true" />
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="ins-material-visual" data-motion="reveal">
              <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="ins-material-photo material-texture-image"
                    aria-label={`Perbesar ${previewTexture.name}`}
                  >
                    <img
                      key={previewTexture.id}
                      src={previewTexture.image}
                      alt={previewTexture.description}
                      width={previewTexture.width}
                      height={previewTexture.height}
                    />
                    <span className="ins-material-magnify" aria-hidden="true">
                      <Search size={22} />
                    </span>
                    <span className="ins-material-photo-hint" aria-hidden="true">
                      Lihat lebih dekat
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
              <div className="ins-material-caption" aria-live="polite">
                <span>FOTO REFERENSI</span>
                <p>{previewTexture.name}</p>
              </div>
              <div className="ins-material-photos" role="group" aria-label="Pilihan foto tekstur">
                {materialTextures.map((item, i) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={previewTexture.id === item.id}
                    onClick={() => chooseTexture(i)}
                  >
                    <img src={item.thumbnail} alt="" width="320" height="164" loading="lazy" />
                    <span>{item.fabricName || item.name}</span>
                  </button>
                ))}
              </div>
              <p className="ins-material-reference-note">
                Foto memperlihatkan karakter rajutan. Nama kain pada foto dicocokkan dengan sampel
                bersama admin.
              </p>
            </div>
            <div className="ins-material-send">
              <p>
                {fabric
                  ? "Minta foto sampel kain pilihanmu."
                  : "Kirim foto referensi ini ke admin untuk dicocokkan."}
              </p>
              <a className="pill" href={whatsappUrl} target="_blank" rel="noopener noreferrer">
                {fabric ? `Tanya bahan ${fabric}` : "Tanya foto ini"}
                <ArrowUpRight size={18} aria-hidden="true" />
              </a>
              <small>Harga disesuaikan dengan spesifikasi pesanan.</small>
            </div>
          </div>
          <div className="ins-material-next">
            <p>Setelah bahan, temukan ukuran yang pas.</p>
            <a href="/size-chart">
              Panduan ukuran <ArrowUpRight size={19} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
