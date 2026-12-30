// The two figures of the reflectivity chapter.
(() => {
  const { $, say, value, show } = page;
  const spread = (n, a, b) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  const qMax = film.q.at(-1), low = -7;
  let seed = 1, counts = film.scan(seed);

  // Axes of a reflectivity plot: q across, powers of ten down.
  function axes(p, { x, y, w, h }) {
    const X = (q) => x + (w * q) / qMax, Y = (r) => y + (h * Math.max(low, Math.min(0, Math.log10(r)))) / low;
    for (let e = 0; e >= low; e--) {
      p.line([[x, Y(10 ** e)], [x + w, Y(10 ** e)]], e === low ? p.c.ink : p.c.rule, 1, e === low ? [] : [1, 4]);
      if (e % 2 === 0) p.text(e ? `1e${e}` : '1', x - 6, Y(10 ** e) + 4, p.c.soft, 'right');
    }
    for (let q = 0; q <= 0.301; q += 0.1) p.text(q ? q.toFixed(1) : '0', X(q), y + h + 17, p.c.soft, 'center');
    p.text('q (1/Å)', x + w, y + h + 17, p.c.soft, 'right');
    return { X, Y };
  }

  const figures = {
    waves(p) {
      const { g, c, w, h } = p, q = value('waves-q'), narrow = w < 560, sample = { d: 240, sigma: 0, sld: 45 };
      const { top, bottom } = film.twoWaves(q, sample), sum = [top[0] + bottom[0], top[1] + bottom[1]], unit = Math.hypot(...top) + Math.hypot(...bottom);
      const part = Math.hypot(...sum) / unit;
      show('waves-q', `q = ${q.toFixed(3)}`);
      const B = narrow ? { x: 18, y: 26, w: w - 36, h: 124 } : { x: 18, y: 30, w: w * 0.42, h: 150 };
      const surface = B.y + 62, base = B.y + B.h - 26, slope = 0.95, mid = B.x + B.w * 0.3, shift = (base - surface) / slope;
      g.fillStyle = c.ink; g.fillRect(B.x, base, B.w, 26);
      p.line([[B.x, surface], [B.x + B.w, surface]], c.ink, 1.4);
      p.text('Si', B.x + 8, base + 18, c.plate); p.text(say('film', '박막'), B.x + 8, surface + 20);
      const ray = (points, stroke) => p.line(points, stroke, 2);
      ray([[mid - 60 / slope, surface - 60], [mid, surface]], c.soft);
      ray([[mid, surface], [mid + 60 / slope, surface - 60]], c.link);
      ray([[mid, surface], [mid + shift, base], [mid + 2 * shift, surface], [mid + 2 * shift + 60 / slope, surface - 60]], c.accent);
      const W = narrow ? { x: 18, y: B.y + B.h + 26, w: w - 36, h: h - B.h - 52 } : { x: w * 0.42 + 50, y: 30, w: w * 0.58 - 68, h: h - 50 };
      [[say('from the surface', '윗면에서'), top, c.link], [say('from the bottom', '아랫면에서'), bottom, c.accent], [say('together', '합치면'), sum, c.ink]].forEach(([name, a, stroke], k) => {
        const row = W.h / 3, y = W.y + row * (k + 0.62), tall = row * 0.36;
        p.text(name, W.x, W.y + row * k + 8, k === 2 ? c.ink : stroke);
        p.line([[W.x, y], [W.x + W.w, y]], c.rule);
        p.line(spread(240, 0, 1).map((u) => { const t = 6 * Math.PI * u; return [W.x + W.w * u, y - (tall * (a[0] * Math.cos(t) - a[1] * Math.sin(t))) / unit]; }), stroke, 2);
      });
      if (!narrow) {
        const y = B.y + B.h + 44;
        p.text(say('the two add up to', '두 파동의 합'), B.x, y);
        g.fillStyle = c.rule; g.fillRect(B.x, y + 14, B.w, 10);
        g.fillStyle = c.accent; g.fillRect(B.x, y + 14, B.w * part, 10);
        p.text(say(`${Math.round(part * 100)}% of the most they could`, `최대일 때의 ${Math.round(part * 100)}%`), B.x, y + 46, c.ink);
      }
    },

    fit(p) {
      const { c, w, h } = p, sample = { d: value('fit-d'), sigma: value('fit-s'), sld: value('fit-r') }, miss = film.misfit(counts, sample), narrow = w < 560;
      show('fit-d', `${sample.d} Å`); show('fit-s', `${sample.sigma.toFixed(1)} Å`); show('fit-r', say(`${sample.sld}e−6 /Å²`, `${sample.sld}e−6 /Å²`));
      const O = { x: 46, y: 36, w: w - 64, h: h * 0.56 - 30 }, { X, Y } = axes(p, O);
      p.text(say('a simulated scan', '시뮬레이션한 측정'), O.x, 20);
      p.dot(O.x + p.g.measureText(say('a simulated scan', '시뮬레이션한 측정')).width + 10, 16, c.soft, 2);
      p.text(say(`misfit ${miss.toFixed(3)}`, `어긋남 ${miss.toFixed(3)}`), O.x + O.w, 20, c.accent, 'right');
      counts.forEach((n, i) => { if (n) p.dot(X(film.q[i]), Y(n / film.counts), c.soft, narrow ? 1.1 : 1.5); });
      const q = spread(narrow ? 500 : 800, film.q[0], qMax), r = film.curve(q, sample);
      p.line(q.map((v, i) => [X(v), Y(r[i] + film.background)]), c.accent, 1.8);

      const y1 = h * 0.56 + 62, y0 = h - 28, D = (d) => O.x + (O.w * (d - 80)) / 320, most = 0.8, M = (m) => y0 - (y0 - y1) * Math.min(1, m / most);
      p.text(say('misfit at every other thickness', '다른 두께였다면 어긋남은'), O.x, y1 - 14);
      p.line([[O.x, y0], [O.x + O.w, y0]], c.ink);
      p.text('0', O.x - 6, y0 + 4, c.soft, 'right');
      p.line(spread(160, 80, 400).map((d) => [D(d), M(film.misfit(counts, { ...sample, d }, 2))]), c.link, 1.5);
      p.dot(D(sample.d), M(film.misfit(counts, sample, 2)), c.accent, 4.5);
      [80, 160, 240, 320, 400].forEach((d) => p.text(d === 400 ? '400 Å' : String(d), D(d), y0 + 18, c.soft, d === 80 ? 'left' : d === 400 ? 'right' : 'center'));
    },
  };

  const redraw = page.figures(figures);
  $('#fit-show').addEventListener('click', () => {
    for (const [id, v] of [['fit-d', film.hidden.d], ['fit-s', film.hidden.sigma], ['fit-r', film.hidden.sld]]) $(`#${id}`).value = v;
    redraw('fit');
  });
  $('#fit-noise').addEventListener('click', () => { counts = film.scan(++seed); redraw('fit'); });
})();
