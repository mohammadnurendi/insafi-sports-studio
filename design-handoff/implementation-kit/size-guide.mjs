export function parseWidth(value) {
  if (value === null || value === undefined || String(value).trim() === "") return { status: "empty" };
  const raw = String(value).trim().replace(",", ".");
  if (!/^\d+(?:\.\d+)?$/.test(raw)) return { status: "invalid" };
  const width = Number(raw);
  if (!Number.isFinite(width) || width <= 0) return { status: "invalid" };
  return { status: "valid", width };
}
export function recommendSize(value, dataset, { requireApproval = true } = {}) {
  if (requireApproval && dataset?.approvedForProduction !== true) return { status: "unavailable", reason: "Dataset not approved" };
  const parsed = parseWidth(value);
  if (parsed.status !== "valid") return parsed;
  const rows = (dataset?.rows ?? []).filter(r => typeof r.size === "string" && Number.isFinite(r.width) && r.width > 0).slice().sort((a,b) => a.width - b.width);
  if (!rows.length) return { status: "unavailable" };
  const width = parsed.width;
  if (width < rows[0].width || width > rows.at(-1).width) return { status: "outside-range", width };
  const exact = rows.find(r => r.width === width);
  if (exact) return { status: "exact", width, candidates: [exact] };
  const upper = rows.findIndex(r => r.width > width);
  return { status: "between", width, candidates: [rows[upper - 1], rows[upper]] };
}
// Results compare a jersey's flat width only; they are not a fit guarantee or body-size prediction.

