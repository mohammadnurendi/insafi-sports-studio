import { formatRupiah, priceRows, type Pricing } from "@/lib/site-content";

/** Price per pcs for each class, straight from the CMS price list. */
export function PriceTable({ pricing }: { pricing: Pricing }) {
  const { classes, pantsOnly, collars } = priceRows(pricing);
  if (!classes.length) return null;
  return (
    <div className="price-table">
      <table>
        <caption>
          Harga per pcs{pricing.priceLabel ? ` · ${pricing.priceLabel}` : ""}
        </caption>
        <thead>
          <tr>
            <th scope="col">Kelas bahan</th>
            <th scope="col">Jersey</th>
            <th scope="col">Celana</th>
          </tr>
        </thead>
        <tbody>
          {classes.map((row) => (
            <tr key={row.id}>
              <th scope="row">
                {row.name}
                {row.fabrics.length > 0 && <small> {row.fabrics.join(", ")}</small>}
              </th>
              <td>{formatRupiah(row.jersey)}</td>
              <td>
                {row.pants === null ? (
                  <>
                    <span aria-hidden="true">—</span>
                    <span className="sr-only">tidak tersedia</span>
                  </>
                ) : (
                  formatRupiah(row.pants)
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {pantsOnly.map((row) => (
        <p key={row.id}>
          {row.name}: celana {formatRupiah(row.pants)}
        </p>
      ))}
      {collars.some((c) => c.fee > 0) && (
        <p>
          Kerah:{" "}
          {collars.map((c) => `${c.name} ${c.fee ? `+${formatRupiah(c.fee)}` : "gratis"}`).join(" · ")}
        </p>
      )}
    </div>
  );
}
