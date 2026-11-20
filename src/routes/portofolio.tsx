import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
export const Route = createFileRoute("/portofolio")({
  head: () => ({ meta: [{ title: "Portofolio — Insafi Sports" }] }),
  component: () => <SitePage page="portfolio" />,
});
