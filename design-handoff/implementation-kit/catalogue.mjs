export function filterCatalogue(items, { kind = "design", query = "", limit = Infinity } = {}) {
  const term = String(query).trim().toLocaleLowerCase("id-ID");
  return items.filter(item => item.kind === kind && (!term || [item.code, item.name, ...(item.tags ?? [])].join(" ").toLocaleLowerCase("id-ID").includes(term))).slice(0, Math.max(0, limit));
}
export function selectMaterial(tiers, tierId, fabricId) {
  const tier = tiers.find(item => item.id === tierId);
  if (!tier) return null;
  const fabric = tier.fabrics.find(item => item.id === fabricId) ?? tier.fabrics[0] ?? null;
  return { tier, fabric };
}
export function filterPortfolio(items, filter = "all") {
  if (filter === "newest") return [...items].sort((a,b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
  if (filter === "all") return [...items];
  return items.filter(item => (item.tags ?? []).includes(filter));
}

