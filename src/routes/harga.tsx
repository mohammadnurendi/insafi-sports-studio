import { createFileRoute, redirect } from "@tanstack/react-router";

// Retired page: keep old bookmarks usable without retaining a price page/menu.
export const Route = createFileRoute("/harga")({
  beforeLoad: () => {
    throw redirect({ href: "/#harga", statusCode: 301 });
  },
});
