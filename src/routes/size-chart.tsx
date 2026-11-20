import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
export const Route = createFileRoute("/size-chart")({
  head: () => ({ meta: [{ title: "Panduan Ukuran — Insafi Sports" }] }),
  component: () => <SitePage page="size" />,
});
