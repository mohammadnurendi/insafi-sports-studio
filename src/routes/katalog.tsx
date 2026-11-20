import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
export const Route = createFileRoute("/katalog")({
  head: () => ({ meta: [{ title: "Katalog Jersey — Insafi Sports" }] }),
  component: () => <SitePage page="katalog" />,
});
