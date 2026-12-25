import gifenc from 'gifenc';
import { frameSVG } from './engine.ts';

export async function encodeLoop(loop, size, rasterize, progress = () => {}) {
  const gif = gifenc.GIFEncoder();
  let palette;
  for (let i = 0; i < loop.count; i++) {
    const rgba = await rasterize(frameSVG(loop.frame(i), size));
    // Keep the same antialiasing colors across the seam.
    palette ??= gifenc.quantize(rgba, 256);
    const pixels = gifenc.applyPalette(rgba, palette);
    gif.writeFrame(pixels, size, size, {
      palette: i === 0 ? palette : undefined, repeat: 0, delay: loop.delay
    });
    progress(i + 1, loop.count);
  }
  gif.finish();
  return gif.bytes();
}
