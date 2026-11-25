import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
import { loadPage, pageHead, previewDeps } from "@/lib/page-route";

export const Route = createFileRoute("/contact")({
  loaderDeps: previewDeps,
  loader: loadPage("contact"),
  head: ({ loaderData }) =>
    pageHead(loaderData, {
      title: "Hubungi Insafi Sports",
      description: "Tanya harga, pilih bahan, atau diskusikan desain. Admin Insafi siap bantu.",
    }),
  component: () => <SitePage content={Route.useLoaderData()} />,
});
