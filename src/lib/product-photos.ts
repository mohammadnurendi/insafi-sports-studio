import { pageHeroImages } from "./hero-images";

const creamFront = "/media/insafi-originals/basket-vintage-cream-1.preview.webp";
const creamDetail = "/media/insafi-originals/basket-vintage-cream-2.preview.webp";
const blueFront = "/media/insafi-originals/football-blue-prospect-1.preview.webp";
const blueDetail = "/media/insafi-originals/football-blue-prospect-2.preview.webp";
const blackDetail = "/media/insafi-originals/football-instagram-slide-1.preview.webp";
const blackFront = "/media/insafi-originals/football-instagram-slide-2.preview.webp";
const maroonFront = "/media/insafi-originals/futsal-maroon-motion-1.preview.webp";
const maroonDetail = "/media/insafi-originals/futsal-maroon-motion-2.preview.webp";
const scarletLabel = "/media/insafi-originals/futsal-scarlet-detail-1.preview.webp";
const scarletFront = "/media/insafi-originals/futsal-scarlet-detail-2.preview.webp";

// Existing Insafi product photographs. No generated imagery or screenshot crops.
export const productPhotos = {
  creamFront,
  creamDetail,
  blueFront,
  blueDetail,
  blackDetail,
  blackFront,
  maroonFront,
  maroonDetail,
  scarletLabel,
  scarletFront,
};

export const realFeaturedProducts = [
  {
    id: "vintage-cream",
    code: "REF-02",
    name: "Vintage Cream",
    homeLabel: "Vintage Cream",
    image: creamFront,
  },
  {
    id: "arcade-raisey",
    code: "REF-01",
    name: "Arcade Raisey",
    homeLabel: "Arcade Raisey",
    image: blackFront,
  },
  {
    id: "maroon-motion",
    code: "REF-03",
    name: "Maroon Motion",
    homeLabel: "Maroon Motion",
    image: maroonFront,
  },
  {
    id: "blue-prospect",
    code: "REF-05",
    name: "Blue Prospect",
    homeLabel: "Blue Prospect",
    image: blueFront,
  },
];

export const editorialDetails = [
  {
    id: "detail-embroidered-crest",
    image: "/media/jersey-details/embroidered-crest.preview.webp",
    name: "Referensi bordir simbol pada jersey hijau tua",
    tag: "Detail Jersey",
    ratio: 0.8,
  },
  {
    id: "detail-matte-transfer",
    image: "/media/jersey-details/matte-transfer.preview.webp",
    name: "Referensi aplikasi logo pada jersey navy",
    tag: "Detail Jersey",
    ratio: 0.8,
  },
  {
    id: "detail-woven-patch",
    image: "/media/jersey-details/woven-patch.preview.webp",
    name: "Referensi patch dan jahitan pada jersey burgundy",
    tag: "Detail Jersey",
    ratio: 0.8,
  },
  {
    id: "detail-double-needle-hem",
    image: "/media/jersey-details/double-needle-hem.preview.webp",
    name: "Referensi finishing jahitan dan rib jersey cream",
    tag: "Detail Jersey",
    ratio: 0.8,
  },
];

export const extraJerseyDetails = [
  ["raised-silicone", "Contoh logo 3D ivory pada jersey hitam"],
  ["dtf-ivory", "Contoh logo DTF hijau pada jersey ivory"],
  ["sublimation-contour", "Detail motif kontur sublimasi pada kain biru"],
  ["embroidered-gold", "Contoh bordir emas pada jersey hijau tua"],
  ["woven-label", "Detail label woven pada jahitan jersey burgundy"],
  ["flatlock-panel", "Detail sambungan jahit dan panel ventilasi jersey"],
].map(([id, name]) => ({
  id: `detail-${id}`,
  image: `/media/jersey-details/${id}.preview.webp`,
  name,
  tag: "Detail Jersey",
  ratio: 0.8,
}));

// Reuse the approved inner-page hero photographs without text or gradients.
// The Home hero is excluded: people remain confined to the Home hero.
export const heroJerseyDetails = [
  ["catalogue", pageHeroImages.katalog, "Detail kerah dan aksen jersey navy"],
  [
    "material",
    "/media/page-heroes/material-jacquard.webp",
    "Detail tenunan jacquard dan motif kain",
  ],
  // Gallery IDs identify the original photographs even when page heroes are swapped.
  ["size", "/media/page-heroes/size-hem.webp", "Detail kelim dan jalur jahitan jersey"],
  ["order", pageHeroImages.order, "Jersey terlipat dan detail finishing"],
  ["portfolio", "/media/remake/fabric-hero.webp", "Bordir hitam pada jersey cream dan navy"],
  ["about", "/media/page-heroes/about-embroidery.webp", "Detail bordir pada kain burgundy"],
  ["contact", pageHeroImages.contact, "Detail rib dan jahitan jersey hijau"],
  ["pricing", pageHeroImages.pricing, "Detail motif printing dan kain jersey biru"],
].map(([id, image, name]) => ({
  id: `hero-detail-${id}`,
  image,
  name,
  tag: "Detail Jersey",
  ratio: 1.65,
}));

export const productGallery = [
  ...extraJerseyDetails,
  ...editorialDetails,
  {
    id: "cream-detail",
    image: creamDetail,
    name: "Kerah dan identitas jersey cream",
    tag: "Detail Jersey",
    ratio: 209 / 276,
  },
  {
    id: "cream-front",
    image: creamFront,
    name: "Jersey Vintage Cream",
    tag: "Jersey",
    ratio: 209 / 222,
  },
  {
    id: "blue-detail",
    image: blueDetail,
    name: "Detail logo dan tekstur jersey biru",
    tag: "Detail Jersey",
    ratio: 209 / 204,
  },
  {
    id: "maroon-front",
    image: maroonFront,
    name: "Jersey Maroon Motion",
    tag: "Jersey",
    ratio: 198 / 242,
  },
  {
    id: "label-detail",
    image: scarletLabel,
    name: "Detail label pada bagian dalam kerah",
    tag: "Detail Jersey",
    ratio: 198 / 264,
  },
  {
    id: "maroon-detail",
    image: maroonDetail,
    name: "Finishing lengan dan tekstur kain",
    tag: "Detail Jersey",
    ratio: 198 / 215,
  },
  {
    id: "black-detail",
    image: blackDetail,
    name: "Detail printing jersey motif gelap",
    tag: "Detail Jersey",
    ratio: 206 / 260,
  },
  {
    id: "black-front",
    image: blackFront,
    name: "Jersey Arcade Raisey",
    tag: "Jersey",
    ratio: 206 / 240,
  },
  {
    id: "scarlet-detail",
    image: scarletFront,
    name: "Detail bagian depan Scarlet",
    tag: "Detail Jersey",
    ratio: 206 / 177,
  },
  {
    id: "blue-front",
    image: blueFront,
    name: "Jersey Blue Prospect",
    tag: "Jersey",
    ratio: 206 / 260,
  },
  ...heroJerseyDetails,
].map((photo) => ({
  ...photo,
  addedAt: "2026-11-21",
  fullImage: photo.image.replace(".preview.webp", ".webp"),
}));
