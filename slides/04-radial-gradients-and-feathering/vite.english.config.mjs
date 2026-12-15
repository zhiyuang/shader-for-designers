import { defineConfig } from "vite";
export default defineConfig({
  build: {
    lib: { entry: "src/presentation.ts", name: "LessonFour", formats: ["iife"], fileName: () => "presentation.js" },
    outDir: "en/runtime",
    minify: false,
  },
});
