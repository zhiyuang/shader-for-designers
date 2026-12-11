import { defineConfig } from "vite";

// Both editable slide pages use the same browser runtime.
export default defineConfig({
  build: {
    lib: { entry: "src/presentation.ts", name: "LessonFive", formats: ["iife"], fileName: () => "presentation.js" },
    outDir: "runtime",
    minify: false,
  },
});
