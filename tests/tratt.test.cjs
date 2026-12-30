// Run: node tests/tratt.test.cjs
// The TraTT chapter's figures against tratt's own solver (tests/golden/tratt.json) and its published numbers.
const assert = require('node:assert/strict');
const golden = require('./golden/tratt.json');
const { atlas } = require('../study/atlas/physics.js');
globalThis.atlas = atlas;
const { tratt } = require('../study/atlas/research/tratt/physics.js');

let worst = 0;
for (const { x, I, t, ...crystal } of golden.cases) x.forEach((v, i) => { worst = Math.max(worst, Math.abs(tratt.intensity(v, t, crystal) - I[i])); });
assert.ok(worst < 5e-6, `differs from tratt by ${worst}`);
// The caption's promise, at the coarser steps the drawing uses.
let drawn = 0;
for (const { x, I, t, ...crystal } of golden.cases) x.forEach((v, i) => { drawn = Math.max(drawn, Math.abs(tratt.intensity(v, t, { ...crystal, fine: 18 }) - I[i])); });
assert.ok(drawn < 1e-4, `the drawing differs from tratt by ${drawn}`);

// Without sound: the closed form. With it: the depth profile ends at the exit intensity.
for (const x of [0, 0.01, 1]) {
  const eta = 2 * Math.PI * 60 * x, w = Math.hypot(3 * Math.PI, eta / 2);
  assert.ok(Math.abs(tratt.intensity(x, 0) - ((3 * Math.PI * Math.sin(w)) / w) ** 2) < 1e-12, 'no sound');
}
assert.ok(Math.abs(tratt.inside(2, 0.34).at(-1)[1] - tratt.intensity(2, 0.34)) < 1e-5, 'inside and outside agree');

// tratt's README: the law holds to about 0.03 for the centre of a satellite when Λac/ΛP is 0.05 or less.
let law = 0;
for (const n of [1, 2, 3]) {
  const times = Array.from({ length: 41 }, (_, i) => i / 40);
  tratt.atTimes(n, times).forEach((v, i) => { law = Math.max(law, Math.abs(v - atlas.satellite(n, times[i]))); });
}
assert.ok(law < 0.05, `the law misses by ${law}`);

// tratt's overshoot cases (explore/nb/e67_overshoot.json): S, rise, highest value, final value.
for (const [S, rise, peak, steady] of [[1.5, 1, 0.5905, 0.5905], [3, 1, 0.43667, 0.25783], [3.85, 2, 0.53279, 0.000133]]) {
  const trace = Array.from({ length: 601 }, (_, i) => tratt.ramp((i / 600) * (rise + 1), S, rise));
  assert.ok(Math.abs(Math.max(...trace) - peak) < 5e-4 && Math.abs(trace.at(-1) - steady) < 5e-4, `overshoot at S = ${S}`);
}
const start = performance.now();
for (let i = 0; i <= 1200; i++) tratt.intensity(-4 + i / 150, 0.42);
console.log(`tratt chapter: ok (worst difference from tratt ${worst.toExponential(1)}, as drawn ${drawn.toExponential(1)}, law ${law.toFixed(3)}, 1201 angles in ${(performance.now() - start).toFixed(0)} ms)`);
