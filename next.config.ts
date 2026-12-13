import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactCompiler: true,
  trailingSlash: true,
  images: {
    unoptimized: true,
    // Add the CMS/media host here once it is confirmed (placeholder kept empty on purpose).
    remotePatterns: [],
  },
  // Static media in /public is not content-hashed: cache for 30 days, revalidate in the background.
  // (Rename a file when its content changes if you need an instant update.)
  async headers() {
    const cache = [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }];
    return [
      { source: "/images/:path*", headers: cache },
      { source: "/videos/:path*", headers: cache },
      { source: "/fonts/:path*", headers: cache },
    ];
  },
  sassOptions: {
    loadPaths: [
      "src/app/styles/scss",
      "node_modules",
      "node_modules/bootstrap/scss",
    ],
    silenceDeprecations: ["import", "global-builtin", "color-functions", "if-function"],
    quietDeps: true,
  },
};

export default withNextIntl(nextConfig);
