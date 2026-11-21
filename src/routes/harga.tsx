import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
export const Route = createFileRoute("/harga")({
  head: () => ({
    meta: [
      { title: "Harga & Penawaran Jersey — Insafi Sports" },
      {
        name: "description",
        content:
          "Susun kebutuhan jersey tim berdasarkan jumlah, bahan, dan detail. Minta penawaran custom Insafi Sports.",
      },
    ],
  }),
  component: () => <SitePage page="pricing" />,
});
