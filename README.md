# Sigil Engine

Turn a timestamp into a moving star chart and export a seamless looping GIF.

Download [Sigil.html](Sigil.html) using GitHub’s **Download raw file** button and open it in a browser. Everything runs locally, including the GIF encoder. No server or installation is required.

1. Choose a seed in Unix seconds or click **Now**.
2. Pick a duration, frame rate and square size. The default gives you six seconds at 25 fps and 512 × 512 pixels.
3. Click **Export GIF**. Use **Save GIF** to download another copy.

The preview and export use the same sequence. The background is opaque.

![Animated six-second star sigil](example.gif)

## Use the engine

The geometry in `engine.ts` has no dependencies. Each second has a deterministic twelve-star pose. The final second eases back to the initial pose. Skip the duplicate endpoint when encoding.

```ts
import { createLoop, frameSVG } from './engine.ts';

const loop = createLoop(1798176108, 6, 25);
for (let i = 0; i < loop.count; i++) {
  const svg = frameSVG(loop.frame(i), 512);
  // Display each SVG for loop.delay milliseconds.
}
```

Supported rates are 10, 20, 25 and 50 fps. Each frame lasts a whole number of GIF centiseconds.

## Development

Use Node.js 24. Run `npm ci`, `npm test` and `npm run build`. Commit the rebuilt `Sigil.html` alongside source changes so it remains ready to download.
