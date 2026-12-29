// The two figures of the phase retrieval chapter, on the site's fourier.js and the retrieval in physics.js.
(() => {
  const { say, value, show } = page;
  const N = 64, zoom = 32, starts = 8, fourier = createFourier(N);

  // Values stored from the origin, drawn with the origin in the middle; `size` samples across.
  const centred = (values, size) => (i) => values[((((i / size) | 0) - size / 2 + N) % N) * N + (((i % size) - size / 2 + N) % N)];
  const largest = (values) => values.reduce((a, b) => Math.max(a, b), 0);

  const { object } = atlas.particle(N, fourier.signed);
  const spectrum = { re: Float64Array.from(object), im: new Float64Array(N * N) };
  fourier.fft2(spectrum.re, spectrum.im);
  const magnitude = spectrum.re.map((v, i) => Math.hypot(v, spectrum.im[i])), top = Math.log1p(largest(magnitude));
  const back = (re, im) => { fourier.fft2(re, im, true); const a = re.map((v, i) => Math.hypot(v, im[i])), m = largest(a); return a.map((v) => v / m); };
  const without = back(Float64Array.from(magnitude), new Float64Array(N * N)); // every phase set to zero
  const only = back(spectrum.re.map((v, i) => v / (magnitude[i] || 1)), spectrum.im.map((v, i) => v / (magnitude[i] || 1))); // every magnitude set to one

  const runs = [];
  const run = (seed) => (runs[seed] ??= atlas.retrieve(fourier, { seed }));

  const figures = {
    kept(p) {
      const { c, w, h } = p, narrow = w < 560, gap = narrow ? 18 : 22, across = narrow ? 2 : 4;
      const size = Math.min((w - 36 - gap * (across - 1)) / across, narrow ? (h - 86) / 2 : h - 70);
      const left = (w - across * size - (across - 1) * gap) / 2, y0 = narrow ? 32 : (h - size) / 2 + 8;
      [[say('the particle', '입자'), zoom, centred(object, zoom), c.ink],
        [say('what is recorded', '기록되는 무늬'), N, (i) => Math.log1p(centred(magnitude, N)(i)) / top, c.ink],
        [say('phase thrown away', '위상을 버리면'), zoom, centred(without, zoom), c.accent],
        [say('only the phase kept', '위상만 남기면'), zoom, centred(only, zoom), c.accent]].forEach(([name, n, f, colour], k) => {
        const x = left + (k % across) * (size + gap), y = y0 + ((k / across) | 0) * (size + 36);
        p.text(name, x, y - 10);
        p.image(n, f, x, y, size, colour);
      });
    },

    starts(p) {
      const { c, w, h } = p, k = value('phase-k'), chosen = value('phase-s'), now = run(chosen).record[k], narrow = w < 560;
      show('phase-k', `${k}, R ${now.R.toFixed(3)}`);
      show('phase-s', say(`${chosen} of ${starts}`, `${starts}개 가운데 ${chosen}`));
      const left = 18, gap = 20, size = narrow ? (w - 56) / 2 : Math.min(216, (w - 290) / 2), y = narrow ? 34 : (h - size) / 2 + 4;
      p.text(say('recovered', '복원한 입자'), left, y - 12);
      p.image(zoom, centred(now.image, zoom), left, y, size, c.accent);
      p.text(say('true', '실제 입자'), left + size + gap, y - 12);
      p.image(zoom, centred(object, zoom), left + size + gap, y, size);
      const G = narrow ? { x: 46, w: w - 64, y1: y + size + 40, y0: h - 26 } : { x: 2 * size + 92, w: w - 2 * size - 110, y1: 40, y0: h - 34 };
      const X = (i) => G.x + (G.w * i) / 120, Y = (r) => G.y0 - ((G.y0 - G.y1) * (Math.log10(Math.max(r, 1e-4)) + 4)) / 4;
      p.text(say('misfit R of eight starts', '시작 여덟 개의 어긋남 R'), G.x, G.y1 - 14);
      for (let e = 0; e >= -4; e--) { p.line([[G.x, Y(10 ** e)], [G.x + G.w, Y(10 ** e)]], e === -4 ? c.ink : c.rule, 1, e === -4 ? [] : [1, 4]); p.text(e ? `1e${e}` : '1', G.x - 6, Y(10 ** e) + 4, c.soft, 'right'); }
      const curve = (r) => r.record.map((v, i) => [X(i), Y(v.R)]);
      runs.forEach((r, s) => { if (s !== chosen) p.line(curve(r), c.soft, 1); });
      const mine = curve(run(chosen));
      p.line(mine, c.accent, 1); p.line(mine.slice(0, k + 1), c.accent, 2.4);
      p.dot(X(k), Y(now.R), c.accent);
      p.text('0', X(0), G.y0 + 17); p.text(say('iteration 120', '반복 120'), X(120), G.y0 + 17, c.soft, 'right');
    },
  };

  const redraw = page.figures(figures);
  // One start at a time, so the page stays responsive while the other seven are solved.
  (function solve(seed) {
    if (seed > starts) return;
    setTimeout(() => { run(seed); redraw('starts'); solve(seed + 1); }, 60);
  })(1);
})();
