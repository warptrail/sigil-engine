import gifenc from 'gifenc';
import { frameSVG } from './engine.ts';

export async function encodeLoop(loop, size, rasterize, progress = () => {}, style = {}) {
  const gif = gifenc.GIFEncoder();
  const transparent = Boolean(style.transparent);
  let palette;
  for (let i = 0; i < loop.count; i++) {
    const rgba = await rasterize(frameSVG(loop.frame(i), size, style));
    // Keep the same antialiasing colors across the seam.
    palette ??= gifenc.quantize(rgba, transparent ? 255 : 256);
    const pixels = gifenc.applyPalette(rgba, palette);
    // Index zero is reserved for transparency, even if the artwork uses black.
    if (transparent) {
      for (let j = 0; j < pixels.length; j++) {
        pixels[j] = rgba[4*j+3] < 128 ? 0 : pixels[j]+1;
      }
    }
    gif.writeFrame(pixels, size, size, {
      palette: i === 0 ? (transparent ? [[0,0,0], ...palette] : palette) : undefined,
      transparent, transparentIndex: 0, dispose: transparent ? 2 : 0,
      repeat: 0, delay: loop.delay
    });
    progress(i + 1, loop.count);
  }
  gif.finish();
  return gif.bytes();
}
