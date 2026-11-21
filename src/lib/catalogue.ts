import { products as existingProducts } from "./insafi-data";
import { expandedDesigns, expandedMotifs } from "./expanded-collection";
import { additionalKits } from "./complete-kits";

export type CatalogueKind = "Pilihan Desain" | "Pilihan Motif" | "Produk Jadi";

export type CatalogueProduct = {
  id: string;
  code: string;
  name: string;
  kind: CatalogueKind;
  image: string;
  fullImage?: string;
  description?: string;
  palette?: string[];
  pairedId?: string;
  vectorFile?: string;
  fullKit?: boolean;
};

export const featuredProducts = [
  {
    id: "ins-01",
    code: "INS-01",
    name: "Pink Rush",
    homeLabel: "Jersey Full Print Tim Esport",
    image: "/media/remake/products/featured-1.webp",
  },
  {
    id: "ins-02",
    code: "INS-02",
    name: "Red Tempo",
    homeLabel: "Jersey Custom Sublim Tim Futsal",
    image: "/media/remake/products/featured-2.webp",
  },
  {
    id: "ins-03",
    code: "INS-03",
    name: "Heritage",
    homeLabel: "Jersey Custom Printing Tim Sepak Bola",
    image: "/media/remake/products/featured-3.webp",
  },
  {
    id: "ins-04",
    code: "INS-04",
    name: "Blue Motion",
    homeLabel: "Jersey Custom Wanita Tim Voli",
    image: "/media/remake/products/featured-4.webp",
  },
];

const designNames = [
  "Emerald Motion",
  "Blue Line",
  "Pink Rush",
  "Purple Night",
  "Heritage Cream",
  "Orange Tempo",
  "Navy Stripe",
  "Forest Gold",
  "Yellow Strike",
  "Sky Away",
  "Red Fade",
  "Scarlet",
  "Olive Check",
  "Yellow Edge",
  "Teal Line",
  "Cream Away",
];
const motifNames = [
  "Emerald Angles",
  "Blue Contour",
  "Pink Flow",
  "Violet Stripes",
  "Ivory Waves",
  "Burgundy Bolt",
];

// Generated designs are consultation references. Existing source product IDs stay stable for saved selections.
export const catalogue: CatalogueProduct[] = [
  ...featuredProducts.map((product): CatalogueProduct => ({
    ...product,
    kind: "Pilihan Desain",
    fullKit: true,
    description:
      "Set baju dan celana dengan tampilan depan–belakang. Warna, nama, nomor, serta logo tim dapat disesuaikan bersama admin.",
  })),
  ...additionalKits,
  ...expandedDesigns,
  ...designNames.map((name, index): CatalogueProduct => ({
    id: `d-${String(index + 1).padStart(2, "0")}`,
    code: `D-${String(index + 1).padStart(2, "0")}`,
    name,
    kind: "Pilihan Desain",
    image: `/media/remake/products/design-${String(index + 1).padStart(2, "0")}.webp`,
  })),
  ...expandedMotifs,
  ...motifNames.map((name, index): CatalogueProduct => ({
    id: `m-${String(index + 1).padStart(2, "0")}`,
    code: `M-${String(index + 1).padStart(2, "0")}`,
    name,
    kind: "Pilihan Motif",
    image: `/media/remake/motifs/motif-${String(index + 1).padStart(2, "0")}.webp`,
  })),
  ...existingProducts
    .filter((product) => product.gallery?.length)
    .map((product, index): CatalogueProduct => ({
      id: product.id,
      code: `REF-${String(index + 1).padStart(2, "0")}`,
      name: product.name,
      kind: "Produk Jadi",
      image: product.image,
    })),
];
