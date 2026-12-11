import { defineConfig } from "vite";
export default defineConfig({
  build: {
    lib: { entry: "src/presentation.ts", name: "LessonFour", formats: ["iife"], fileName: () => "presentation.js" },
    outDir: "../en/slides/runtime",
    minify: false,
  },
});
