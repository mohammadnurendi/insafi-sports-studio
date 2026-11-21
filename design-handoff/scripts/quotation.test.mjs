import test from "node:test";
import assert from "node:assert/strict";
import { buildQuotation, startingJerseyPriceLabel } from "../../src/lib/quotation.ts";
const base = { quantity: "24", material: "Reguler", outfit: "Jersey saja", note: "" };

test("owner-confirmed starting price is formatted for the landing", () => {
  assert.equal(startingJerseyPriceLabel, "Rp70.000");
});
test("quotation supports order boundaries and rejects incomplete or fractional quantities", () => {
  for (const quantity of ["12", "10000", "10001", "0024"])
    assert.equal(buildQuotation({ ...base, quantity }).error, "");
  for (const quantity of ["", " ", "0", "11", "-12", "12.5", "12,5", "1e3", "9007199254740992"]) {
    const result = buildQuotation({ ...base, quantity });
    assert.ok(result.error);
    assert.equal(result.url, "");
    assert.equal(result.message, "");
  }
});
test("quotation message survives URL encoding with punctuation, emoji and line breaks", () => {
  const result = buildQuotation({
    ...base,
    quantity: "36",
    material: "Premium",
    outfit: "Jersey + celana",
    note: "Tim A&B 🟢\nLogo dada, kerah V; nama: Rendi.",
  });
  const url = new URL(result.url);
  assert.equal(url.hostname, "wa.me");
  assert.equal(url.pathname, "/6289654269940");
  assert.equal(url.searchParams.get("text"), result.message);
  assert.ok(result.message.includes("36 pcs"));
  assert.ok(result.message.includes("Jersey + celana"));
  assert.ok(result.message.includes("Tim A&B 🟢\nLogo dada"));
});
test("unknown material and outfit values cannot introduce unsupported specifications", () => {
  const result = buildQuotation({ ...base, material: "Unknown tier", outfit: "Unknown outfit" });
  assert.ok(result.message.includes("Belum menentukan bahan"));
  assert.ok(result.message.includes("Jersey saja"));
  assert.ok(!result.message.includes("Unknown"));
});
