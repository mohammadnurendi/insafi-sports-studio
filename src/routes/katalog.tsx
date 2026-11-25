import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
import { loadPage, pageHead, previewDeps } from "@/lib/page-route";

export const Route = createFileRoute("/katalog")({
  loaderDeps: previewDeps,
  loader: loadPage("katalog"),
  head: ({ loaderData }) =>
    pageHead(loaderData, {
      title: "Katalog Jersey — Insafi Sports",
      description: "Desain jersey sepak bola, futsal, basket, dan e-sport untuk jadi titik awal jersey tim kamu.",
    }),
  component: () => <SitePage content={Route.useLoaderData()} />,
});
