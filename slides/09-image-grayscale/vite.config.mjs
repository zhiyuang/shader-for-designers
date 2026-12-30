import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

import english from "./english.json" with { type: "json" };

function translate(source) {
  for (const [zh, en] of Object.entries(english).sort(([a], [b]) => b.length - a.length)) {
    source = source.replaceAll(zh, () => en);
  }
  return source;
}

export default defineConfig(({ mode }) => ({
  root: "src",
  plugins: [
    mode === "en" && {
      name: "english-deck",
      enforce: "pre",
      transform(code, id) {
        if (id.endsWith(".ts")) return translate(code);
      },
      transformIndexHtml: { order: "pre", handler: translate },
    },
    {
      name: "playground-shader-runtime",
      transformIndexHtml() {
        const runtime = new URL("./src/shader-program.js", import.meta.url);
        return [{ tag: "script", children: readFileSync(runtime, "utf8"), injectTo: "head" }];
      },
    },
    viteSingleFile(),
  ],
  build: { outDir: mode === "en" ? "../en/dist" : "../dist", emptyOutDir: true },
}));
