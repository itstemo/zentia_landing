// @ts-check
import { createReadStream } from "node:fs";
import { createRequire } from "node:module";
import { defineConfig, fontProviders } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

const require = createRequire(import.meta.url);

/**
 * Dev only: serve MapLibre's worker untouched. Vite's dev server injects its browser client into
 * any module it serves, which can't run inside a worker. Builds bundle the worker normally.
 */
const maplibreWorkerInDev = {
  name: "maplibre-worker-dev",
  apply: /** @type {const} */ ("serve"),
  /** @param {import("vite").ViteDevServer} server */
  configureServer(server) {
    server.middlewares.use("/maplibre-gl-worker.mjs", (_req, res) => {
      res.setHeader("Content-Type", "text/javascript");
      createReadStream(require.resolve("maplibre-gl/dist/maplibre-gl-worker.mjs")).pipe(res);
    });
  },
};

// BASE_PATH serves the site from a sub-path (GitHub Pages: /zentia_landing). Unset for a root domain.
export default defineConfig({
  site: "https://itstemo.com",
  base: process.env.BASE_PATH ?? "/",
  integrations: [react()],
  vite: { plugins: [tailwindcss(), maplibreWorkerInDev] },
  // Free stand-ins for the brochure fonts (AQRADA, Avenir LT Pro), self-hosted at build time.
  fonts: [
    { provider: fontProviders.google(), name: "Cormorant", cssVariable: "--font-cormorant", weights: ["500"], styles: ["normal", "italic"], fallbacks: ["Georgia", "serif"] },
    { provider: fontProviders.google(), name: "Figtree", cssVariable: "--font-figtree", weights: ["400", "500"], fallbacks: ["system-ui", "sans-serif"] },
  ],
});
