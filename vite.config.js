import { defineConfig } from "vite";

export default defineConfig({
  // This is a GitHub Pages project site, not a user/organization site.
  base: "/SaarsGPT/",
  build: { outDir: "dist", emptyOutDir: true }
});
