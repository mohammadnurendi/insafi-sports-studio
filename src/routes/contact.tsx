import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Hubungi Insafi Sports" }] }),
  component: () => <SitePage page="contact" />,
});
