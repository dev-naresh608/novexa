import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "url";
import path from "path";
import { prerenderLanding } from "./build-plugins/prerender.js";
import { seoFiles } from "./build-plugins/seo-files.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Used in robots.txt, the sitemap and share previews. On Vercel this follows
// the production domain by itself, so a new domain only needs a redeploy.
const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const siteUrl = productionHost
  ? `https://${productionHost}`
  : "https://novexa-indol.vercel.app";

const sharedConfig = {
  resolve: {
    alias: [
      { find: "@", replacement: path.resolve(__dirname, "./src") },
      // See the note in ajvStub.js.
      {
        find: /^ajv(\/.*)?$/,
        replacement: path.resolve(__dirname, "./src/app/avatar/ajvStub.js"),
      },
    ],
  },
  define: {
    __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()),
  },
};

export default defineConfig({
  ...sharedConfig,
  plugins: [
    react(),
    seoFiles({ siteUrl }),
    prerenderLanding({
      siteUrl,
      sharedConfig: { ...sharedConfig, plugins: [react()] },
    }),
  ],
  server: {
    port: 3000,
    strictPort: false,
  },
});
