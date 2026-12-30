// Run: node tests/chapters.test.cjs
// What the phase and reflectivity chapters say about their own figures, checked with the code that draws them.
const assert = require('node:assert/strict');
globalThis.reflectivity = require('../xrr.js').reflectivity;
const { createFourier } = require('../fourier.js');
const { atlas } = require('../study/atlas/physics.js');
globalThis.atlas = atlas;
const { film } = require('../study/atlas/research/xrr/physics.js');

// Reflectivity, Fig. 1: two waves, each reflected once, are accurate to about 1% over the slider's range.
const sample = { d: 240, sigma: 0, sld: 45 };
const smooth = [{ sld: [0, 0], thickness: 0, roughness: 0 }, { sld: [45, 0], thickness: 240, roughness: 0 }, { sld: [20.07, 0], thickness: 0, roughness: 0 }];
let worst = 0;
for (let q = 0.09; q <= 0.3; q += 0.001) {
  const { top, bottom } = film.twoWaves(q, sample), sum = Math.hypot(top[0] + bottom[0], top[1] + bottom[1]) ** 2;
  worst = Math.max(worst, Math.abs(sum / reflectivity([q], smooth)[0] - 1));
}
assert.ok(worst < 0.015, `two waves miss by ${worst}`);

// Fig. 2: along thickness, many shallow dips and one deep, narrow well at the hidden film, whatever the noise.
for (const seed of [1, 2, 3]) {
  const counts = film.scan(seed), line = [];
  for (let d = 80; d <= 400; d += 2) line.push([d, film.misfit(counts, { ...film.hidden, d }, 2)]);
  const dips = line.filter(([, m], i) => i > 0 && i < line.length - 1 && m < line[i - 1][1] && m < line[i + 1][1]);
  const [best, ...others] = [...dips].sort((a, b) => a[1] - b[1]);
  assert.equal(best[0], film.hidden.d, 'the deepest dip is the hidden film');
  assert.ok(others.length > 20 && others[0][1] > 5 * best[1], `${others.length} other dips, the next at ${others[0][1]}`);
  const well = line.filter(([, m]) => m < 0.3).map(([d]) => d);
  assert.ok(well.at(-1) - well[0] < 20, 'the well is narrow');
}

// Phase retrieval, Fig. 2: of the eight starts some settle and some do not.
const fourier = createFourier(64);
const ends = Array.from({ length: 8 }, (_, i) => atlas.retrieve(fourier, { seed: i + 1 }).record.at(-1).R);
const settled = ends.filter((R) => R < 2e-3).length;
assert.ok(settled >= 2 && settled <= 6, `${settled} of 8 starts settle`);

// Fig. 1: thrown away, the phase takes the outline with it; kept alone, it brings the outline back.
const { object } = atlas.particle(64, fourier.signed), n = 64 * 64;
const back = (keep) => {
  const re = Float64Array.from(object), im = new Float64Array(n);
  fourier.fft2(re, im);
  for (let i = 0; i < n; i++) { const m = Math.hypot(re[i], im[i]) || 1; [re[i], im[i]] = keep === 'magnitude' ? [m, 0] : [re[i] / m, im[i] / m]; }
  fourier.fft2(re, im, true);
  return re.map((v, i) => Math.hypot(v, im[i]));
};
const edge = object.map((v, i) => +[1, -1, 64, -64].some((s) => Math.abs(v - (object[i + s] ?? 0)) > 0.25));
const contrast = (image) => {
  let on = 0, off = 0, count = 0;
  image.forEach((v, i) => { if (i === 0) return; if (edge[i]) { on += v; count++; } else off += v; });
  return on / count / (off / (n - 1 - count));
};
assert.ok(contrast(back('phase')) > 4, `outline from the phase alone: ${contrast(back('phase'))}`);

console.log(`chapters: ok (two waves within ${(100 * worst).toFixed(1)}%, ${settled} of 8 starts settle, outline ${contrast(back('phase')).toFixed(1)} times its surroundings)`);
