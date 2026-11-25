import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

// Production build = static files in out/ (nginx serves them at /admininsafiid; the API lives on the same origin
// under /api/admin). No Node process runs for the admin UI. Headers (noindex etc.) are set by nginx.
// Development has no nginx, so `next dev` proxies /api to the backend to stay same-origin (cookies, CSRF Origin).
const dev = process.env.NODE_ENV !== "production";
const nextConfig: NextConfig = {
  basePath: "/admininsafiid",
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  poweredByHeader: false,
  // `next dev` writes AGENTS.md / CLAUDE.md when it detects an AI coding agent; they are not ours to keep.
  agentRules: false,
  images: { unoptimized: true },
  ...(dev
    ? {
        async rewrites() {
          const api = process.env.API_ORIGIN ?? "http://127.0.0.1:3200";
          // /media: public images, shown in the content editor (nginx serves the same folder in production).
          return [
            { source: "/api/:path*", destination: `${api}/api/:path*`, basePath: false as const },
            { source: "/media/:path*", destination: `${api}/media/:path*`, basePath: false as const },
          ];
        },
      }
    : { output: "export" as const }),
};

export default nextConfig;
