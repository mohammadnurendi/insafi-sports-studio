import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
import { loadPage, pageHead, previewDeps } from "@/lib/page-route";

export const Route = createFileRoute("/material")({
  loaderDeps: previewDeps,
  loader: loadPage("material"),
  head: ({ loaderData }) =>
    pageHead(loaderData, {
      title: "Material Guide — Insafi Sports",
      description: "Kenali pilihan kelas bahan dan tekstur kain jersey Insafi Sports.",
    }),
  component: () => <SitePage content={Route.useLoaderData()} />,
});
