import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Insafi Sports — Custom Jersey & Apparel Bandung" },
      {
        name: "description",
        content:
          "Custom jersey mulai Rp70.000/pcs. Lihat foto produk, detail logo, bahan, ukuran, dan konsultasikan kebutuhan tim. Minimum order 12 pcs.",
      },
      { property: "og:title", content: "Insafi Sports — Custom Jersey & Apparel" },
      {
        property: "og:description",
        content: "Custom jersey premium untuk tim, komunitas, sekolah, dan brand.",
      },
    ],
  }),
  component: () => <SitePage page="home" />,
});
