import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Insafi Sports — Custom Jersey & Apparel Bandung" },
      {
        name: "description",
        content:
          "Vendor custom jersey, celana, dan apparel. Desain, jahit, packaging rapi. Pricelist transparan, min. order 12 pcs.",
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
