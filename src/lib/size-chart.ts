// Size suggestion from a size chart (rows come from the CMS, smallest to largest).
// Measurements describe the garment laid flat, in centimetres. No `@/` imports: tested with `node --test`.
export type SizeRow = { size: string; width: number; length: number };

export function getSizeSuggestion(width: number, rows: SizeRow[]) {
  if (!rows.length || !Number.isFinite(width) || width < rows[0].width || width > rows[rows.length - 1].width)
    return null;
  let closest = 0;
  for (let index = 1; index < rows.length; index++) {
    // Equal distance keeps the smaller size, as in the user's interaction example.
    if (Math.abs(rows[index].width - width) < Math.abs(rows[closest].width - width)) closest = index;
  }
  return { row: rows[closest], looser: rows[closest + 1] ?? null };
}
