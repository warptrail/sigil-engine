// Chronotron v1's clock-only design: fixed SVG slots, one UTC seed per second,
// and an eased interpolation into the following second's geometry.
const tau = 2 * Math.PI;
const gold = (1 + Math.sqrt(5)) / 2;
const silver = 1 + Math.SQRT2;
// Each star belongs to one rim-to-rim chord. Interleaved endpoints make the
// lines cross, and changing the gaps preserves their order through a morph.
const primaryChords = [[0,5], [2,7], [4,10]] as const;
const secondaryChords = [[1,9], [3,6], [8,11]] as const;
const starCount = (primaryChords.length + secondaryChords.length) * 2;
const starRadius = 37.5;

export function sigilPose(second: number) {
  const date = new Date(second * 1000);
  const year = date.getUTCFullYear();
  const jan = Date.UTC(year, 0, 1);
  const yearPhase = (date.getTime() - jan) / (Date.UTC(year + 1, 0, 1) - jan);
  const dayPhase = (date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600) / 24;
  const minutePhase = date.getUTCSeconds() / 60;
  const ratio = yearPhase * gold + dayPhase * silver + minutePhase * Math.PI
    + (date.getUTCMonth() + 1) / 12 * Math.E + date.getUTCDay() / 7 * Math.sqrt(3);
  let state = (Math.floor((ratio % 1) * 0x100000000) ^ second) >>> 0;
  function sample() {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 0x100000000;
  }
  let angle = (sample() - .5) * Math.PI / 2;
  const gaps = Array.from({ length:starCount }, () => .55 + 2.4 * sample() ** 2);
  const total = gaps.reduce((sum, gap) => sum + gap, 0);
  return gaps.map(gap => {
    const current = angle;
    angle += tau * gap / total;
    return current;
  });
}

export type Pose = ReturnType<typeof sigilPose>;
export function sigilPaths(from: Pose, to: Pose, fraction: number) {
  const t = fraction * fraction * (3 - 2 * fraction);
  const stars = from.map((angle, i) => {
    const position = angle + (to[i] - angle) * t;
    const x = starRadius * Math.cos(position);
    const y = starRadius * Math.sin(position);
    return x.toFixed(2) + ' ' + y.toFixed(2);
  });
  function chords(pairs: readonly (readonly [number, number])[]) {
    return pairs.map(([a,b]) => 'M' + stars[a] + 'L' + stars[b]).join('');
  }
  return {
    primary:chords(primaryChords),
    secondary:chords(secondaryChords),
    stars:stars.map(point => 'M' + point + 'm-1.65 0a1.65 1.65 0 1 0 3.3 0a1.65 1.65 0 1 0 -3.3 0Z').join(''),
  };
}

const ticks = Array.from({length:48}, (_, i) =>
  `<path d="${i % 4 ? 'M0 -42.5v1.3' : 'M0 -44v4'}" transform="rotate(${i * 7.5})" stroke="currentColor" stroke-width="${i % 4 ? .55 : 1.1}" opacity="${i % 4 ? .4 : .82}"/>`
).join('');

export const defaultColors = {
  rim:'#c4f16b', primary:'#c4f16b', secondary:'#80e3ee', stars:'#f5eff8', background:'#17131f'
};
type Style = { colors?: Partial<typeof defaultColors>, transparent?: boolean };

export function dialMarkup(paths: ReturnType<typeof sigilPaths>, style: Style = {}) {
  const { transparent } = style;
  const { background, primary, secondary, stars } = { ...defaultColors, ...style.colors };
  return `<circle r="44" fill="${transparent ? 'none' : background}" stroke="currentColor" stroke-width=".7" opacity=".85"/>
  <circle r="39" stroke="currentColor" stroke-width=".5" opacity=".35"/>
  ${ticks}
  <path data-sigil-layer="secondary" d="${paths.secondary}" stroke="${secondary}" stroke-width="1.2" opacity=".85"/>
  <path data-sigil-layer="primary" d="${paths.primary}" stroke="${primary}" stroke-width="1.55"/>
  <path data-sigil-layer="stars" d="${paths.stars}" fill="${transparent ? stars : background}" stroke="${stars}" stroke-width=".95"/>`;
}

export function createLoop(seed: number, seconds = 6, fps = 25) {
  if (!Number.isInteger(seed) || Math.abs(seed) > 8e12 ||
      !Number.isInteger(seconds) || seconds < 2 || seconds > 60 ||
      ![10,20,25,50].includes(fps)) throw new RangeError('Invalid loop settings');
  const poses = Array.from({length:seconds}, (_, i) => sigilPose(seed + i));
  const count = seconds * fps;
  function frame(index: number) {
    const n = ((index % count) + count) % count;
    const i = Math.floor(n / fps);
    return sigilPaths(poses[i], poses[(i + 1) % seconds], (n % fps) / fps);
  }
  return { count, delay:1000 / fps, frame };
}

export function frameSVG(paths: ReturnType<typeof sigilPaths>, size: number, style: Style = {}) {
  const colors = { ...defaultColors, ...style.colors };
  if (!Object.values(colors).every(c => /^#[0-9a-f]{6}$/i.test(c))) throw new Error('Expected hex colors');
  const backdrop = style.transparent ? '' : `<rect x="-49" y="-49" width="98" height="98" fill="${colors.background}"/>`;
  // GIF has binary alpha. Give thin ticks and rings full coverage on clear backgrounds.
  const dial = dialMarkup(paths, style);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-49 -49 98 98" fill="none" color="${colors.rim}" stroke-linejoin="round" stroke-linecap="round">
  ${backdrop}
  ${style.transparent ? dial.replace(/ opacity="[^"]+"/g, '') : dial}
  </svg>`;
}
