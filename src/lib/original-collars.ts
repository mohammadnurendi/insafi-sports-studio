export type CollarGroup = "Normal" | "Classic";
export type OriginalCollar = {
  id: string;
  name: string;
  group: CollarGroup;
  image: string;
  fullImage: string;
};

// Prices transcribed from the user's supplied tariff image, 22 November 2026.
export const collarPrices = { Normal: 0, Classic: 10000, buttons: 2000 } as const;
export const collarPriceLabel = (group: CollarGroup) =>
  collarPrices[group] === 0 ? "Gratis" : `+Rp${collarPrices[group].toLocaleString("id-ID")}`;

// Only lossless crops of the original uploaded artwork belong here.
// Inline chat previews are not mounted as files; no substitute drawings are used.
export const originalCollars: OriginalCollar[] = [];
