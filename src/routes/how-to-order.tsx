import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
export const Route = createFileRoute("/how-to-order")({
  head: () => ({ meta: [{ title: "How to Order — Insafi Sports" }] }),
  component: () => <SitePage page="order" />,
});
