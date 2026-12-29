// The numbers of the reflectivity chapter, on the site's own reflectivity(): one film on silicon at Cu Kα.
const film = {
  lambda: 1.5406,
  substrate: { sld: [20.07, 0], thickness: 0, roughness: 3 },
  hidden: { d: 240, sigma: 6, sld: 45 }, // the film behind the points of Fig. 2, the example film of ReflectoLearn's README
  counts: 1e7, background: 1e-7, // the scan of the reflectivity bench in the site's lab
};
film.q = Array.from({ length: 291 }, (_, i) => (4 * Math.PI * Math.sin(((0.2 + 0.02 * i) * Math.PI) / 360)) / film.lambda);
film.curve = (q, { d, sigma, sld }) => reflectivity(q, [{ sld: [0, 0], thickness: 0, roughness: 0 }, { sld: [sld, 0], thickness: d, roughness: sigma }, film.substrate]);
film.scan = (seed) => {
  const rand = atlas.random(seed);
  return Array.from(film.curve(film.q, film.hidden), (r) => atlas.poisson(film.counts * (r + film.background), rand));
};

// Root-mean-square distance in decades between a film's curve and a scan, over the points with at least ten counts.
film.misfit = (counts, sample, every = 1) => {
  const at = counts.map((n, i) => i).filter((i) => counts[i] >= 10 && i % every === 0);
  const r = film.curve(at.map((i) => film.q[i]), sample);
  return Math.sqrt(at.reduce((s, i, k) => s + Math.log10((r[k] + film.background) / (counts[i] / film.counts)) ** 2, 0) / at.length);
};

// The waves from the top and the bottom of a smooth film, as complex amplitudes, each reflected once.
film.twoWaves = (q, { d, sld }) => {
  const inside = (rho) => Math.sqrt((q / 2) ** 2 - 4 * Math.PI * rho * 1e-6), k0 = q / 2, k1 = inside(sld), k2 = inside(film.substrate.sld[0]);
  const top = (k0 - k1) / (k0 + k1), bottom = ((k1 - k2) / (k1 + k2)) * (1 - top * top);
  return { top: [top, 0], bottom: [bottom * Math.cos(2 * k1 * d), bottom * Math.sin(2 * k1 * d)] };
};

if (typeof module === 'object') module.exports = { film };
