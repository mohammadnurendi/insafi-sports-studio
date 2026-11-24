import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

// Dashboard internal: tidak boleh muncul di mesin pencari. Ini bukan autentikasi
// (login password ada di aplikasi), hanya mencegah pengindeksan.
const nextConfig: NextConfig = {
  basePath: "/admininsafiid",
  turbopack: { root: fileURLToPath(new URL(".", import.meta.url)) },
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet" },
          { key: "Referrer-Policy", value: "same-origin" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default nextConfig;
