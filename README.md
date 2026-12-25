# Sigil Engine

**Sigil Engine transforms time itself into geometry.** Every second becomes a reproducible constellation influenced by five mathematical constants and overlapping cycles of time.

![Twelve stars moving around a circular dial in a seamless six-second loop](example.gif)

[Try the offline GIF studio](#export-a-looping-gif) · [Use the engine](#use-the-engine)

## 1. The five mathematical constants

The engine combines five temporal measurements with five irrational numbers.

| Mathematical constant | Approximate value | Temporal influence |
|---|---:|---|
| Golden ratio (φ) | 1.618034 | Progress through the year |
| Silver ratio (δ) | 2.414214 | Progress through the day |
| Pi (π) | 3.141593 | Progress through the minute |
| Euler’s number (e) | 2.718282 | Month of the year |
| Square root of three (√3) | 1.732051 | Day of the week |

The engine combines them in a single expression.

$$
R = \varphi Y + \delta D + \pi M + e\frac{m}{12} + \sqrt{3}\frac{w}{7}
$$

Here $Y$, $D$, and $M$ are the fractions of the current UTC year, day, and minute that have elapsed. The month $m$ runs from 1 to 12, and the weekday $w$ runs from 0 for Sunday to 6 for Saturday.

Each second changes the relationship between these overlapping cycles. The engine combines the fractional part of $R$ with the Unix timestamp in seconds to generate a deterministic pseudorandom seed.

**The same moment in time always generates the same constellation**, wherever in the world you view it, provided the clocks agree.

## 2. The geometry of the twelve stars

The constellation has a fixed underlying structure.

- **12 stars** sit on a circular perimeter.
- **6 chords** connect the stars in pairs, with three primary lines and three secondary lines.
- **48 perimeter markings** include twelve major divisions.

For each pair of neighboring stars, the engine generates a gap weight using a pseudorandom number $u_i$ between zero and one.

$$
g_i = 0.55 + 2.4u_i^2
$$

Squaring the sample favors smaller gaps. The constant 0.55 keeps every gap positive. The engine then scales the gaps to fill exactly one revolution.

$$
\Delta\theta_i = 2\pi\frac{g_i}{\sum_{j=1}^{12}g_j}
$$

The stars keep their circular order throughout the motion. They never overtake one another, and each star stays connected to the same partner as the constellation changes shape.

## 3. Why the motion feels organic

Watch two neighboring stars for a second. Their separation changes as each travels along its own arc toward its next calculated position. A rigid rotation would keep that separation constant.

The movement follows a cubic smoothstep function, where $t$ is the fraction of the second that has elapsed.

$$
S(t) = 3t^2 - 2t^3
$$

| Elapsed time | Movement completed |
|---|---:|
| 0 milliseconds | 0% |
| 250 milliseconds | 15.625% |
| 500 milliseconds | 50% |
| 750 milliseconds | 84.375% |
| 1,000 milliseconds | 100% |

The stars accelerate, reach maximum speed halfway through the second, and gently decelerate into their next configuration. That gives the sigil its characteristic breathing, clock-like rhythm.

The live clock keeps advancing. In a GIF, the final second uses the same easing to return to the opening constellation. The encoder skips the duplicate endpoint so the loop flows straight into its first frame.

## 4. Is every second mathematically unique?

The engine uses a 32-bit seed, providing up to **4,294,967,296 possible generator states**.

The irrational constants introduce complex relationships between temporal cycles. The finite seed means different timestamps can still produce identical configurations. The system is deterministic, reproducible, and visually unpredictable.

## 5. The philosophical significance

The design explores the relationship between fixed structure and continuous transformation.

- **The circle** represents continuity.
- **The twelve stars** evoke the clock, calendar, and zodiac.
- **The intersecting lines** suggest relationships between different elements of time.
- **The irrational constants** introduce mathematical complexity into familiar temporal cycles.
- **The changing geometry** gives each passing moment a visual identity.

These are symbolic interpretations. The engine uses UTC time and calendar values. It does not calculate actual celestial positions or planetary movements.

> **Sigil Engine is a mathematical instrument that translates the passage of time into evolving constellations. Every second is a new arrangement of the same twelve stars, governed by the mathematics of the moment.**

## Export a looping GIF

Download [Sigil.html](Sigil.html) using GitHub’s **Download raw file** button and open it in a browser. Everything runs locally, including the GIF encoder. No server or installation is required.

1. Choose a seed in Unix seconds or click **Now**.
2. Pick a duration, frame rate and square size. The default gives you six seconds at 25 fps and 512 × 512 pixels.
3. Click **Export GIF**. Use **Save GIF** to download another copy.

The preview and export use the same sequence. The background is opaque.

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
