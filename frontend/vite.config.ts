import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
export default defineConfig({
  plugins: [react()],
  envDir: resolve(import.meta.dirname, ".."),
  server: {
    strictPort: true,
    // Wait for editors and formatters to finish rewriting files before HMR.
    watch: {
      awaitWriteFinish: { stabilityThreshold: 150, pollInterval: 30 },
    },
  },
  resolve: { alias: { "@": resolve(import.meta.dirname, "src") } },
});
