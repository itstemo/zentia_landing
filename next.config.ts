import type { NextConfig } from "next";

// Fully static site (`out/`), deployable to any static host. BASE_PATH serves it from a sub-path,
// e.g. /zentia_landing on GitHub Pages; leave it unset for a root domain.
const basePath = process.env.BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  // Static hosts have no image optimizer; renders in public/media are pre-sized instead.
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
