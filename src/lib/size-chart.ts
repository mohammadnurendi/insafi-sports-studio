// Transcribed from the Insafi size guide supplied by the user in chat.
// The user separately confirmed the last children's row as XXL / 2XL, 47 × 64 cm.
// Measurements describe the garment laid flat, in centimetres.
export const sizeCharts = {
  Dewasa: [
    { size: "S", width: 50, length: 69 },
    { size: "M", width: 52, length: 71 },
    { size: "L", width: 54, length: 73 },
    { size: "XL", width: 56, length: 74 },
    { size: "2XL", width: 58, length: 76 },
    { size: "3XL", width: 60, length: 78 },
  ],
  Anak: [
    { size: "XS", width: 37, length: 50 },
    { size: "S", width: 39, length: 52 },
    { size: "M", width: 41, length: 55 },
    { size: "L", width: 43, length: 58 },
    { size: "XL", width: 45, length: 61 },
    { size: "2XL", width: 47, length: 64 },
  ],
} as const;

export type SizeGroup = keyof typeof sizeCharts;

export function getSizeSuggestion(width: number, group: SizeGroup) {
  const rows = sizeCharts[group];
  if (!Number.isFinite(width) || width < rows[0].width || width > rows[rows.length - 1].width)
    return null;
  let closest = 0;
  for (let index = 1; index < rows.length; index++) {
    // Equal distance keeps the smaller size, as in the user's interaction example.
    if (Math.abs(rows[index].width - width) < Math.abs(rows[closest].width - width))
      closest = index;
  }
  return { row: rows[closest], looser: rows[closest + 1] ?? null };
}
