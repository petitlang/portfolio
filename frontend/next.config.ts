import type { NextConfig } from "next";

// Static export: no server runtime. Cache Components and Partial Prefetching
// are not supported with `output: "export"` (see Next.js static-exports guide).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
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
