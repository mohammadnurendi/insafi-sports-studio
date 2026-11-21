export const quotationMaterials = [
  "Reguler",
  "Premium",
  "Top Tier",
  "Microcool / Ultracool",
] as const;

// Starting price confirmed by the owner; tier totals are quoted by the admin.
export const startingJerseyPrice = 70000;
export const startingJerseyPriceLabel = `Rp${new Intl.NumberFormat("id-ID").format(startingJerseyPrice)}`;

export function buildQuotation(input: {
  quantity: string;
  material: string;
  outfit: string;
  note: string;
}) {
  const quantity = /^\d+$/.test(input.quantity.trim()) ? Number(input.quantity) : NaN;
  if (!Number.isSafeInteger(quantity) || quantity < 12) {
    return { error: "Masukkan jumlah minimal 12 pcs dengan angka bulat.", message: "", url: "" };
  }
  const material = quotationMaterials.includes(
    input.material as (typeof quotationMaterials)[number],
  )
    ? input.material
    : "Belum menentukan bahan";
  const outfit = input.outfit === "Jersey + celana" ? "Jersey + celana" : "Jersey saja";
  const message = [
    "Halo Insafi Sports, saya ingin meminta penawaran jersey custom.",
    "",
    `Jumlah: ${quantity} pcs`,
    `Kebutuhan: ${outfit}`,
    `Kelas bahan: ${material}`,
    input.note.trim() ? `Catatan: ${input.note.trim().slice(0, 600)}` : "",
    "",
    "Mohon info harga, pilihan aplikasi logo, dan estimasi pengerjaannya.",
  ]
    .filter((line, index, array) => line !== "" || array[index - 1] !== "")
    .join("\n");
  return {
    error: "",
    message,
    url: `https://wa.me/6289654269940?text=${encodeURIComponent(message)}`,
  };
}
