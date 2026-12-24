/**
 * The picture for every theme: a sky, a landscape, moving characters and falling (or rising) particles. The source of
 * festive/festive-scenes.json (`npm run scenes`), which websites and ALLI APP both draw, so they always match.
 *
 *   sky        three colours, top to bottom
 *   glow       three colours for the soft lights behind the page's hero
 *   accent     the theme's text colour: `dark` on a dark page, `light` on a light one (both at least 4.5:1)
 *   lights     bulb colours for the string of lights
 *   ground     svg body, 1200 x 300, bottom-anchored and cropped at the sides on a narrow screen
 *   particles  sprites taken in turn; `rise` floats them up, `spin` turns them; `size` in px
 *   actors     sprite `s`, its centre `x` `y` (% of the box), height `h` (% of the box), motion `m`, seconds `t`,
 *              start offset `d` in seconds; `back` draws it behind the landscape, `wide` only on a wide box, `flip` mirrors it
 *
 * Motions: still, cross (left to right, `rev` right to left), run (cross, hopping), bob, sway (hangs from its top),
 * lean (rooted at its bottom), spin, pulse, twinkle, rise, burst (a firework), flutter (a butterfly).
 */
import { SPRITES, draw } from './sprites.js';

const { spots, ringOf, range, c, e, p, l, r, g, lin, rad, pine, W, GOLD } = draw;
const hill = (d, fill, more) => p(`${d} V300 H0 Z`, fill, more);
/** The same scatter every time. */
const rnd = (seed) => { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const dots = (n, seed, y0, y1, colors, r0 = 1, r1 = 2.4) => {
  const q = rnd(seed), sets = new Map();
  for (let i = 0; i < n; i++) {
    const key = `${colors[Math.floor(q() * colors.length)]}|${i % 2}`;
    sets.set(key, [...(sets.get(key) ?? []), [Math.round(q() * 1200), Math.round(y0 + q() * (y1 - y0))]]);
  }
  return [...sets].map(([key, list]) => { const [k, big] = key.split('|'); return spots(list, k, 2 * (big === '1' ? r1 : r0)); }).join('');
};
const boxes = (list, fill) => p(list.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h-${w}z`).join(''), fill);
const put = (body, x, y, k) => g(`translate(${x} ${y}) scale(${k})`, body);
const flowers = (n, seed, y0, y1, colors) => {
  const q = rnd(seed), sets = colors.map(() => []);
  for (let i = 0; i < n; i++) sets[i % colors.length].push([Math.round(q() * 1200), Math.round(y0 + q() * (y1 - y0))]);
  return l(sets.flat().map(([x, y]) => `M${x} ${y}v9`).join(''), '#15803D', 2) + sets.map((set, i) => spots(set.flatMap(([x, y]) => ringOf(x, y, 3.6, 5)), colors[i], 5) + spots(set, colors[i] === W ? GOLD : W, 3.4)).join('');
};
const house = (x, y, wall, roof, light) => g(`translate(${x} ${y})`, r(0, 30, 70, 46, wall, 2) + p('M-8 32 L35 0 L78 32 Z', roof) + r(12, 42, 16, 14, light, 1) + r(42, 46, 16, 30, '#7C2D12', 2) + r(52, 2, 10, 18, roof));
const snowyHouse = (x, y, wall) => house(x, y, wall, '#7F1D1D', '#FDE68A') + g(`translate(${x} ${y})`, p('M-10 34 L35 -3 L80 34 Q72 42 64 33 Q56 40 48 30 Q35 38 26 28 Q16 38 8 32 Q0 42 -10 34 Z', W));
const roundTree = (x, y, k, a, b) => g(`translate(${x} ${y}) scale(${k})`, r(26, 60, 10, 40, '#6B3F1D', 3) + c(31, 38, 30, a) + c(14, 52, 18, a) + c(49, 52, 18, b) + c(38, 28, 14, b, 'opacity="0.600"'));
const pines = (list, a, b, snow) => list.map(([x, y, k]) => put(pine(a, b, snow), x, y, k)).join('');

/** Two rows of towers with lit windows, and one tall spire. */
const skyline = () => {
  const q = rnd(17), back = [], front = [], lit = { '#FDE047': [], '#FDBA74': [], '#67E8F9': [] }, glass = Object.keys(lit);
  for (let x = 0; x < 1200;) { const w = 34 + Math.round(q() * 36), h = 60 + Math.round(q() * 96); back.push([x, 268 - h, w, h + 40]); x += w + 3; }
  for (let x = 0; x < 1200;) {
    const w = 40 + Math.round(q() * 44), h = 34 + Math.round(q() * 74);
    front.push([x, 278 - h, w, h + 30]);
    for (let i = 7; i < w - 9; i += 11) for (let j = 9; j < h - 6; j += 13) if (q() > 0.42) lit[glass[Math.floor(q() * 3)]].push([x + i, 278 - h + j, 5, 7]);
    x += w + 4;
  }
  return boxes(back, '#4C2A85') + l('M612 60 V120', '#F472B6', 4) + p('M596 268 L606 112 H618 L628 268 Z', '#6D3FB8') + c(612, 58, 6, '#FDE047') + boxes(front, '#1B1036') + glass.map((k) => boxes(lit[k], k)).join('');
};
/** Fallen leaves lying on the ground, as short strokes at a slant. */
const fallen = (n, seed, y0, y1, colors) => { const q = rnd(seed); return colors.map((k) => l(range(Math.ceil(n / colors.length), () => `M${Math.round(q() * 1200)} ${Math.round(y0 + q() * (y1 - y0))}l${Math.round(3 + q() * 5)} ${Math.round(q() * 6 - 3)}`), k, 5)).join(''); };

export const THEMES = {
  christmas: {
    sky: ['#0B1437', '#1E3A8A', '#6D83C9'], glow: ['#E5484D', '#22C55E', '#F5C451'], accent: { dark: '#FF8B8B', light: '#B91C1C' }, lights: ['#E5484D', '#F5C451', '#3FBE7A', '#60A5FA', '#F472B6'],
    ground: dots(46, 7, 6, 150, [W, '#FEF9C3']) + hill('M0 190 Q160 120 330 178 T700 160 T1200 176', '#5B74BD') + pines([[60, 112, 0.7], [130, 126, 0.55], [330, 116, 0.6], [820, 104, 0.7], [890, 118, 0.55], [1080, 108, 0.7]], '#1E4D5C', '#15323F', true) +
      hill('M0 222 Q240 160 470 210 T900 196 T1200 214', '#B8C9F0') + snowyHouse(240, 144, '#B45309') + snowyHouse(910, 134, '#9F1239') + snowyHouse(1010, 146, '#0F766E') + l('M282 142 q8 -14 0 -26 q-8 -12 2 -24', '#E2E8F0', 5, 'opacity="0.600"') + hill('M0 262 Q300 206 620 248 T1200 240', W) + dots(30, 21, 256, 296, ['#C7D7F7'], 2, 4),
    particles: { sprites: ['flake', 'snowball', 'flakeblue', 'snowball', 'ornament', 'flake', 'candycane'], size: [7, 20], spin: true },
    actors: [
      { s: 'moon', x: 82, y: 22, h: 46, m: 'still', back: true }, { s: 'twinkle', x: 14, y: 16, h: 9, m: 'twinkle', t: 2.6 }, { s: 'twinkle', x: 34, y: 10, h: 6, m: 'twinkle', t: 3.4, d: 1 }, { s: 'twinkle', x: 64, y: 14, h: 8, m: 'twinkle', t: 3, d: 2 },
      { s: 'sleigh', x: 30, y: 22, h: 27, m: 'cross', t: 20 }, { s: 'xmastree', x: 16, y: 58, h: 62, m: 'lean', t: 5 }, { s: 'gift', x: 26, y: 85, h: 17, m: 'bob', t: 3 }, { s: 'giftgreen', x: 9, y: 88, h: 14, m: 'bob', t: 3.6, d: 1 },
      { s: 'snowman', x: 88, y: 68, h: 48, m: 'lean', t: 4 }, { s: 'candycane', x: 76, y: 82, h: 24, m: 'lean', t: 3.4, wide: true }, { s: 'shoe-santa', x: 50, y: 84, h: 26, m: 'run', t: 13 },
    ],
  },
  newyear: {
    sky: ['#120B2E', '#3B1C71', '#B23A8E'], glow: ['#A78BFA', '#F472B6', '#F5C451'], accent: { dark: '#F9D777', light: '#7E22CE' }, lights: ['#F5C451', '#E2E8F0', '#A78BFA', '#F472B6', '#38BDF8'],
    ground: dots(60, 5, 4, 170, [W, '#FDE68A', '#FBCFE8']) + skyline() + hill('M0 276 Q300 264 600 276 T1200 274', '#2A1650') + l('M0 288 H1200', '#F5C451', 2, 'stroke-dasharray="24 18"'),
    particles: { sprites: ['confettiA', 'stargold', 'confettiB', 'confettiC', 'twinkle', 'confettiA', 'confettiB'], size: [9, 18], spin: true },
    actors: [
      { s: 'firegold', x: 20, y: 26, h: 56, m: 'burst', t: 3.2 }, { s: 'firepink', x: 78, y: 24, h: 62, m: 'burst', t: 3.8, d: 1.1 }, { s: 'fireblue', x: 38, y: 16, h: 38, m: 'burst', t: 2.9, d: 0.6 }, { s: 'fireorange', x: 62, y: 18, h: 42, m: 'burst', t: 3.4, d: 1.9 }, { s: 'fireblue', x: 92, y: 44, h: 40, m: 'burst', t: 3.1, d: 2.3 }, { s: 'firepink', x: 6, y: 46, h: 40, m: 'burst', t: 3.6, d: 2 },
      { s: 'balloonviolet', x: 90, y: 56, h: 46, m: 'bob', t: 4 }, { s: 'balloongold', x: 10, y: 58, h: 46, m: 'bob', t: 4.6, d: 1 }, { s: 'clock', x: 80, y: 78, h: 34, m: 'pulse', t: 1 }, { s: 'champagne', x: 22, y: 80, h: 34, m: 'lean', t: 2.4 }, { s: 'shoe-party', x: 50, y: 85, h: 26, m: 'run', t: 11 },
    ],
  },
  lunarnewyear: {
    sky: ['#7F0D12', '#C81E1E', '#F59E0B'], glow: ['#DC2626', '#F5C451', '#FB923C'], accent: { dark: '#FCA08B', light: '#B91C1C' }, lights: ['#DC2626', '#F5C451', '#FB923C'],
    ground: c(600, 150, 104, '#FDE68A', 'opacity="0.900"') + c(600, 150, 124, '#FDE68A', 'opacity="0.250"') + hill('M0 214 Q140 130 300 196 T640 190 T960 176 T1200 200', '#991B1B') +
      [[205, 98, 1], [935, 88, 1.08]].map(([x, y, k]) => g(`translate(${x} ${y}) scale(${k})`, range(3, (i) => p(`M${-46 + i * 7} ${116 - i * 36} Q0 ${104 - i * 36} ${46 - i * 7} ${116 - i * 36} L${34 - i * 6} ${100 - i * 36} H${-34 + i * 6} Z`, '#1C1917') + r(-24 + i * 4, 114 - i * 36, 48 - i * 8, 26, '#DC2626') + r(-5, 120 - i * 36, 10, 14, '#FDE68A', 2)) + l('M0 26 V8', GOLD, 4) + c(0, 8, 4, GOLD))).join('') +
      hill('M0 242 Q260 196 560 232 T1200 222', '#7F1D1D') + range(9, (i) => l(`M${30 + i * 140} 272 a24 24 0 0 1 48 0 M${40 + i * 140} 272 a14 14 0 0 1 28 0`, GOLD, 3)) + hill('M0 272 H1200', '#5F1010') + l('M0 272 H1200', GOLD, 3),
    particles: { sprites: ['envelope', 'plum', 'twinklegold', 'plum', 'envelope', 'orange'], size: [12, 22], spin: true },
    actors: [
      { s: 'goldcloud', x: 16, y: 44, h: 15, m: 'bob', t: 6, back: true }, { s: 'goldcloud', x: 84, y: 40, h: 17, m: 'bob', t: 7, d: 2, back: true }, { s: 'dragon', x: 50, y: 34, h: 44, m: 'cross', t: 17 },
      { s: 'lantern', x: 8, y: 20, h: 42, m: 'sway', t: 4 }, { s: 'lanternglow', x: 24, y: 14, h: 30, m: 'sway', t: 3.4, d: 1 }, { s: 'lantern', x: 92, y: 20, h: 42, m: 'sway', t: 4.4, d: 0.6 }, { s: 'lanternglow', x: 76, y: 14, h: 30, m: 'sway', t: 3.6, d: 1.6 },
      { s: 'lanternglow', x: 34, y: 70, h: 22, m: 'rise', t: 14, wide: true }, { s: 'lantern', x: 66, y: 70, h: 18, m: 'rise', t: 17, d: 5 }, { s: 'orange', x: 15, y: 86, h: 17, m: 'bob', t: 3 }, { s: 'orange', x: 22, y: 88, h: 14, m: 'bob', t: 3.4, d: 1 }, { s: 'shoe-bun', x: 50, y: 85, h: 26, m: 'run', t: 12 },
    ],
  },
  valentines: {
    sky: ['#7A1F5C', '#E8517F', '#FFC2B4'], glow: ['#F43F5E', '#F9A8D4', '#C084FC'], accent: { dark: '#FF8FA8', light: '#BE123C' }, lights: ['#F43F5E', '#F9A8D4', '#C084FC'],
    ground: c(600, 188, 78, '#FFE4E0') + c(600, 188, 100, '#FFE4E0', 'opacity="0.300"') + hill('M0 206 Q170 130 350 190 T720 180 T1200 184', '#D6477E') + [[110, 118, 0.9], [420, 122, 0.8], [800, 112, 0.95], [1070, 114, 0.9]].map(([x, y, k]) => g(`translate(${x} ${y}) scale(${k})`, r(28, 50, 8, 42, '#5B1A3B', 2) + p('M32 62 C-14 34 4 0 32 20 C60 0 78 34 32 62 Z', '#FB7185') + p('M32 62 C10 46 6 28 14 20 C12 38 24 52 32 62 Z', '#E11D48'))).join('') +
      hill('M0 242 Q280 190 580 230 T1200 216', '#A92362') + hill('M0 272 Q320 236 640 264 T1200 256', '#7D174A') + range(26, (i) => p('M0 8 C-9 1 -5 -5 0 -1 C5 -5 9 1 0 8 Z', i % 2 ? '#F9A8D4' : '#FB7185', `transform="translate(${24 + i * 46} ${274 + (i % 3) * 8})"`)),
    particles: { sprites: ['heart', 'heartpink', 'heartviolet', 'heart', 'petal'], size: [9, 22], rise: true },
    actors: [
      { s: 'cloudpink', x: 14, y: 20, h: 18, m: 'bob', t: 7, back: true }, { s: 'cloudpink', x: 88, y: 26, h: 20, m: 'bob', t: 8, d: 2, back: true }, { s: 'loveballoon', x: 80, y: 34, h: 58, m: 'bob', t: 5 }, { s: 'cupid', x: 30, y: 26, h: 32, m: 'cross', t: 22 },
      { s: 'heartballoon', x: 10, y: 48, h: 48, m: 'bob', t: 4 }, { s: 'heartballoonpink', x: 19, y: 56, h: 40, m: 'bob', t: 4.6, d: 1.2 }, { s: 'heartballoon', x: 94, y: 58, h: 38, m: 'bob', t: 4.2, d: 0.6, wide: true }, { s: 'heart', x: 36, y: 60, h: 15, m: 'rise', t: 9 }, { s: 'heartpink', x: 64, y: 60, h: 12, m: 'rise', t: 11, d: 4 },
      { s: 'rose', x: 28, y: 82, h: 32, m: 'lean', t: 4 }, { s: 'rose', x: 74, y: 82, h: 30, m: 'lean', t: 4.6, d: 1 }, { s: 'shoe-heart', x: 50, y: 85, h: 26, m: 'run', t: 13 },
    ],
  },
  easter: {
    sky: ['#7CC4F5', '#C9E8FB', '#FDF0D5'], glow: ['#C4B5FD', '#F9A8D4', '#A7F3D0'], accent: { dark: '#C9BBFF', light: '#6D28D9' }, lights: ['#F9A8D4', '#A7F3D0', '#FDE68A', '#C4B5FD', '#BAE6FD'],
    ground: hill('M0 196 Q180 120 380 182 T760 168 T1200 180', '#A7E3B0') + [[100, 112, 0.8], [440, 118, 0.7], [860, 104, 0.85], [1100, 112, 0.75]].map(([x, y, k], i) => roundTree(x, y, k, i % 2 ? '#F9A8D4' : '#C4B5FD', i % 2 ? '#FBCFE8' : '#DDD6FE')).join('') + hill('M0 232 Q260 176 560 222 T1200 208', '#6FCF86') + range(30, (i) => r(i * 41 + 4, 214 + Math.sin(i / 4) * 5, 11, 34, '#FFFBEB', 4)) + l('M0 226 H1200 M0 238 H1200', '#FFFBEB', 5) + hill('M0 266 Q300 226 640 258 T1200 248', '#3FB765') + flowers(46, 11, 262, 288, ['#F472B6', '#FDE047', '#A78BFA', '#FB923C']),
    particles: { sprites: ['eggA', 'petal', 'eggB', 'sakura', 'eggC', 'petalwhite', 'eggD'], size: [11, 22], spin: true },
    actors: [
      { s: 'sun', x: 84, y: 20, h: 50, m: 'spin', t: 40, back: true }, { s: 'sunface', x: 84, y: 20, h: 50, m: 'still', back: true }, { s: 'cloud', x: 20, y: 18, h: 20, m: 'cross', t: 60, back: true }, { s: 'cloud', x: 60, y: 30, h: 15, m: 'cross', t: 80, d: 30, back: true },
      { s: 'butterflyA', x: 34, y: 38, h: 14, m: 'flutter', t: 9 }, { s: 'butterflyB', x: 68, y: 44, h: 12, m: 'flutter', t: 11, d: 3 }, { s: 'bunny', x: 14, y: 66, h: 52, m: 'bob', t: 1.6 }, { s: 'basket', x: 86, y: 74, h: 40, m: 'lean', t: 5 }, { s: 'chick', x: 73, y: 85, h: 21, m: 'bob', t: 1.2 }, { s: 'eggC', x: 26, y: 87, h: 18, m: 'lean', t: 2 }, { s: 'eggA', x: 95, y: 90, h: 15, m: 'lean', t: 2.4, d: 1 }, { s: 'shoe-bunny', x: 50, y: 84, h: 27, m: 'run', t: 12 },
    ],
  },
  spring: {
    sky: ['#58BDF0', '#B8E6FA', '#FFF3F8'], glow: ['#F9A8D4', '#86EFAC', '#7DD3FC'], accent: { dark: '#F9A8D4', light: '#BE185D' }, lights: ['#F9A8D4', '#86EFAC', '#FDE047', '#7DD3FC'],
    ground: p('M0 206 L170 96 L290 176 L430 74 L600 190 L760 92 L900 180 L1050 88 L1200 190 V300 H0 Z', '#9CCBE8') + p('M388 104 L430 74 L474 104 L452 112 L434 102 L412 114 Z M724 116 L760 92 L798 116 L776 124 L758 114 L742 124 Z M1012 114 L1050 88 L1090 114 L1066 122 L1048 112 L1032 124 Z M134 118 L170 96 L204 120 L184 126 L168 116 L152 128 Z', W) +
      hill('M0 214 Q220 160 460 206 T900 194 T1200 206', '#86D993') + [[60, 116, 1], [350, 126, 0.85], [780, 118, 0.95], [1060, 114, 1]].map(([x, y, k]) => roundTree(x, y, k, '#F9A8D4', '#FBCFE8')).join('') + hill('M0 246 Q300 196 620 236 T1200 226', '#4CC26B') + p('M560 300 C590 270 540 256 600 238 C650 224 620 214 660 206 L672 208 C660 222 690 230 650 246 C610 262 690 276 680 300 Z', '#7DD3FC') + hill('M0 280 Q300 256 560 282 L690 284 Q900 258 1200 270', '#22A04B') + flowers(60, 31, 270, 290, ['#F472B6', '#FDE047', W, '#C084FC', '#FB7185']),
    particles: { sprites: ['sakura', 'petal', 'petalwhite', 'petal', 'butterflyC', 'petalwhite'], size: [9, 20], spin: true },
    actors: [
      { s: 'rainbow', x: 62, y: 42, h: 60, m: 'pulse', t: 9, back: true, wide: true }, { s: 'cloud', x: 26, y: 16, h: 20, m: 'cross', t: 58, back: true }, { s: 'cloud', x: 74, y: 24, h: 16, m: 'cross', t: 76, d: 34, back: true }, { s: 'branch', x: 8, y: 20, h: 54, m: 'sway', t: 6 },
      { s: 'bird', x: 60, y: 22, h: 15, m: 'cross', t: 19 }, { s: 'butterflyA', x: 74, y: 40, h: 16, m: 'flutter', t: 9 }, { s: 'butterflyB', x: 32, y: 48, h: 14, m: 'flutter', t: 11, d: 3 }, { s: 'butterflyC', x: 88, y: 28, h: 12, m: 'flutter', t: 8, d: 5 }, { s: 'bee', x: 24, y: 66, h: 12, m: 'flutter', t: 7, d: 2 },
      { s: 'tulipred', x: 12, y: 82, h: 32, m: 'lean', t: 3.6 }, { s: 'tulipyellow', x: 18, y: 84, h: 28, m: 'lean', t: 4, d: 0.8 }, { s: 'tulipviolet', x: 82, y: 82, h: 32, m: 'lean', t: 3.8, d: 0.4 }, { s: 'tulippink', x: 88, y: 84, h: 28, m: 'lean', t: 4.2, d: 1.2 }, { s: 'shoe-flower', x: 50, y: 85, h: 27, m: 'run', t: 12 },
    ],
  },
  summer: {
    sky: ['#0E9FE0', '#5CCBF2', '#FFE8A8'], glow: ['#FCD34D', '#38BDF8', '#FB7185'], accent: { dark: '#FCD34D', light: '#A33A06' }, lights: ['#FCD34D', '#FB7185', '#5EEAD4', '#38BDF8'],
    ground: r(0, 176, 1200, 124, '#0EA5E9') + p('M700 178 C730 140 790 146 812 164 C840 132 900 144 930 178 Z', '#15803D') + r(0, 176, 1200, 5, '#7DD3FC') + range(26, (i) => l(`M${i * 47 + (i % 3) * 9} ${190 + (i % 4) * 9} h26`, W, 2.4, 'opacity="0.500"')) + p('M0 236 Q150 220 300 238 T600 240 T900 236 T1200 238 V262 H0 Z', '#7DD3FC') + p('M0 246 Q150 232 300 248 T600 250 T900 246 T1200 248 V300 H0 Z', '#FFFBEB') + p('M0 254 Q150 240 300 256 T600 258 T900 254 T1200 256 V300 H0 Z', '#FCD9A0') + dots(50, 9, 266, 296, ['#E8B973', '#FDF0D0'], 1.4, 2.6) +
      [[330, 276, '#FB7185'], [890, 280, '#F97316']].map(([x, y, k]) => p('M0 -12 L3.500 -4 L12 -3 L5.500 3 L7.500 11 L0 7 L-7.500 11 L-5.500 3 L-12 -3 L-3.500 -4 Z', k, `transform="translate(${x} ${y})"`)).join(''),
    particles: { sprites: ['bubble', 'twinkle', 'bubble', 'beachball', 'bubble'], size: [10, 24], rise: true },
    actors: [
      { s: 'sun', x: 78, y: 26, h: 62, m: 'spin', t: 30, back: true }, { s: 'sunface', x: 78, y: 26, h: 62, m: 'still', back: true }, { s: 'cloud', x: 40, y: 16, h: 17, m: 'cross', t: 64, back: true }, { s: 'gull', x: 30, y: 26, h: 7, m: 'cross', t: 24, d: 6 }, { s: 'gull', x: 60, y: 14, h: 5, m: 'cross', t: 30 },
      { s: 'sailboat', x: 40, y: 50, h: 28, m: 'cross', t: 48 }, { s: 'waves', x: 28, y: 76, h: 9, m: 'bob', t: 3 }, { s: 'waves', x: 72, y: 77, h: 9, m: 'bob', t: 3.4, d: 1 }, { s: 'palm', x: 10, y: 52, h: 88, m: 'lean', t: 5 }, { s: 'umbrella', x: 86, y: 70, h: 48, m: 'lean', t: 6 }, { s: 'beachball', x: 73, y: 86, h: 18, m: 'bob', t: 1.4 }, { s: 'icecream', x: 25, y: 81, h: 32, m: 'lean', t: 3 }, { s: 'shoe-shades', x: 50, y: 86, h: 26, m: 'run', t: 12 },
    ],
  },
  fall: {
    sky: ['#C2410C', '#F59E4B', '#FFE3B3'], glow: ['#EA580C', '#FACC15', '#DC2626'], accent: { dark: '#FDA45E', light: '#B03A08' }, lights: ['#EA580C', '#FACC15', '#DC2626', '#FDBA74'],
    ground: c(600, 176, 72, '#FEF3C7') + c(600, 176, 96, '#FEF3C7', 'opacity="0.300"') + p('M0 200 L150 110 L300 186 L470 96 L650 190 L830 100 L1000 184 L1130 116 L1200 160 V300 H0 Z', '#C56A3A') + hill('M0 216 Q220 160 470 206 T900 194 T1200 208', '#B45309') + [[40, 108, 1.05], [140, 128, 0.8], [340, 122, 0.85], [420, 134, 0.7], [760, 122, 0.85], [850, 110, 1], [1000, 124, 0.85], [1090, 108, 1.05]].map(([x, y, k], i) => roundTree(x, y, k, ['#DC2626', '#F59E0B', '#EA580C', '#FACC15'][i % 4], ['#F87171', '#FCD34D', '#FB923C', '#FEF08A'][i % 4])).join('') +
      hill('M0 250 Q300 200 620 238 T1200 230', '#92400E') + hill('M0 280 Q300 252 640 274 T1200 266', '#6B2D0B') + fallen(70, 41, 270, 294, ['#F97316', '#FACC15', '#DC2626', '#FDBA74']),
    particles: { sprites: ['mapleA', 'leaf', 'mapleB', 'acorn', 'mapleC', 'mapleB'], size: [13, 26], spin: true },
    actors: [
      { s: 'cloudgold', x: 20, y: 16, h: 17, m: 'cross', t: 60, back: true }, { s: 'cloudgold', x: 70, y: 24, h: 14, m: 'cross', t: 80, d: 30, back: true }, { s: 'hotair', x: 84, y: 30, h: 50, m: 'bob', t: 6 }, { s: 'mapleA', x: 30, y: 30, h: 16, m: 'flutter', t: 10 }, { s: 'mapleC', x: 66, y: 40, h: 14, m: 'flutter', t: 12, d: 4 }, { s: 'fox', x: 18, y: 76, h: 34, m: 'bob', t: 2 }, { s: 'pumpkin', x: 84, y: 82, h: 28, m: 'lean', t: 5 }, { s: 'pumpkin', x: 93, y: 86, h: 20, m: 'lean', t: 4.4, d: 1 }, { s: 'mushroom', x: 74, y: 87, h: 19, m: 'lean', t: 4 }, { s: 'acorn', x: 31, y: 89, h: 14, m: 'bob', t: 2.4 }, { s: 'shoe-acorn', x: 50, y: 85, h: 26, m: 'run', t: 13 },
    ],
  },
  halloween: {
    sky: ['#170A33', '#5B21B6', '#F97316'], glow: ['#8B5CF6', '#F97316', '#84CC16'], accent: { dark: '#FDA05A', light: '#7C2D92' }, lights: ['#F97316', '#8B5CF6', '#84CC16'],
    ground: dots(34, 13, 4, 120, ['#FDE68A', W]) + hill('M0 206 Q200 140 420 194 T840 178 T1200 190', '#3B1575') +
      g('translate(880 54)', p('M0 160 V70 L34 40 L68 70 V54 L98 10 L128 54 V160 Z', '#160A2B') + p('M-10 74 L34 30 L78 74 Z M58 58 L98 -4 L138 58 Z', '#0C0519') + [[14, 84], [42, 84], [86, 68], [106, 68], [86, 104], [14, 116]].map(([x, y]) => r(x, y, 14, 20, '#FDBA3B', 6)).join('') + r(46, 120, 26, 40, '#4C1D95', 12)) +
      g('translate(250 92)', l('M40 130 C36 90 44 70 34 40 M38 84 C20 70 14 60 4 54 M40 70 C56 56 60 44 72 34 M36 52 C30 34 22 26 18 12 M56 54 L72 58', '#160A2B', 9)) + hill('M0 240 Q280 190 580 230 T1200 216', '#22103F') + [[120, 214], [190, 222], [760, 214], [1090, 206]].map(([x, y]) => p('M0 40 V14 C0 -4 28 -4 28 14 V40 Z', '#6B7280', `transform="translate(${x} ${y})"`) + l(`M${x + 8} ${y + 12} h12 M${x + 8} ${y + 19} h12 M${x + 8} ${y + 26} h7`, '#374151', 2.4)).join('') + hill('M0 268 Q300 240 640 262 T1200 254', '#12071F') + range(16, (i) => l(`M${i * 80 + 20} 270 q4 -14 -2 -22 M${i * 80 + 28} 270 q-2 -12 6 -18`, '#3F6212', 3)),
    particles: { sprites: ['bat', 'candy', 'bat', 'ghost', 'twinklegold', 'bat'], size: [16, 32] },
    actors: [
      { s: 'moon', x: 72, y: 30, h: 76, m: 'pulse', t: 6, back: true }, { s: 'cloudnight', x: 20, y: 22, h: 18, m: 'cross', t: 54, back: true }, { s: 'cloudnight', x: 80, y: 34, h: 15, m: 'cross', t: 70, d: 26, back: true }, { s: 'witch', x: 40, y: 24, h: 34, m: 'cross', t: 16 }, { s: 'bat', x: 28, y: 32, h: 11, m: 'flutter', t: 6 }, { s: 'bat', x: 60, y: 20, h: 9, m: 'flutter', t: 7, d: 2 }, { s: 'bat', x: 88, y: 16, h: 12, m: 'flutter', t: 5, d: 1 },
      { s: 'spider', x: 6, y: 20, h: 44, m: 'bob', t: 4 }, { s: 'ghost', x: 14, y: 58, h: 36, m: 'bob', t: 3 }, { s: 'ghost', x: 92, y: 62, h: 28, m: 'bob', t: 3.6, d: 1.2 }, { s: 'jack', x: 26, y: 83, h: 27, m: 'pulse', t: 1.8 }, { s: 'jack', x: 80, y: 85, h: 22, m: 'pulse', t: 2.2, d: 0.7 }, { s: 'shoe-witch', x: 50, y: 85, h: 28, m: 'run', t: 11 },
    ],
  },
  winter: {
    sky: ['#071A3D', '#155E8B', '#A5E1F2'], glow: ['#38BDF8', '#A78BFA', '#34D399'], accent: { dark: '#8AD8FF', light: '#0B5F96' }, lights: ['#7DD3FC', '#E0F2FE', '#A78BFA', '#5EEAD4'],
    ground: dots(50, 3, 4, 120, [W, '#BAE6FD']) + p('M0 210 L140 88 L260 178 L420 56 L590 192 L760 78 L900 176 L1060 66 L1200 184 V300 H0 Z', '#3E7FB0') + p('M98 124 L140 88 L176 116 L156 126 L140 114 L122 132 Z M366 98 L420 56 L472 98 L446 110 L422 92 L394 114 Z M712 110 L760 78 L802 108 L780 120 L758 106 L736 124 Z M1010 104 L1060 66 L1108 104 L1084 116 L1058 98 L1036 118 Z', W) + hill('M0 214 Q220 170 460 206 T900 196 T1200 208', '#9CD0E8') + pines([[30, 112, 0.95], [100, 132, 0.75], [300, 128, 0.75], [370, 140, 0.6], [820, 130, 0.75], [900, 116, 0.9], [1070, 122, 0.85], [1130, 108, 1]], '#0F766E', '#134E4A', true) +
      hill('M0 240 Q300 200 620 232 T1200 224', '#E0F2FE') + e(600, 272, 250, 24, '#7CC7E8') + l('M440 270 Q520 262 600 272 T760 268 M500 282 Q560 276 640 284', W, 2.4, 'opacity="0.800"') + p('M0 266 Q150 240 330 262 Q360 300 600 299 Q860 298 880 262 Q1040 244 1200 260 V300 H0 Z', W),
    particles: { sprites: ['flake', 'snowball', 'flakeblue', 'snowball', 'flake', 'snowball', 'twinkle'], size: [6, 22], spin: true },
    actors: [
      { s: 'aurora', x: 50, y: 24, h: 62, m: 'pulse', t: 8, back: true }, { s: 'twinkle', x: 18, y: 14, h: 8, m: 'twinkle', t: 3 }, { s: 'twinkle', x: 78, y: 10, h: 10, m: 'twinkle', t: 2.6, d: 1 }, { s: 'flake', x: 26, y: 36, h: 17, m: 'spin', t: 16 }, { s: 'flakeblue', x: 74, y: 34, h: 21, m: 'spin', t: 20 },
      { s: 'snowman', x: 13, y: 66, h: 56, m: 'lean', t: 4.4 }, { s: 'penguin', x: 82, y: 76, h: 36, m: 'lean', t: 1.6 }, { s: 'penguin', x: 91, y: 81, h: 27, m: 'lean', t: 1.4, d: 0.5 }, { s: 'skater', x: 60, y: 77, h: 34, m: 'cross', t: 15, rev: true, flip: true }, { s: 'shoe-beanie', x: 50, y: 87, h: 25, m: 'run', t: 12 },
    ],
  },
  mothersday: {
    sky: ['#F472B6', '#FBCFE8', '#FFF7ED'], glow: ['#F9A8D4', '#FDE68A', '#C084FC'], accent: { dark: '#F9A8D4', light: '#BE185D' }, lights: ['#F9A8D4', '#FDE68A', '#C084FC'],
    ground: c(600, 180, 70, '#FEF9C3') + hill('M0 204 Q200 140 420 194 T840 178 T1200 190', '#A7E3B0') + ['#FB7185', '#FDE047', '#C084FC', '#F9A8D4', '#F97316'].map((k, i) => p(`M0 ${218 + i * 14} Q300 ${188 + i * 15} 600 ${212 + i * 14} T1200 ${206 + i * 14} v10 Q900 ${182 + i * 15} 600 ${222 + i * 14} T0 ${228 + i * 14} Z`, k)).join('') + hill('M0 278 Q300 254 640 274 T1200 266', '#22A04B') + flowers(56, 19, 272, 290, ['#F472B6', '#FDE047', W, '#C084FC']),
    particles: { sprites: ['petal', 'sakura', 'petalwhite', 'heartpink', 'petal'], size: [9, 20], spin: true },
    actors: [
      { s: 'cloudpink', x: 24, y: 18, h: 18, m: 'cross', t: 60, back: true }, { s: 'cloud', x: 70, y: 22, h: 15, m: 'cross', t: 76, d: 30, back: true }, { s: 'butterflyA', x: 32, y: 40, h: 15, m: 'flutter', t: 9 }, { s: 'butterflyC', x: 70, y: 36, h: 13, m: 'flutter', t: 11, d: 3 }, { s: 'bouquet', x: 14, y: 66, h: 56, m: 'lean', t: 4.6 }, { s: 'heartballoonpink', x: 88, y: 46, h: 52, m: 'bob', t: 4.4 }, { s: 'tulippink', x: 80, y: 82, h: 32, m: 'lean', t: 3.8 }, { s: 'tulipviolet', x: 74, y: 85, h: 26, m: 'lean', t: 4.2, d: 1 }, { s: 'heart', x: 40, y: 60, h: 12, m: 'rise', t: 10 }, { s: 'shoe-flower', x: 50, y: 85, h: 27, m: 'run', t: 13 },
    ],
  },
  fathersday: {
    sky: ['#1D4ED8', '#60A5FA', '#FDE9B8'], glow: ['#3B82F6', '#FACC15', '#38BDF8'], accent: { dark: '#93C5FD', light: '#1D4ED8' }, lights: ['#60A5FA', '#F5C451', '#E2E8F0'],
    ground: c(600, 172, 72, '#FDE047') + c(600, 172, 94, '#FDE68A', 'opacity="0.400"') + p('M0 206 L160 84 L320 190 L470 104 L640 200 L800 70 L980 188 L1100 110 L1200 170 V300 H0 Z', '#3B6FC4') + p('M118 116 L160 84 L202 112 L178 122 L160 108 L140 126 Z M752 108 L800 70 L850 104 L824 116 L800 98 L774 120 Z', W) + hill('M0 222 Q240 170 480 212 T920 200 T1200 212', '#3BA55D') + pines([[70, 124, 0.8], [140, 138, 0.62], [360, 136, 0.66], [860, 128, 0.75], [1060, 122, 0.85]], '#166534', '#14532D', false) + hill('M0 256 Q300 212 640 246 T1200 238', '#22863F') + p('M0 288 Q300 262 640 280 T1200 272 V300 H0 Z', '#E8C07A') + l('M0 294 Q300 272 640 289 T1200 283', W, 2.4, 'stroke-dasharray="20 16"'),
    particles: { sprites: ['twinklegold', 'stargold', 'twinkle', 'confettiB'], size: [9, 18], rise: true, spin: true },
    actors: [
      { s: 'cloud', x: 30, y: 18, h: 18, m: 'cross', t: 58, back: true }, { s: 'hotair', x: 84, y: 30, h: 54, m: 'bob', t: 6 }, { s: 'kite', x: 18, y: 30, h: 48, m: 'sway', t: 4 }, { s: 'bird', x: 60, y: 20, h: 13, m: 'cross', t: 20 }, { s: 'trophy', x: 80, y: 78, h: 34, m: 'bob', t: 3 }, { s: 'shoe-cap', x: 50, y: 85, h: 28, m: 'run', t: 11 }, { s: 'shoe-party', x: 44, y: 88, h: 17, m: 'run', t: 11, d: 0.9 },
    ],
  },
  thanksgiving: {
    sky: ['#9A3412', '#F0A04B', '#FFE8B8'], glow: ['#D97706', '#B45309', '#FACC15'], accent: { dark: '#FBBF63', light: '#96400B' }, lights: ['#F59E0B', '#DC2626', '#FDE68A'],
    ground: c(600, 170, 74, '#FEF3C7') + hill('M0 206 Q220 150 460 198 T900 186 T1200 198', '#C2762E') + g('translate(900 92)', p('M0 116 V50 L20 22 L60 4 L100 22 L120 50 V116 Z', '#B91C1C') + l('M0 50 L20 22 L60 4 L100 22 L120 50', W, 5) + r(40, 66, 40, 50, '#7F1D1D') + l('M40 66 h40 v50 h-40 Z M40 66 L80 116 M80 66 L40 116', W, 3) + r(50, 30, 20, 18, '#FDE68A', 2)) + g('translate(1030 80)', r(0, 24, 34, 104, '#9CA3AF', 3) + p('M-2 26 C-2 4 36 4 36 26 Z', '#6B7280')) + [[90, 116, 0.95], [300, 124, 0.85], [760, 124, 0.8]].map(([x, y, k], i) => roundTree(x, y, k, ['#EA580C', '#DC2626', '#F59E0B'][i], ['#FB923C', '#F87171', '#FCD34D'][i])).join('') + hill('M0 238 Q280 192 600 230 T1200 218', '#E0A83A') + range(60, (i) => l(`M${i * 20 + 6} ${246 + (i % 3) * 6} v-16 m-4 4 l4 -4 l4 4`, '#A16207', 2)) + hill('M0 270 Q300 242 640 264 T1200 256', '#7C3A0C'),
    particles: { sprites: ['mapleB', 'leaf', 'acorn', 'mapleC', 'leaf'], size: [13, 24], spin: true },
    actors: [
      { s: 'cloudgold', x: 28, y: 18, h: 17, m: 'cross', t: 62, back: true }, { s: 'mapleB', x: 32, y: 32, h: 15, m: 'flutter', t: 10 }, { s: 'mapleC', x: 68, y: 30, h: 13, m: 'flutter', t: 12, d: 4 }, { s: 'turkey', x: 17, y: 72, h: 46, m: 'bob', t: 1.8 }, { s: 'pumpkin', x: 84, y: 82, h: 28, m: 'lean', t: 5 }, { s: 'pumpkin', x: 75, y: 87, h: 19, m: 'lean', t: 4.4, d: 1 }, { s: 'wheat', x: 92, y: 72, h: 42, m: 'lean', t: 3.6 }, { s: 'wheat', x: 5, y: 74, h: 38, m: 'lean', t: 4, d: 0.6 }, { s: 'shoe-pilgrim', x: 50, y: 85, h: 26, m: 'run', t: 13 },
    ],
  },
};

/** Numbers like 0.620 and trailing spaces, tidied: the file is downloaded by every visitor of a themed page. */
const tidy = (svg) => svg.replace(/(\.\d*?[1-9])0+(?=[^\d])/g, '$1').replace(/\.0+(?=[^\d])/g, '').replace(/\s+\/>/g, '/>');

export function buildScenes() {
  const used = new Set();
  for (const t of Object.values(THEMES)) for (const s of [...t.particles.sprites, ...t.actors.map((a) => a.s)]) used.add(s);
  const sprites = {};
  for (const name of [...used].sort()) {
    if (!SPRITES[name]) throw new Error(`no sprite called ${name}`);
    const [w, h, svg] = SPRITES[name];
    sprites[name] = { w, h, svg: tidy(svg) };
  }
  const themes = Object.fromEntries(Object.entries(THEMES).map(([id, t]) => [id, { ...t, ground: tidy(t.ground) }]));
  return { sprites, themes };
}
