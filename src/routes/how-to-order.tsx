import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
import { loadPage, pageHead, previewDeps } from "@/lib/page-route";

export const Route = createFileRoute("/how-to-order")({
  loaderDeps: previewDeps,
  loader: loadPage("order"),
  head: ({ loaderData }) =>
    pageHead(loaderData, {
      title: "How to Order — Insafi Sports",
      description: "Dari chat pertama sampai jersey tiba di tangan kamu. Begini alur pemesanan di Insafi Sports.",
    }),
  component: () => <SitePage content={Route.useLoaderData()} />,
});
