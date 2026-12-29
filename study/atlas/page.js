// What every page of the study shares: language, night colours, and a pen for drawing figures.
const page = (() => {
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
  const words = $$('[data-ko]'), labels = $$('[data-ko-label]'), pictures = $$('[data-ko-alt]');
  words.forEach((el) => { el.dataset.en = el.innerHTML; });
  labels.forEach((el) => { el.dataset.enLabel = el.getAttribute('aria-label'); });
  pictures.forEach((el) => { el.dataset.enAlt = el.alt; });
  function language(lang) {
    document.documentElement.lang = lang;
    words.forEach((el) => { el.innerHTML = lang === 'ko' ? el.dataset.ko : el.dataset.en; });
    labels.forEach((el) => el.setAttribute('aria-label', lang === 'ko' ? el.dataset.koLabel : el.dataset.enLabel));
    pictures.forEach((el) => { el.alt = lang === 'ko' ? el.dataset.koAlt : el.dataset.enAlt; });
    $('#lang').textContent = lang === 'ko' ? 'EN' : '한';
    $('#lang').setAttribute('aria-label', lang === 'ko' ? 'Read in English' : '한국어로 보기');
    night();
    later.forEach((f) => f());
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
    later.forEach((f) => f());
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

  const later = []; // redraws, run after a change of language, colours, size or fonts
  let wait;
  addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => later.forEach((f) => f()), 120); });
  function start(redraw) {
    later.push(redraw);
    language(store.get('isaac-lang') === 'ko' ? 'ko' : 'en');
    document.fonts.ready.then(redraw);
  }
  // Draws each canvas[data-figure] with the function of that name, again at most once a frame while its controls move.
  function figures(all) {
    const canvases = $$('canvas[data-figure]'), waiting = new Set();
    const draw = (canvas) => all[canvas.dataset.figure](sheet(canvas));
    const soon = (canvas) => {
      if (waiting.has(canvas)) return;
      waiting.add(canvas);
      requestAnimationFrame(() => { waiting.delete(canvas); draw(canvas); });
    };
    canvases.forEach((canvas) => $$('input', canvas.closest('figure') ?? canvas).forEach((el) => el.addEventListener('input', () => soon(canvas))));
    start(() => canvases.forEach(draw));
    return (name) => soon($(`canvas[data-figure="${name}"]`));
  }
  if (!$('canvas')) start(() => {});
  return { $, $$, ko, say, still, palette, rgb, sheet, input, value, show, start, figures };
})();
