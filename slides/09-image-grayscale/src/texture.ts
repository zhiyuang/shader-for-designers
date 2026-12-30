import tiger from "./tiger.jpeg";

// Keep the full JPEG embedded. Every demo uses the same square texture viewport.
const source = new Image();
source.onload = () => {
  const square = document.createElement("canvas");
  const size = source.naturalWidth;
  square.width = square.height = size;
  // Leave space above the whiskers and keep the chin in frame.
  square.getContext("2d")!.drawImage(source, 0, 68, size, size, 0, 0, size, size);
  const url = square.toDataURL();
  document.querySelectorAll<HTMLImageElement>("img[data-texture]").forEach(image => image.src = url);
};
source.src = tiger;

export const samplePixel = { x: 274, y: 325 };
