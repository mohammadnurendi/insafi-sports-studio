// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro (build-only using cloudflare as a default target),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// The backend (content API and uploaded photos). Server-side only: never sent to the browser.
const API_ORIGIN = process.env.API_ORIGIN || "http://127.0.0.1:3200";
const year = "public, max-age=31536000, immutable";
const security = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
};

// Node server build: `npm run build` -> .output/server/index.mjs, started with `npm run start`.
// (Inside a Lovable build the tool forces its own Cloudflare target; this applies to our own builds.)
const nitroHosting = {
  preset: "node-server",
  routeRules: {
    // Static files (public/ and the build) never pass through src/server.ts, so their headers are set here. Only on these
    // folders: a route rule overrides the header a page sets (a draft preview's "referrer-policy: no-referrer").
    "/assets/**": { headers: { ...security, "cache-control": year } }, // content-hashed build files
    "/fonts/**": { headers: security },
    "/media/**": { headers: security },
    "/kalkulator/**": { headers: { ...security, "x-robots-tag": "noindex, nofollow, noarchive" } },
  },
};

export default defineConfig({
  nitro: nitroHosting,
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    server: {
      // Dev only: the browser reaches the backend's public content and uploaded photos through Vite.
      // Uploaded photos are /media/<16 hex>/<width>.<webp|avif>; the site's own files in public/media stay local.
      proxy: {
        "/api/public": { target: API_ORIGIN, changeOrigin: true },
        "^/media/[a-f0-9]{16}/": { target: API_ORIGIN, changeOrigin: true },
      },
    },
  },
});
