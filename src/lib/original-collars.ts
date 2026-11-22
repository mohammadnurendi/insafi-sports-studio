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

// Original artwork supplied by the user in Kerah-Jersey-HD-25-Gambar.zip.
// Full PNGs are byte-for-byte originals; thumbnails resize the full canvas only.
// Provenance and hashes: design-handoff/data/ORIGINAL-COLLAR-ASSETS.json.
export const originalCollars: OriginalCollar[] = [
  {
    id: "normal-01",
    name: "Normal 1",
    group: "Normal",
    image: "/media/collars/original/normal-01-thumb.webp",
    fullImage: "/media/collars/original/normal-01.png",
  },
  {
    id: "normal-02",
    name: "Normal 2",
    group: "Normal",
    image: "/media/collars/original/normal-02-thumb.webp",
    fullImage: "/media/collars/original/normal-02.png",
  },
  {
    id: "normal-03",
    name: "Normal 3",
    group: "Normal",
    image: "/media/collars/original/normal-03-thumb.webp",
    fullImage: "/media/collars/original/normal-03.png",
  },
  {
    id: "normal-04",
    name: "Normal 4",
    group: "Normal",
    image: "/media/collars/original/normal-04-thumb.webp",
    fullImage: "/media/collars/original/normal-04.png",
  },
  {
    id: "normal-05",
    name: "Normal 5",
    group: "Normal",
    image: "/media/collars/original/normal-05-thumb.webp",
    fullImage: "/media/collars/original/normal-05.png",
  },
  {
    id: "normal-06",
    name: "Normal 6",
    group: "Normal",
    image: "/media/collars/original/normal-06-thumb.webp",
    fullImage: "/media/collars/original/normal-06.png",
  },
  {
    id: "normal-07",
    name: "Normal 7",
    group: "Normal",
    image: "/media/collars/original/normal-07-thumb.webp",
    fullImage: "/media/collars/original/normal-07.png",
  },
  {
    id: "normal-08",
    name: "Normal 8",
    group: "Normal",
    image: "/media/collars/original/normal-08-thumb.webp",
    fullImage: "/media/collars/original/normal-08.png",
  },
  {
    id: "normal-09",
    name: "Normal 9",
    group: "Normal",
    image: "/media/collars/original/normal-09-thumb.webp",
    fullImage: "/media/collars/original/normal-09.png",
  },
  {
    id: "normal-10",
    name: "Normal 10",
    group: "Normal",
    image: "/media/collars/original/normal-10-thumb.webp",
    fullImage: "/media/collars/original/normal-10.png",
  },
  {
    id: "normal-11",
    name: "Normal 11",
    group: "Normal",
    image: "/media/collars/original/normal-11-thumb.webp",
    fullImage: "/media/collars/original/normal-11.png",
  },
  {
    id: "normal-12",
    name: "Normal 12",
    group: "Normal",
    image: "/media/collars/original/normal-12-thumb.webp",
    fullImage: "/media/collars/original/normal-12.png",
  },
  {
    id: "normal-13",
    name: "Normal 13",
    group: "Normal",
    image: "/media/collars/original/normal-13-thumb.webp",
    fullImage: "/media/collars/original/normal-13.png",
  },
  {
    id: "normal-14",
    name: "Normal 14",
    group: "Normal",
    image: "/media/collars/original/normal-14-thumb.webp",
    fullImage: "/media/collars/original/normal-14.png",
  },
  {
    id: "normal-15",
    name: "Normal 15",
    group: "Normal",
    image: "/media/collars/original/normal-15-thumb.webp",
    fullImage: "/media/collars/original/normal-15.png",
  },
  {
    id: "normal-16",
    name: "Normal 16",
    group: "Normal",
    image: "/media/collars/original/normal-16-thumb.webp",
    fullImage: "/media/collars/original/normal-16.png",
  },
  {
    id: "classic-01",
    name: "Classic 1",
    group: "Classic",
    image: "/media/collars/original/classic-01-thumb.webp",
    fullImage: "/media/collars/original/classic-01.png",
  },
  {
    id: "classic-02",
    name: "Classic 2",
    group: "Classic",
    image: "/media/collars/original/classic-02-thumb.webp",
    fullImage: "/media/collars/original/classic-02.png",
  },
  {
    id: "classic-03",
    name: "Classic 3",
    group: "Classic",
    image: "/media/collars/original/classic-03-thumb.webp",
    fullImage: "/media/collars/original/classic-03.png",
  },
  {
    id: "classic-04",
    name: "Classic 4",
    group: "Classic",
    image: "/media/collars/original/classic-04-thumb.webp",
    fullImage: "/media/collars/original/classic-04.png",
  },
  {
    id: "classic-05",
    name: "Classic 5",
    group: "Classic",
    image: "/media/collars/original/classic-05-thumb.webp",
    fullImage: "/media/collars/original/classic-05.png",
  },
  {
    id: "classic-06",
    name: "Classic 6",
    group: "Classic",
    image: "/media/collars/original/classic-06-thumb.webp",
    fullImage: "/media/collars/original/classic-06.png",
  },
  {
    id: "classic-07",
    name: "Classic 7",
    group: "Classic",
    image: "/media/collars/original/classic-07-thumb.webp",
    fullImage: "/media/collars/original/classic-07.png",
  },
  {
    id: "classic-08",
    name: "Classic 8",
    group: "Classic",
    image: "/media/collars/original/classic-08-thumb.webp",
    fullImage: "/media/collars/original/classic-08.png",
  },
  {
    id: "classic-09",
    name: "Classic 9",
    group: "Classic",
    image: "/media/collars/original/classic-09-thumb.webp",
    fullImage: "/media/collars/original/classic-09.png",
  },
];
