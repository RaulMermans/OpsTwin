import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { fs: { allow: [resolve(import.meta.dirname, "..")] } },
  resolve: process.env.FORGE_PREVIEW
    ? { alias: { "@forge/bridge": resolve(import.meta.dirname, "src/forge-preview-bridge.js") } }
    : undefined,
  build: {
    outDir: "build",
    emptyOutDir: true,
  },
});
