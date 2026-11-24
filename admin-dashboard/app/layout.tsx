import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Insafi Sports | Order Dashboard",
  description: "Kelola pesanan jersey, produksi, pembayaran, dan pelanggan Insafi Sports.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  icons: { icon: "/admininsafiid/favicon.svg", shortcut: "/admininsafiid/favicon.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased">{children}</body>
    </html>
  );
}
