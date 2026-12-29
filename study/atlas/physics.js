// The numbers behind the plates, without drawing, so tests/atlas.test.cjs can check them.
// TraTT and QoraFlow plates evaluate models stated in those projects; the phase plate runs a real, small
// phase retrieval on fourier.js. Reflectivity and Bragg angles come from xrr.js and tools/calc.js.
const atlas = {};

// Bessel J_n(x), integer n, from its integral (trapezoid rule, exact to rounding for a periodic integrand).
atlas.bessel = (n, x) => {
  const N = 64;
  let s = 0;
  for (let i = 0; i < N; i++) { const t = (2 * Math.PI * i) / N; s += Math.cos(n * t - x * Math.sin(t)); }
  return s / N;
};

// TraTT, Laue geometry: centre intensity of acoustic satellite n when the sound has filled a fraction t of the crystal.
atlas.satellite = (n, t, S = 3, alpha = 3) => Math.sin(Math.PI * alpha * Math.abs(atlas.bessel(n, S)) * t) ** 2;
atlas.firstMaximum = (n, S = 3, alpha = 3) => 1 / (2 * alpha * Math.abs(atlas.bessel(n, S)));

// QoraFlow: the pump response its README example puts into synthetic frames, delay in ps, shift in pixels.
atlas.pumpResponse = (delay) => (delay <= 0
  ? { factor: 1, shift: 0 }
  : { factor: 1 - 0.25 * (1 - Math.exp(-delay / 1.5)), shift: 1.5 * (1 - Math.exp(-delay / 3)) });
atlas.delays = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2, 3, 4, 5, 6, 8, 10];

atlas.random = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
atlas.poisson = (mean, rand) => {
  if (mean > 50) {
    const z = Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(2 * Math.PI * rand());
    return Math.max(0, Math.round(mean + Math.sqrt(mean) * z));
  }
  let k = 0, p = 1;
  const limit = Math.exp(-mean);
  do { k++; p *= rand(); } while (p > limit);
  return k - 1;
};

// Sum of `shots` detector frames around the Bragg peak (sigma 3 px, 30 photons per shot at the centre).
atlas.frame = (delay, size = 40, shots = 100, seed = 1) => {
  const { factor, shift } = atlas.pumpResponse(delay);
  const rand = atlas.random(seed);
  const out = new Float64Array(size * size), c = (size - 1) / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const mean = 30 * factor * Math.exp(-((y - c) ** 2 + (x - c - shift) ** 2) / 18) + 0.02;
      out[y * size + x] = atlas.poisson(mean * shots, rand) / shots;
    }
  }
  return out;
};

// A faceted particle on an N×N grid: 1 inside the facets, a lighter corner so its mirror image does not fit.
atlas.particle = (N, signed) => {
  const facets = [[0, 9.5], [55, 8], [118, 9], [180, 8.5], [238, 10], [300, 7.5]].map(([a, d]) => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180), d]);
  const object = new Float64Array(N * N), support = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const u = signed(x), v = signed(y);
      const depth = Math.min(...facets.map(([a, b, d]) => d - a * u - b * v));
      if (depth > 0) object[y * N + x] = Math.min(1, depth) * (u + v > 5 ? 0.6 : 1);
      if (depth > -1.5) support[y * N + x] = 1;
    }
  }
  return { object, support };
};

// Hybrid input-output, then error reduction, from random phases. Returns the magnitudes and one record per iteration.
atlas.retrieve = (fourier, { iterations = 120, hio = 90, beta = 0.9, seed = 7 } = {}) => {
  const { N, fft2, signed } = fourier, n = N * N;
  const { object, support } = atlas.particle(N, signed);
  const re = Float64Array.from(object), im = new Float64Array(n);
  fft2(re, im);
  const magnitude = Float64Array.from(re, (v, i) => Math.hypot(v, im[i]));
  const rand = atlas.random(seed);
  let g = new Float64Array(n);
  { // start: measured magnitudes with random phases
    const a = new Float64Array(n), b = new Float64Array(n);
    for (let i = 0; i < n; i++) { const p = 2 * Math.PI * rand(); a[i] = magnitude[i] * Math.cos(p); b[i] = magnitude[i] * Math.sin(p); }
    fft2(a, b, true);
    g = a;
  }
  const total = magnitude.reduce((s, v) => s + v, 0);
  const record = [];
  const keep = (estimate) => {
    const a = Float64Array.from(estimate), b = new Float64Array(n);
    fft2(a, b);
    let miss = 0;
    for (let i = 0; i < n; i++) miss += Math.abs(Math.hypot(a[i], b[i]) - magnitude[i]);
    record.push({ image: Float32Array.from(estimate), R: miss / total });
  };
  const inside = (p) => p.map((v, i) => (support[i] && v > 0 ? v : 0));
  keep(inside(g));
  for (let k = 1; k <= iterations; k++) {
    const a = Float64Array.from(g), b = new Float64Array(n);
    fft2(a, b);
    for (let i = 0; i < n; i++) { const m = Math.hypot(a[i], b[i]) || 1; a[i] *= magnitude[i] / m; b[i] *= magnitude[i] / m; }
    fft2(a, b, true);
    for (let i = 0; i < n; i++) g[i] = support[i] && a[i] > 0 ? a[i] : k <= hio ? g[i] - beta * a[i] : 0;
    keep(inside(a));
  }
  return { magnitude, object, support, record };
};

if (typeof module === 'object') module.exports = { atlas };
