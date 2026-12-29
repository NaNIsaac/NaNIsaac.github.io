// Page behaviour: language, night colours, plate tabs, and the drawing of each plate.
(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };
  const ko = () => document.documentElement.lang === 'ko';
  const say = (en, k) => (ko() ? k : en);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Same storage keys and data-ko attributes as the rest of the site, so a choice made there holds here.
  const words = $$('[data-ko]'), labels = $$('[data-ko-label]');
  words.forEach((el) => { el.dataset.en = el.innerHTML; });
  labels.forEach((el) => { el.dataset.enLabel = el.getAttribute('aria-label'); });
  function language(lang) {
    document.documentElement.lang = lang;
    words.forEach((el) => { el.innerHTML = lang === 'ko' ? el.dataset.ko : el.dataset.en; });
    labels.forEach((el) => el.setAttribute('aria-label', lang === 'ko' ? el.dataset.koLabel : el.dataset.enLabel));
    $('#lang').textContent = lang === 'ko' ? 'EN' : '한';
    $('#lang').setAttribute('aria-label', lang === 'ko' ? 'Read in English' : '한국어로 보기');
    night();
    redraw();
  }
  function night() {
    const dark = document.body.classList.contains('dark');
    $('#theme').setAttribute('aria-pressed', dark);
    $('#theme').setAttribute('aria-label', say('Night colours', '밤 화면'));
    $('meta[name="theme-color"]').content = dark ? '#0f2427' : '#f8f3e5';
  }
  $('#lang').addEventListener('click', () => { const next = ko() ? 'en' : 'ko'; store.set('isaac-lang', next); language(next); });
  $('#theme').addEventListener('click', () => {
    const dark = document.body.classList.toggle('dark');
    store.set('isaac-theme', dark ? 'dark' : 'light');
    night();
    redraw();
  });
  $('#year').textContent = new Date().getFullYear();

  // --- drawing -----------------------------------------------------------------------------------
  const colour = (name) => getComputedStyle(document.body).getPropertyValue(name).trim();
  const palette = () => Object.fromEntries(['ink', 'soft', 'accent', 'link', 'mustard', 'rule', 'plate'].map((n) => [n, colour(`--${n}`)]));
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

  // A pen in CSS pixels on a canvas sized to the screen's own pixels.
  function sheet(canvas) {
    const ratio = devicePixelRatio || 1, w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    const g = canvas.getContext('2d'), c = palette();
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.font = '12.5px "Atlas Meta", "Atlas Meta KO", "Atlas Text", monospace';
    g.lineJoin = 'round';
    return {
      g, c, w, h,
      line(points, stroke, width = 1, dash = []) {
        g.strokeStyle = stroke; g.lineWidth = width; g.setLineDash(dash);
        g.beginPath();
        points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke(); g.setLineDash([]);
      },
      text(s, x, y, fill = c.soft, align = 'left') { g.fillStyle = fill; g.textAlign = align; g.fillText(s, x, y); },
      dot(x, y, fill, r = 4) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); },
      // values(i) in 0..1 (or -1..1 with a second colour) laid from paper to ink, one block per sample.
      image(n, value, x, y, size, plus = c.ink, minus = c.link) {
        const tile = Object.assign(document.createElement('canvas'), { width: n, height: n });
        const pen = tile.getContext('2d'), data = pen.createImageData(n, n), paper = rgb(c.plate), up = rgb(plus), down = rgb(minus);
        for (let i = 0; i < n * n; i++) {
          const v = Math.max(-1, Math.min(1, value(i))), to = v < 0 ? down : up, a = Math.abs(v);
          for (let k = 0; k < 3; k++) data.data[i * 4 + k] = paper[k] + (to[k] - paper[k]) * a;
          data.data[i * 4 + 3] = 255;
        }
        pen.putImageData(data, 0, 0);
        g.imageSmoothingEnabled = false;
        g.drawImage(tile, x, y, size, size);
        g.strokeStyle = c.rule; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
      },
    };
  }
  const input = (id) => $(`#${id}`), value = (id) => +input(id).value;
  const show = (id, text) => { $(`output[for="${id}"]`).textContent = text; input(id).setAttribute('aria-valuetext', text); };

  const plates = {
    tratt(p) {
      const { g, c, w, h } = p, t = value('tratt-t');
      show('tratt-t', say(`${t.toFixed(2)} of transit`, `통과 시간의 ${t.toFixed(2)}`));
      const L = 18, R = w - 18, front = L + (R - L) * t, period = (R - L) / (w < 480 ? 9 : 15);
      const top = 40, planes = 9, gap = 11;
      p.text(say('sound', '음파'), L, 24);
      p.line([[L + (ko() ? 34 : 44), 20], [L + 80, 20]], c.soft);
      p.line([[L + 75, 16], [L + 80, 20], [L + 75, 24]], c.soft);
      p.text(say('depth', '깊이'), R, 24, c.soft, 'right');
      for (let k = 0; k < planes; k++) {
        const y = top + 10 + k * gap, bent = [];
        for (let x = L; x <= front; x += 2) bent.push([x, y + 3.6 * Math.sin((2 * Math.PI * (front - x)) / period)]);
        bent.push([front, y]);
        p.line(bent, c.ink, 1.2);
        p.line([[front, y], [R, y]], c.rule, 1.2);
      }
      p.line([[front, top], [front, top + 8 + planes * gap + 6]], c.accent, 1.5);
      const y0 = h - 34, y1 = top + planes * gap + 44, X = (s) => L + (R - L) * s, Y = (v) => y0 - (y0 - y1) * v;
      p.line([[L, y0], [R, y0]], c.ink);
      for (let s = 0; s <= 1.001; s += 0.25) { p.line([[X(s), y0], [X(s), y0 + 4]], c.ink); p.text(String(+s.toFixed(2)), X(s), y0 + 18, c.soft, s === 0 ? 'left' : s > 0.99 ? 'right' : 'center'); }
      p.text(w < 480 ? say('intensity', '세기') : say('satellite intensity', '위성 피크 세기'), L, y1 - 8);
      [[1, c.ink, []], [2, c.accent, []], [3, c.link, [5, 4]]].forEach(([n, stroke, dash]) => {
        const all = Array.from({ length: 241 }, (_, i) => [X(i / 240), Y(atlas.satellite(n, i / 240))]);
        g.globalAlpha = 0.28; p.line(all, stroke, 1.2, dash);
        g.globalAlpha = 1; p.line(all.filter(([x]) => x <= front + 0.5), stroke, 2, dash);
        const peak = atlas.firstMaximum(n);
        p.text(`n=${n}`, X(peak) + (n === 3 ? 14 : n === 1 ? -4 : 0), y1 - 8, stroke, 'center');
        p.dot(front, Y(atlas.satellite(n, t)), stroke);
      });
    },

    phase(p) {
      const { c, w, h } = p, run = retrieval(), k = value('phase-k'), at = run.record[k];
      show('phase-k', `${k}, R ${at.R.toFixed(3)}`);
      const N = 64, gap = 20, left = 18, narrow = w < 480;
      const size = narrow ? (w - 56) / 2 : Math.min(224, (w - 250) / 2), top = narrow ? 34 : (h - size) / 2 + 6;
      const peak = Math.log1p(run.magnitude[0]);
      p.image(N, (i) => Math.log1p(run.magnitude[((((i / N) | 0) + 32) % N) * N + ((i % N) + 32) % N]) / peak, left, top, size);
      const zoom = 32;
      p.image(zoom, (i) => at.image[((((i / zoom) | 0) - 16 + N) % N) * N + (((i % zoom) - 16 + N) % N)], left + size + gap, top, size, c.accent);
      p.text(say('recorded', '기록된 무늬'), left, top - 12);
      p.text(say('recovered', '복원한 입자'), left + size + gap, top - 12);
      const G = narrow ? { x: left, w: w - 36, y1: top + size + 34, y0: h - 24 } : { x: 2 * size + 78, w: w - 2 * size - 96, y1: top, y0: top + size };
      const { y0, y1 } = G, X = (i) => G.x + (G.w * i) / 120, Y = (r) => y0 - ((y0 - y1) * (Math.log10(Math.max(r, 1e-4)) + 4)) / 4;
      p.text(say('misfit R (log)', '어긋남 R (로그)'), G.x, y1 - (narrow ? 10 : 12));
      p.line([[X(0), y0], [X(120), y0]], c.ink);
      const curve = run.record.map((r, i) => [X(i), Y(r.R)]);
      p.line(curve, c.rule, 1.4);
      p.line(curve.slice(0, k + 1), c.accent, 2);
      p.dot(X(k), Y(at.R), c.accent);
      p.text('0', X(0), y0 + 17); p.text('120', X(120), y0 + 17, c.soft, 'right');
    },

    film(p) {
      const { g, c, w, h } = p, d = value('film-d'), s = value('film-s'), narrow = w < 480;
      show('film-d', `${d} Å`); show('film-s', `${s.toFixed(1)} Å`);
      const box = narrow ? { x: 18, y: 16, w: w - 36, h: 116 } : { x: 18, y: 20, w: 168, h: h - 54 };
      const base = box.y + box.h - 34, thick = ((base - box.y - 14) * d) / 600, scale = (base - box.y - 14) / 600;
      const rand = atlas.random(3), rough = Array.from({ length: 41 }, () => (rand() + rand() + rand() - 1.5) * 2);
      const edge = (y, sigma) => rough.map((r, i) => [box.x + (box.w * i) / 40, y + r * sigma * scale * 1.6]);
      const surface = edge(base - thick, s);
      const fill = (points, bottom, step, stroke) => {
        g.save(); g.beginPath(); points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.lineTo(box.x + box.w, bottom); g.lineTo(box.x, bottom); g.closePath(); g.clip();
        for (let q = -box.h; q < box.w + box.h; q += step) p.line([[box.x + q, box.y + box.h], [box.x + q + box.h, box.y]], stroke, 1);
        g.restore();
      };
      fill(surface, base, 6, c.accent);
      g.fillStyle = c.ink; g.fillRect(box.x, base, box.w, 34);
      p.line(surface, c.ink, 1.4);
      p.text('Si', box.x + 8, base + 22, c.plate);
      const O = narrow ? { x: 46, y: 152, w: w - 64, h: h - 190 } : { x: 236, y: 20, w: w - 254, h: h - 54 };
      const qMax = 0.42, low = -8, X = (q) => O.x + (O.w * q) / qMax, Y = (v) => O.y + (O.h * -v) / -low;
      for (let e = 0; e >= low; e -= 2) { p.line([[O.x, Y(e)], [O.x + O.w, Y(e)]], c.rule, 1, e ? [1, 4] : []); p.text(e ? `1e${e}` : '1', O.x - 6, Y(e) + 4, c.soft, 'right'); }
      p.line([[O.x, O.y + O.h], [O.x + O.w, O.y + O.h]], c.ink);
      for (let q = 0; q <= 0.301; q += 0.1) p.text(q ? q.toFixed(1) : '0', X(q), O.y + O.h + 17, c.soft, 'center');
      p.text('q (1/Å)', O.x + O.w, O.y + O.h + 17, c.soft, 'right');
      const q = Array.from({ length: 560 }, (_, i) => 0.004 + ((qMax - 0.004) * i) / 559);
      const r = reflectivity(q, [{ sld: [0, 0], thickness: 0, roughness: 0 }, { sld: [45, 0], thickness: d, roughness: s }, { sld: [20.07, 0], thickness: 0, roughness: 3 }]);
      p.line(q.map((v, i) => [X(v), Y(Math.max(low, Math.log10(r[i])))]), c.accent, 1.8);
      const a = 0.2, b = a + (2 * Math.PI) / d; // one fringe period, marked at the top of the plot
      p.line([[X(a), O.y + 22], [X(a), O.y + 16], [X(b), O.y + 16], [X(b), O.y + 22]], c.ink);
      p.text(`2π/d = ${((2 * Math.PI) / d).toFixed(3)}`, X(b) + 8, O.y + 22, c.ink);
    },

    flow(p) {
      const { c, w, h } = p, delay = atlas.delays[value('flow-d')], n = 40, narrow = w < 480;
      show('flow-d', `${delay > 0 ? '+' : ''}${String(delay).replace('-', '−')} ps`);
      const on = atlas.frame(delay, n, 100, 11 + value('flow-d')), off = atlas.frame(-1, n, 100, 5);
      const size = narrow ? (w - 56) / 2 : Math.min(224, (w - 250) / 2), top = narrow ? 34 : (h - size) / 2 + 6, x = 18;
      p.text(say('laser on', '레이저 켬'), x, top - 12);
      p.image(n, (i) => Math.sqrt(on[i] / 32), x, top, size);
      p.text(say('on − off', '켬 − 끔'), x + size + 20, top - 12);
      p.image(n, (i) => (on[i] - off[i]) / 9, x + size + 20, top, size, c.accent, c.link);
      const G = narrow ? { x: 18, w: w - 36, y: top + size + 34, h: (h - top - size - 74) / 2 } : { x: 2 * size + 78, w: w - 2 * size - 96, y: 34, h: (h - 88) / 2 };
      const X = (t) => G.x + (G.w * (t + 2)) / 12;
      [[say('intensity', '세기'), (t) => atlas.pumpResponse(t).factor, 0.7, 1.05, c.accent, (v) => v.toFixed(2)],
        [say('shift (px)', '이동 (px)'), (t) => atlas.pumpResponse(t).shift, -0.15, 1.6, c.link, (v) => v.toFixed(2)]].forEach(([name, f, lo, hi, stroke, format], j) => {
        const y = G.y + j * (G.h + 22), Y = (v) => y + G.h - (G.h * (v - lo)) / (hi - lo);
        p.line([[G.x, y + G.h], [G.x + G.w, y + G.h]], c.ink);
        p.line(Array.from({ length: 121 }, (_, i) => { const t = -2 + i / 10; return [X(t), Y(f(t))]; }), stroke, 1.6);
        atlas.delays.forEach((t) => p.dot(X(t), Y(f(t)), stroke, 1.8));
        p.dot(X(delay), Y(f(delay)), stroke, 4.5);
        p.text(`${name} ${format(f(delay))}`, G.x + G.w, y + (j ? G.h - 10 : 8), stroke, 'right');
      });
      const y0 = G.y + 2 * G.h + 22;
      [0, 5, 10].forEach((t) => p.text(t === 10 ? '10 ps' : String(t), X(t), y0 + 17, c.soft, t === 10 ? 'right' : 'center'));
    },

    kit(p) {
      const { g, c, w, h } = p, energy = value('kit-e'), lambda = calc.wavelength(energy), d = calc.dCubic(5.4310, 1, 1, 1), tth = calc.twoTheta(d, lambda);
      show('kit-e', `${energy.toFixed(1)} keV`);
      const narrow = w < 480, cx = w * (narrow ? 0.36 : 0.42), cy = h - 78, arm = Math.min(w - cx - 48, (cy - 30) / Math.sin(0.9)), a = (tth * Math.PI) / 180;
      const at = (r, angle) => [cx + r * Math.cos(angle), cy - r * Math.sin(angle)];
      p.line(Array.from({ length: 61 }, (_, i) => at(arm, (i / 60) * 0.9)), c.rule);
      for (let t = 0; t <= 50; t += 10) { const r = (t * Math.PI) / 180; p.line([at(arm, r), at(arm + 6, r)], c.soft); if (t % 20 === 0) p.text(`${t}°`, ...at(arm + 14, r), c.soft); }
      p.line([[18, cy], [cx, cy]], c.accent, 2.4);
      p.line([[cx, cy], [cx + arm, cy]], c.rule, 1, [4, 4]);
      p.line([[cx, cy], at(arm - 16, a)], c.accent, 2.4);
      g.save(); g.translate(...at(arm - 8, a)); g.rotate(-a); g.fillStyle = c.ink; g.fillRect(-8, -15, 14, 30); g.fillStyle = c.mustard; g.fillRect(-8, -11, 3, 22); g.restore();
      g.save(); g.translate(cx, cy); g.rotate(-a / 2); g.fillStyle = c.link; g.fillRect(-30, 0, 60, 11); g.restore();
      p.text('Si(111)', cx, cy + 40, c.ink, 'center');
      p.text(say('X-rays', 'X선'), 18, cy - 12, c.accent);
      const facts = [`λ = ${lambda.toFixed(4)} Å`, `d = ${d.toFixed(4)} Å`, `2θ = ${tth.toFixed(3)}°`];
      facts.forEach((s, i) => p.text(s, 18, 30 + i * 21, i === 2 ? c.accent : c.ink));
    },
  };

  let seed = 5, solved = null;
  const retrieval = () => (solved ??= atlas.retrieve(createFourier(64), { seed }));
  $('#phase-new').addEventListener('click', () => { seed++; solved = null; input('phase-k').value = 120; draw('phase'); });

  function draw(name) {
    const canvas = $(`canvas[data-plate="${name}"]`);
    if (canvas.clientWidth) plates[name](sheet(canvas));
  }
  function redraw() { Object.keys(plates).forEach(draw); ripple.paint(); }
  $$('.plate input').forEach((el) => el.addEventListener('input', () => draw(el.closest('.plate').id)));

  // Without scripts every plate stands on the page one after another; with them, one at a time.
  const tabs = $$('[role="tab"]');
  document.documentElement.classList.add('js');
  function choose(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      $(`#${t.getAttribute('aria-controls')}`).hidden = !on;
    });
    if (focus) tab.focus();
    draw(tab.getAttribute('aria-controls'));
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => choose(tab));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      const next = step ? tabs[(i + step + tabs.length) % tabs.length] : e.key === 'Home' ? tabs[0] : e.key === 'End' ? tabs.at(-1) : null;
      if (next) { e.preventDefault(); choose(next, true); }
    });
  });

  // The double slit of the current home page, in ink: same solver (wave.js), no glass or glow.
  const ripple = (() => {
    const canvas = $('#ripple'), W = 160, H = 100, slit = 62;
    const sim = createWave(W, H);
    sim.setBarrier(slit, [{ y: 38, half: 3 }, { y: 62, half: 3 }], true);
    sim.sources = Array.from({ length: 30 }, (_, i) => ({ x: 16, y: 6 + 3 * i, a: 0.22 })); // a line of sources: a nearly flat wave
    const tile = Object.assign(document.createElement('canvas'), { width: W, height: H }), pen = tile.getContext('2d');
    const data = pen.createImageData(W, H);
    for (let i = 0; i < 700; i++) sim.step();
    function paint() {
      const c = palette(), paper = rgb(c.plate), up = rgb(c.ink), down = rgb(c.accent), wall = rgb(c.ink), field = sim.field;
      for (let i = 0; i < W * H; i++) {
        const v = Math.max(-1, Math.min(1, field[i] * 1.1)), to = sim.wall[i] ? wall : v > 0 ? up : down, a = sim.wall[i] ? 1 : Math.abs(v) * 0.85;
        for (let k = 0; k < 3; k++) data.data[i * 4 + k] = paper[k] + (to[k] - paper[k]) * a;
        data.data[i * 4 + 3] = 255;
      }
      pen.putImageData(data, 0, 0);
      const ratio = devicePixelRatio || 1;
      canvas.width = Math.round(canvas.clientWidth * ratio); canvas.height = Math.round(canvas.clientHeight * ratio);
      const g = canvas.getContext('2d');
      g.imageSmoothingEnabled = true;
      g.drawImage(tile, 0, 0, canvas.width, canvas.height);
    }
    let seen = false, last = 0;
    function tick(now) {
      if (!seen) return;
      if (now - last > 33) { last = now; sim.step(); sim.step(); paint(); }
      requestAnimationFrame(tick);
    }
    canvas.addEventListener('pointerdown', (e) => {
      const b = canvas.getBoundingClientRect();
      sim.burst(((e.clientX - b.left) / b.width) * W, ((e.clientY - b.top) / b.height) * H, 1.4, 3);
      if (still) { for (let i = 0; i < 60; i++) sim.step(); paint(); }
    });
    if (!still && 'IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { const start = e.isIntersecting && !seen; seen = e.isIntersecting; if (start) requestAnimationFrame(tick); }).observe(canvas);
    }
    return { paint };
  })();

  let wait;
  addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(redraw, 120); });
  choose(tabs.find((t) => `#${t.getAttribute('aria-controls')}` === location.hash) ?? tabs[0]);
  language(store.get('isaac-lang') === 'ko' ? 'ko' : 'en');
  document.fonts.ready.then(redraw);
})();
