import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
export const Route = createFileRoute("/about-us")({
  head: () => ({ meta: [{ title: "Tentang Insafi Sports" }] }),
  component: () => <SitePage page="about" />,
});
