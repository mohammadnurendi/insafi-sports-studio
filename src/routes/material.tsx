import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
export const Route = createFileRoute("/material")({
  head: () => ({ meta: [{ title: "Material Guide — Insafi Sports" }] }),
  component: () => <SitePage page="material" />,
});
