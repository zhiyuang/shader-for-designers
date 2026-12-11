import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig({
  root: "src",
  plugins: [
    {
      name: "playground-shader-runtime",
      transformIndexHtml() {
        const runtime = new URL("../shared/shader-program.js", import.meta.url);
        return [{ tag: "script", children: readFileSync(runtime, "utf8"), injectTo: "head" }];
      },
    },
    viteSingleFile(),
  ],
  build: { outDir: "../dist", emptyOutDir: true },
});
