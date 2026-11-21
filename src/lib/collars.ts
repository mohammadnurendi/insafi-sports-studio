// Names and order follow the user's Classic 1–9 / Normal 1–16 reference sheet.
export const collarReferences = [
  ...Array.from({ length: 9 }, (_, i) => ({
    number: i + 1,
    name: `Classic ${i + 1}`,
    category: "Classic",
    variant: i + 1,
    detail: `Kerah Classic ${i + 1}, mengikuti bentuk dan penomoran pada acuan pilihan kerah.`,
  })),
  ...Array.from({ length: 16 }, (_, i) => ({
    number: i + 10,
    name: `Normal ${i + 1}`,
    category: "Normal",
    variant: i + 1,
    detail: `Kerah Normal ${i + 1}, mengikuti bentuk dan penomoran pada acuan pilihan kerah.`,
  })),
];
export type CollarReference = (typeof collarReferences)[number];
