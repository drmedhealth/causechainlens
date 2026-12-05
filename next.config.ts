import type { NextConfig } from "next";

/**
 * CauseChainLens is fully client-side: it is exported as static HTML/JS into `out/` and talks to AI
 * providers directly from the browser (BYOK). There is no CauseChainLens server to send worksheets to.
 * Security headers (including the CSP) are set by the host; see `render.yaml`.
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
