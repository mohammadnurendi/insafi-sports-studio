import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
import { loadPage, pageHead, previewDeps } from "@/lib/page-route";

export const Route = createFileRoute("/portofolio")({
  loaderDeps: previewDeps,
  loader: loadPage("portfolio"),
  head: ({ loaderData }) =>
    pageHead(loaderData, {
      title: "Detail Jersey & Aplikasi Logo — Insafi Sports",
      description: "Lihat lebih dekat: jahitan, kerah, rib, label, dan aplikasi logo jersey.",
    }),
  component: () => <SitePage content={Route.useLoaderData()} />,
});
