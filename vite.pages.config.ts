import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const root = resolve(import.meta.dirname);

/** Static site for GitHub Pages: https://voloszczuk.github.io/volochaivska-66/ */
export default defineConfig({
  root: resolve(root, "pages"),
  base: "/volochaivska-66/",
  publicDir: resolve(root, "public"),
  resolve: {
    alias: { "@": resolve(root, "src") },
  },
  plugins: [tailwindcss(), react()],
  build: {
    outDir: resolve(root, "dist-pages"),
    emptyOutDir: true,
  },
});
