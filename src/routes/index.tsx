import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
import { loadPage, pageHead, previewDeps } from "@/lib/page-route";
import { formatRupiah, startingPrice } from "@/lib/site-content";

export const Route = createFileRoute("/")({
  loaderDeps: previewDeps,
  loader: loadPage("home"),
  head: ({ loaderData }) =>
    pageHead(loaderData, (data) => {
      const from = data && startingPrice(data.pricing);
      return {
        title: "Insafi Sports — Custom Jersey & Apparel Bandung",
        description: `Custom jersey${from ? ` mulai ${formatRupiah(from)}/pcs` : ""}. Lihat foto produk, detail logo, bahan, ukuran, dan konsultasikan kebutuhan tim.${data ? ` Minimum order ${data.pricing.minOrder} pcs.` : ""}`,
      };
    }),
  component: () => <SitePage content={Route.useLoaderData()} />,
});
