import { defineConfig } from "vite";

export default defineConfig({
  build: {
    lib: { entry: "src/presentation.ts", name: "LessonThree", formats: ["iife"], fileName: () => "presentation.js" },
    outDir: "runtime",
    minify: false,
  },
});
