const gradient = document.querySelector<HTMLCanvasElement>("#gradient");
const context = gradient?.getContext("2d");

const result = gradient?.closest("figure");

if (gradient && context && result) {
  const { width, height } = gradient;
  const image = context.createImageData(width, height);
  for (let y = 0; y < height; y++) {
    const v = 1 - y / (height - 1);
    for (let x = 0; x < width; x++) {
      const u = x / (width - 1);
      const offset = (y * width + x) * 4;
      image.data[offset] = u * 255;
      image.data[offset + 1] = v * 255;
      image.data[offset + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
}
