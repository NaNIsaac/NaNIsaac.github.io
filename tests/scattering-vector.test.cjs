// Numbers quoted in _posts/2026-12-15-the-scattering-vector.md, recomputed from d and the photon energy.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const HC_KEV_NM = 1.2398419843; // h c in keV nm
const E = 10; // keV
const d = 0.1953; // nm, cubic perovskite (002)
const lambda = HC_KEV_NM / E;
const k = 2 * Math.PI / lambda;
const sinTheta = lambda / (2 * d);
const theta = Math.asin(sinTheta);
const Qbragg = 4 * Math.PI * sinTheta / lambda;
const G = 2 * Math.PI / d;
const post = fs.readFileSync(path.join(__dirname, '..', '_posts', '2026-12-15-the-scattering-vector.md'), 'utf8');

// k_i and k_f in the scattering plane, k_i along +x
const ki = [k, 0];
const kf = [k * Math.cos(2 * theta), k * Math.sin(2 * theta)];
const Q = [kf[0] - ki[0], kf[1] - ki[1]];
const norm = v => Math.hypot(...v);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];

test('identities of the vector triangle', () => {
  assert.ok(Math.abs(norm(kf) - norm(ki)) < 1e-9);
  assert.ok(Math.abs(norm(Q) - 2 * k * sinTheta) < 1e-9);
  assert.ok(Math.abs(norm(Q) - Qbragg) < 1e-9);
  assert.ok(Math.abs(dot(ki, Q) + norm(Q) ** 2 / 2) < 1e-9);
  assert.ok(Math.abs(dot(kf, Q) - norm(Q) ** 2 / 2) < 1e-9);
  assert.ok(Math.abs(Qbragg - G) < 1e-9, 'Bragg law: |Q| = 2 pi / d');
  assert.ok(Math.abs(dot(ki, Q) / (norm(ki) * norm(Q)) + sinTheta) < 1e-12);
});

test('values written in the note', () => {
  const quoted = {
    lambda_nm: lambda.toFixed(4),
    k: k.toFixed(2),
    sinTheta: sinTheta.toFixed(4),
    theta: (theta * 180 / Math.PI).toFixed(2),
    twoTheta: (2 * theta * 180 / Math.PI).toFixed(2),
    Q: Qbragg.toFixed(2),
    kiQ: dot(ki, Q).toFixed(0),
    angleKiQ: (180 / Math.PI * Math.acos(dot(ki, Q) / (norm(ki) * norm(Q)))).toFixed(2),
  };
  for (const [name, text] of Object.entries(quoted)) {
    assert.ok(post.includes(text), `${name} = ${text} is not in the note`);
  }
  console.log(quoted);
});
