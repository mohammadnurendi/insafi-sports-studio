import { createFileRoute } from "@tanstack/react-router";
import { SitePage } from "@/components/SitePage";
import { loadPage, pageHead, previewDeps } from "@/lib/page-route";

export const Route = createFileRoute("/size-chart")({
  loaderDeps: previewDeps,
  loader: loadPage("size"),
  head: ({ loaderData }) =>
    pageHead(loaderData, {
      title: "Panduan Ukuran — Insafi Sports",
      description: "Cara mengukur dan pilihan model kerah. Cek dulu sebelum kirim data ukuran tim.",
    }),
  component: () => <SitePage content={Route.useLoaderData()} />,
});
