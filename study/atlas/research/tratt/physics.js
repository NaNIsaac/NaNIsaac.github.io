// Two-beam Takagi–Taupin in Laue geometry while a sound wave fills the crystal: the equations of tratt's solve_laue
// with a step onset. Depth and time run from 0 to 1 (crystal thickness, transit time); x is the detuning in units of
// the acoustic wave vector, so satellite n sits at x = n. tests/tratt.test.cjs compares this with tratt itself.
//
// Without absorption the transfer matrix is a phase times [[a, -b*], [b, a*]], |a|² + |b|² = 1, and |b|² is the
// diffracted intensity. Behind the front the lattice repeats every acoustic wavelength, so one period is integrated
// and raised to a power.
const tratt = {};

// Products and powers of (a, b) stored as [Re a, Im a, Re b, Im b]; `after` acts second.
tratt.join = (after, before) => {
  const [p, q, r, s] = after, [a, b, c, d] = before;
  return [p * a - q * b - (r * c + s * d), p * b + q * a - (r * d - s * c), r * a - s * b + (p * c + q * d), r * b + s * a + (p * d - q * c)];
};
tratt.power = (m, k) => {
  let out = [1, 0, 0, 0], square = m;
  for (; k > 0; k >>= 1) { if (k & 1) out = tratt.join(square, out); square = tratt.join(square, square); }
  return out;
};

// Unstrained crystal of the given depth, in closed form.
tratt.still = (coupling, eta, depth) => {
  const w = Math.hypot(coupling, eta / 2), c = Math.cos(w * depth), s = w ? Math.sin(w * depth) / w : depth;
  return [c, (-eta / 2) * s, 0, coupling * s];
};

// Strained crystal from acoustic phase `from` down to `to` (in periods, measured back from the front), by RK4.
tratt.strained = (coupling, eta, S, alphaAc, from, to, perPeriod, watch) => {
  const steps = Math.max(1, Math.ceil((from - to) * perPeriod)), h = (from - to) / alphaAc / steps, e = eta / 2;
  let y = [1, 0, 0, 0];
  const slope = (u, [a, b, c, d]) => {
    const phi = -S * Math.sin(2 * Math.PI * u), C = coupling * Math.cos(phi), D = coupling * Math.sin(phi);
    // a' = i(-e a + c e^{iφ} b), b' = i(c e^{-iφ} a + e b)
    return [e * b - (D * c + C * d), -e * a + (C * c - D * d), -(C * b - D * a) - e * d, C * a + D * b + e * c];
  };
  const move = (k, f) => y.map((v, i) => v + f * k[i]);
  for (let i = 0; i < steps; i++) {
    const u = from - ((from - to) * i) / steps, half = (from - to) / steps / 2;
    const k1 = slope(u, y), k2 = slope(u - half, move(k1, h / 2)), k3 = slope(u - half, move(k2, h / 2)), k4 = slope(u - 2 * half, move(k3, h));
    y = y.map((v, j) => v + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    watch?.(((i + 1) * (from - to)) / steps / alphaAc, y);
  }
  const norm = Math.hypot(...y);
  return y.map((v) => v / norm);
};

const steps = (S, x, fine) => Math.max(1.6 * fine, Math.ceil(fine * (Math.abs(x) + S + 1)));

// One detuning at many times: the period matrix is shared. `fine` sets the depth steps; 18 is enough for a drawing.
tratt.atTimes = (x, times, { S = 3, alpha = 3, alphaAc = 60, fine = 40 } = {}) => {
  const eta = 2 * Math.PI * alphaAc * x, c = Math.PI * alpha, n = steps(S, x, fine);
  const period = tratt.strained(c, eta, S, alphaAc, 1, 0, n);
  return times.map((t) => {
    const filled = Math.min(t, 1) * alphaAc, whole = Math.floor(filled + 1e-9), part = Math.max(0, filled - whole);
    let m = part > 1e-9 ? tratt.strained(c, eta, S, alphaAc, part, 0, n) : [1, 0, 0, 0];
    m = tratt.join(tratt.power(period, whole), m);
    m = tratt.join(tratt.still(c, eta, 1 - Math.min(t, 1)), m);
    return m[2] ** 2 + m[3] ** 2;
  });
};
tratt.intensity = (x, t, crystal) => tratt.atTimes(x, [t], crystal)[0];

// Diffracted intensity inside the crystal against depth, for the lattice frozen at time t.
tratt.inside = (x, t, { S = 3, alpha = 3, alphaAc = 60 } = {}) => {
  const eta = 2 * Math.PI * alphaAc * x, c = Math.PI * alpha, out = [[0, 0]];
  const m = t > 0 ? tratt.strained(c, eta, S, alphaAc, t * alphaAc, 0, steps(S, x, 40), (z, y) => out.push([z, y[2] ** 2 + y[3] ** 2])) : [1, 0, 0, 0];
  for (let i = 1; t < 1 && i <= 400; i++) { const z = ((1 - t) * i) / 400, y = tratt.join(tratt.still(c, eta, z), m); out.push([t + z, y[2] ** 2 + y[3] ** 2]); }
  return out;
};

// Linear turn-on over `rise`: the coupling of satellite 1 averaged over the amplitudes now in the crystal.
tratt.ramp = (t, S, rise, alpha = 0.5) => {
  const N = 200;
  let sum = 0;
  for (let i = 0; i < N; i++) sum += atlas.bessel(1, S * Math.max(0, Math.min(1, (t - (i + 0.5) / N) / rise)));
  return Math.sin(Math.PI * alpha * (sum / N)) ** 2;
};

if (typeof module === 'object') module.exports = { tratt };
