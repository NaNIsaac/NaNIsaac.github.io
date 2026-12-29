// The three figures of the TraTT chapter.
(() => {
  const { $, $$, say, sheet, input, value, show, start } = page;
  const crystal = { S: 3, alpha: 3, alphaAc: 60 };
  const sample = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

  const figures = {
    picture(p) {
      const { g, c, w, h } = p, t = value('picture-t'), narrow = w < 560;
      show('picture-t', say(`${t.toFixed(2)} of transit`, `통과 시간의 ${t.toFixed(2)}`));
      const L = narrow ? 30 : 96, R = w - (narrow ? 34 : 96), X = (z) => L + (R - L) * z, front = X(t);
      const top = 40, planes = 9, gap = 13, foot = top + (planes - 1) * gap, wave = (R - L) / (narrow ? 8 : 14);
      p.line([[L, top - 10], [L, foot + 10]], c.ink); p.line([[R, top - 10], [R, foot + 10]], c.ink);
      for (let k = 0; k < planes; k++) {
        const y = top + k * gap;
        p.line([...sample(240, (u) => [L + (front - L) * u, y + 4 * Math.sin((2 * Math.PI * (front - L) * (1 - u)) / wave)]), [front, y]], c.ink, 1.2);
        p.line([[front, y], [R, y]], c.rule, 1.2);
      }
      const middle = top + ((planes - 1) / 2) * gap, arrow = (from, to, width = 2) => {
        p.line([from, to], c.accent, width);
        const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
        p.line([[to[0] - 8 * Math.cos(a - 0.45), to[1] - 8 * Math.sin(a - 0.45)], to, [to[0] - 8 * Math.cos(a + 0.45), to[1] - 8 * Math.sin(a + 0.45)]], c.accent, width);
      };
      arrow([4, middle - (narrow ? 6 : 16)], [L - 6, middle]);
      arrow([R + 6, middle + 4], [w - 4, middle + (narrow ? 12 : 26)]);
      arrow([R + 6, middle - 4], [w - 4, middle - (narrow ? 12 : 26)]);
      p.text(say('X-rays', 'X선'), 4, top - 18, c.accent);
      if (!narrow) { p.text(say('diffracted', '회절'), w - 4, middle - 38, c.accent, 'right'); p.text(say('direct', '직진'), w - 4, middle + 46, c.accent, 'right'); }
      const y0 = h - 34, y1 = foot + 52, Y = (v) => y0 - (y0 - y1) * v;
      [[top - 10, foot + 14], [y1 - 4, y0]].forEach(([from, to]) => p.line([[front, from], [front, to]], c.link, 1.4, [5, 4]));
      p.text(say('sound front', '음파의 파면'), front + (t > 0.7 ? -8 : 8), top - 18, c.link, t > 0.7 ? 'right' : 'left');
      p.line([[L, y0], [R, y0]], c.ink);
      p.line([[L, y1], [R, y1]], c.rule, 1, [1, 4]);
      p.text('1', L - 8, y1 + 4, c.soft, 'right'); p.text('0', L - 8, y0 + 4, c.soft, 'right');
      const inside = tratt.inside(2, t, crystal), every = Math.max(1, Math.floor(inside.length / 900));
      p.line(inside.filter((_, i) => i % every === 0 || i === inside.length - 1).map(([z, v]) => [X(z), Y(v)]), c.accent, 1.8);
      p.text(say('diffracted beam inside, satellite 2', '결정 속 회절 빔, 2차 위성 피크'), L, y1 - 12);
      p.text(say('entrance', '입구'), L, y0 + 20); p.text(say('depth', '깊이'), (L + R) / 2, y0 + 20, c.soft, 'center'); p.text(say('exit', '출구'), R, y0 + 20, c.soft, 'right');
      g.textAlign = 'left';
    },

    curve(p) {
      const { c, w, h } = p, t = value('curve-t'), S = value('curve-s'), narrow = w < 560, now = { ...crystal, S, fine: 18 };
      show('curve-t', say(`${t.toFixed(2)} of transit`, `통과 시간의 ${t.toFixed(2)}`)); show('curve-s', S.toFixed(2));
      const L = 34, R = w - 18, reach = 3.5, X = (x) => L + ((R - L) * (x + reach)) / (2 * reach);
      const top = 34, mid = Math.round(h * 0.47), Y = (v) => mid - (mid - top) * v;
      const count = narrow ? 900 : 1400;
      p.line([[L, top], [R, top]], c.rule, 1, [1, 4]);
      p.text('1', L - 8, top + 4, c.soft, 'right'); p.text('0', L - 8, mid + 4, c.soft, 'right');
      p.line(sample(count, (u) => { const x = reach * (2 * u - 1); return [X(x), Y(tratt.intensity(x, t, now))]; }), c.ink, 1.3);
      p.line([[L, mid], [R, mid]], c.ink);
      for (let n = -3; n <= 3; n++) p.text(n < 0 ? `−${-n}` : String(n), X(n), mid + 18, [c.soft, c.link, c.accent, c.ink][Math.abs(n)], 'center');
      p.text(say('rocking curve', 'rocking curve'), L, top - 14);
      p.text(say('satellite', '위성 피크'), R, top - 14, c.soft, 'right');

      const y0 = h - 30, y1 = mid + 66, V = (v) => y0 - (y0 - y1) * v, T = (s) => L + (R - L) * s;
      p.line([[L, y1], [R, y1]], c.rule, 1, [1, 4]);
      p.text('1', L - 8, y1 + 4, c.soft, 'right'); p.text('0', L - 8, y0 + 4, c.soft, 'right');
      p.line([[L, y0], [R, y0]], c.ink);
      [0, 0.25, 0.5, 0.75, 1].forEach((s) => p.text(String(s), T(s), y0 + 18, c.soft, s === 0 ? 'left' : s === 1 ? 'right' : 'center'));
      p.line([[T(t), y1 - 6], [T(t), y0]], c.soft, 1);
      let x = L;
      p.text(say('centre of', '중심 세기'), x, y1 - 16); x += p.g.measureText(say('centre of', '중심 세기')).width + 14;
      const times = sample(narrow ? 24 : 40, (s) => s);
      [[1, c.link], [2, c.accent], [3, c.mustard]].forEach(([n, stroke]) => {
        p.line(sample(200, (s) => [T(s), V(atlas.satellite(n, s, S))]), stroke, 1.5);
        tratt.atTimes(n, times, { ...crystal, S, fine: 20 }).forEach((v, i) => p.dot(T(times[i]), V(v), stroke, 2.3));
        const label = `n=${n}`; p.text(label, x, y1 - 16, n === 3 ? c.ink : stroke); p.dot(x + p.g.measureText(label).width + 8, y1 - 20, stroke, 3); x += p.g.measureText(label).width + 26;
      });
      p.text(say('time', '시간'), R, y1 - 16, c.soft, 'right');
    },

    ramp(p) {
      const { c, w, h } = p, S = value('ramp-s'), rise = value('ramp-r'), end = rise + 1.5;
      show('ramp-s', S.toFixed(2)); show('ramp-r', say(`${rise.toFixed(2)} transits`, `통과 시간의 ${rise.toFixed(2)}배`));
      const L = 34, R = w - 18, T = (t) => L + ((R - L) * t) / end;
      const a0 = 86, a1 = 38, y1 = 132, y0 = h - 32, Y = (v) => y0 - (y0 - y1) * v;
      p.text(say('sound', '음파'), L, 22);
      p.line([[T(0), a0], [T(rise), a1], [T(end), a1]], c.link, 2);
      p.line([[L, a0], [R, a0]], c.rule);
      p.text(`S = ${S.toFixed(2)}`, R, 22, c.link, 'right');
      p.line([[L, y0], [R, y0]], c.ink); p.line([[L, y1], [R, y1]], c.rule, 1, [1, 4]);
      p.text('1', L - 8, y1 + 4, c.soft, 'right'); p.text('0', L - 8, y0 + 4, c.soft, 'right');
      const trace = sample(300, (u) => [u * end, tratt.ramp(u * end, S, rise)]), final = trace.at(-1)[1], [when, peak] = trace.reduce((a, b) => (b[1] > a[1] ? b : a));
      p.line([[L, Y(final)], [R, Y(final)]], c.soft, 1, [5, 4]);
      p.line(trace.map(([t, v]) => [T(t), Y(v)]), c.accent, 2);
      p.dot(T(when), Y(peak), c.accent, 4);
      p.text(say('satellite 1', '1차 위성 피크'), L, y1 - 14);
      p.text(say(`highest ${peak.toFixed(2)}, final ${final.toFixed(2)}`, `최고 ${peak.toFixed(2)}, 최종 ${final.toFixed(2)}`), R, y1 - 14, c.accent, 'right');
      const step = end > 3 ? 1 : 0.5;
      for (let t = 0; t <= end + 1e-9; t += step) p.text(String(t), T(t), y0 + 19, c.soft, t === 0 ? 'left' : t > end - 0.15 ? 'right' : 'center');
    },
  };

  const draw = (name) => figures[name](sheet($(`canvas[data-figure="${name}"]`)));
  const waiting = new Set();
  $$('.chapter input').forEach((el) => el.addEventListener('input', () => {
    const name = $('canvas', el.closest('figure')).dataset.figure;
    if (waiting.has(name)) return;
    waiting.add(name);
    requestAnimationFrame(() => { waiting.delete(name); draw(name); });
  }));
  start(() => Object.keys(figures).forEach(draw));
})();
