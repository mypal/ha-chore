/// <reference types="vitest" />
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  build: {
    lib: {
      entry: `${root}src/index.ts`,
      formats: ["es"],
      fileName: () => "ha-chore-card.js",
    },
    outDir: `${root}../custom_components/ha_chore/www`,
    emptyOutDir: false,
    target: "es2022",
    sourcemap: false,
  },
  test: {
    environment: "happy-dom",
    globals: true,
  },
});
