import { catalogue, featuredProducts } from "./catalogue";
import { realFeaturedProducts } from "./product-photos";
import { expandedDesigns } from "./expanded-collection";

// Mix the approved jersey concepts with existing product photography.
// Keep the original catalogue IDs so favorites and direct links stay intact.
export const mixedFeaturedProducts = [
  realFeaturedProducts[0],
  { ...featuredProducts[1], homeLabel: featuredProducts[1].name },
  realFeaturedProducts[2],
  { ...featuredProducts[3], homeLabel: featuredProducts[3].name },
  ...expandedDesigns.slice(0, 4).map((product) => ({ ...product, homeLabel: product.name })),
];

// The catalogue carousel shows one jersey per photograph, as requested.
// Full shirt-and-shorts kits remain available in the design library.
export const catalogueFeaturedProducts = catalogue
  .filter((product) => product.kind === "Pilihan Desain" && !product.fullKit)
  .map((product) => ({ ...product, homeLabel: product.name }));
