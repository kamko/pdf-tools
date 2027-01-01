import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  build: {
    assetsInlineLimit: 0,
    rolldownOptions: { input: ["index.html", "sign.html"] },
    target: "es2022",
    sourcemap: true,
  },
});
