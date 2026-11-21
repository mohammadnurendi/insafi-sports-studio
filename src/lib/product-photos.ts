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

export const productGallery = [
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
].map((photo) => ({
  ...photo,
  addedAt: "2026-11-21",
  fullImage: photo.image.replace(".preview.webp", ".webp"),
}));
