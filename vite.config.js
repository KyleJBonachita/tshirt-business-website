import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  base: "/",
  build: {
    target: "es2020",
    assetsInlineLimit: 0,
    rollupOptions: { input: { main: resolve(import.meta.dirname, "index.html"), print: resolve(import.meta.dirname, "print/index.html") } },
  },
  server: { host: "127.0.0.1" },
  preview: { host: "127.0.0.1" },
});
