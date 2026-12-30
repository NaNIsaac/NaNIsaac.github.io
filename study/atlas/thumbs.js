// Small still figures for the index pages. Each is computed when the page opens; a page loads only the models it draws.
(() => {
  const { say, palette, rgb } = page;
  const spread = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const M = 18; // margin inside the frame

  // A field drawn smoothly over the whole canvas, from paper to one colour or to another.
  function field(p, W, H, value) {
    const c = palette(), paper = rgb(c.plate), up = rgb(c.ink), down = rgb(c.accent);
    const tile = Object.assign(document.createElement('canvas'), { width: W, height: H }), pen = tile.getContext('2d'), data = pen.createImageData(W, H);
    for (let i = 0; i < W * H; i++) {
      const v = Math.max(-1, Math.min(1, value(i))), to = v > 0 ? up : down;
      for (let k = 0; k < 3; k++) data.data[i * 4 + k] = paper[k] + (to[k] - paper[k]) * Math.abs(v);
      data.data[i * 4 + 3] = 255;
    }
    pen.putImageData(data, 0, 0);
    p.g.imageSmoothingEnabled = true;
    p.g.drawImage(tile, 0, 0, p.w, p.h);
  }

  page.figures({
    tratt(p) {
      const { c, w, h } = p, base = h - 34, X = (x) => M + ((w - 2 * M) * (x + 3.5)) / 7;
      p.line(spread(w < 420 ? 500 : 900, -3.5, 3.5).map((x) => [X(x), base - (base - 26) * tratt.intensity(x, 0.34, { fine: 18 })]), c.ink, 1.3);
      p.line([[M, base], [w - M, base]], c.ink);
      for (let n = -3; n <= 3; n++) p.text(n < 0 ? `−${-n}` : String(n), X(n), base + 18, Math.abs(n) === 2 ? c.accent : c.soft, 'center');
    },

    phase(p) {
      const { c, w, h } = p, N = 64, fourier = createFourier(N), { object } = atlas.particle(N, fourier.signed), re = Float64Array.from(object), im = new Float64Array(N * N);
      fourier.fft2(re, im);
      const size = Math.min(h - 2 * M, (w - 3 * M) / 2), x = (w - 2 * size - M) / 2, y = (h - size) / 2, top = Math.log1p(Math.hypot(re[0], im[0]));
      const at = (n) => (i) => ((((i / n) | 0) - n / 2 + N) % N) * N + (((i % n) - n / 2 + N) % N);
      p.image(N, (i) => Math.log1p(Math.hypot(re[at(N)(i)], im[at(N)(i)])) / top, x, y, size);
      p.image(32, (i) => object[at(32)(i)], x + size + M, y, size, c.accent);
    },

    xrr(p) {
      const { c, w, h } = p, q = spread(400, 0.01, 0.42), r = reflectivity(q, [{ sld: [0, 0], thickness: 0, roughness: 0 }, { sld: [45, 0], thickness: 240, roughness: 4 }, { sld: [20.07, 0], thickness: 0, roughness: 3 }]);
      const base = h - 34;
      p.line([[M, base], [w - M, base]], c.ink);
      p.line(q.map((v, i) => [M + ((w - 2 * M) * v) / 0.42, 22 + ((base - 22) * Math.min(8, -Math.log10(r[i]))) / 8]), c.accent, 1.8);
      p.text('q', w - M, base + 18, c.soft, 'right'); p.text('R', M, 26);
    },

    ripple(p) {
      const W = 160, H = 100, sim = createWave(W, H);
      sim.setBarrier(62, [{ y: 38, half: 3 }, { y: 62, half: 3 }], true);
      sim.sources = Array.from({ length: 30 }, (_, i) => ({ x: 16, y: 6 + 3 * i, a: 0.22 }));
      for (let i = 0; i < 700; i++) sim.step();
      field(p, W, H, (i) => (sim.wall[i] ? 1 : sim.field[i] * 0.95));
    },

    fourier(p) {
      const { c, w, h } = p, N = 128, bench = createFourier(N), re = bench.aperture('ring', 14), hole = Float64Array.from(re), im = new Float64Array(N * N);
      bench.fft2(re, im);
      const size = Math.min(h - 2 * M, (w - 3 * M) / 2), x = (w - 2 * size - M) / 2, y = (h - size) / 2, top = Math.log1p(Math.hypot(re[0], im[0]));
      const at = (n) => (i) => ((((i / n) | 0) - n / 2 + N) % N) * N + (((i % n) - n / 2 + N) % N);
      p.image(64, (i) => hole[at(64)(i)], x, y, size, c.accent);
      p.image(N, (i) => Math.log1p(Math.hypot(re[at(N)(i)], im[at(N)(i)])) / top, x + size + M, y, size);
    },

    // First Bragg peak of nine rows of atoms while the crystal turns: the finite sum of the 3D lab, along one axis.
    rocking(p) {
      const { c, w, h } = p, base = h - 34, rows = 9, sum = (u) => { const s = Math.sin(Math.PI * u); return Math.abs(s) < 1e-9 ? 1 : (Math.sin(rows * Math.PI * u) / (rows * s)) ** 2; };
      p.line(spread(500, 0.55, 1.45).map((u) => [M + ((w - 2 * M) * (u - 0.55)) / 0.9, base - (base - 28) * sum(u)]), c.accent, 1.8);
      p.line([[M, base], [w - M, base]], c.ink);
      p.text('Bragg', w / 2, base + 18, c.accent, 'center'); p.text(say('angle', '각도'), w - M, base + 18, c.soft, 'right');
    },

    // Ewald construction with a lattice point on the circle.
    ewald(p) {
      const { g, c, w, h } = p, step = Math.min(w / 9, h / 6), R = step * 2.3, ox = w * 0.56, oy = h / 2 + step * 0.5, cx = ox - R;
      const turn = Math.asin(step / (2 * R)); // the first row meets the circle at this angle
      const at = (i, j) => [ox + step * (i * Math.cos(turn) - j * Math.sin(turn)), oy - step * (i * Math.sin(turn) + j * Math.cos(turn))];
      g.save(); g.beginPath(); g.rect(1, 1, w - 2, h - 2); g.clip();
      g.strokeStyle = c.ink; g.lineWidth = 1.3; g.beginPath(); g.arc(cx, oy, R, 0, 7); g.stroke();
      for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) p.dot(...at(i, j), c.soft, 2.2);
      p.line([[cx, oy], [ox, oy]], c.link, 1.8); p.line([[cx, oy], at(0, 1)], c.accent, 1.8);
      p.dot(ox, oy, c.link, 4); p.dot(...at(0, 1), c.accent, 5);
      g.restore();
    },
  });
})();
