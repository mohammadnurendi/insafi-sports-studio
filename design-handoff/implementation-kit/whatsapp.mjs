// Pure helpers; opening the URL is a user-triggered UI action. No auto-send or network call.
export function normalizePhone(value) {
  const phone = String(value ?? "").replace(/[+\s().-]/g, "");
  if (!/^[1-9]\d{7,14}$/.test(phone)) throw new TypeError("Invalid international WhatsApp phone");
  return phone;
}
export function whatsappUrl(phone, text) {
  return "https://wa.me/" + normalizePhone(phone) + "?text=" + encodeURIComponent(String(text));
}
export function quantity(value, minimum = 1) {
  if (value === "" || value === null || value === undefined || typeof value === "boolean") throw new RangeError("Quantity required");
  const result = Number(value);
  if (!Number.isSafeInteger(result) || result < minimum) throw new RangeError("Quantity must be a valid integer");
  return result;
}
export function contactMessage({ name = "", team = "", topic = "konsultasi desain", count }, { brand = "Insafi Sports", minimum = 1 } = {}) {
  const qty = quantity(count, minimum);
  const lines = ["Halo " + brand + ", saya ingin " + String(topic).trim() + " jersey."];
  if (String(name).trim()) lines.push("Nama: " + String(name).trim());
  if (String(team).trim()) lines.push("Tim / instansi: " + String(team).trim());
  lines.push("Perkiraan jumlah: " + qty + " pcs.", "Bisa dibantu?");
  return lines.join("\n");
}
export function publicProductUrl(product, baseUrl) {
  if (!product.publicUrl) return null;
  try {
    const base = new URL(baseUrl);
    const url = new URL(product.publicUrl, base);
    if (url.origin !== base.origin || !["https:", "http:"].includes(url.protocol)) return null;
    if (url.username || url.password) return null;
    return url.href;
  } catch { return null; }
}
export function catalogueMessage(products, baseUrl) {
  const unique = [...new Map(products.filter(p => p && p.id).map(p => [p.id, p])).values()];
  if (!unique.length) return "Halo Insafi Sports, saya ingin konsultasi pilihan desain jersey.";
  const lines = unique.map((p, i) => {
    const url = publicProductUrl(p, baseUrl);
    return (i + 1) + ". " + p.code + " — " + p.name + (url ? "\n" + url : "");
  });
  return ["Halo Insafi Sports, saya tertarik dengan " + unique.length + " pilihan desain:", ...lines, "Mohon info bahan dan estimasi harganya."].join("\n\n");
}
export function materialMessage({ tier, fabric }) {
  return "Halo Insafi Sports, saya ingin tanya bahan " + String(fabric) + " pada kelas " + String(tier) + ". Bisa dibantu?";
}
export function exceedsUrlBudget(url, maximum = 6000) { return String(url).length > maximum; }
// UI must offer copy-message or explicit batches when too long. Never silently truncate.

