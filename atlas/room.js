// The pixel laboratory in Fig. 1 and at the head of other pages. The drawings and their rates are described in lab/lab.json; the numbers are
// repeated here to save a request, and tests/design.test.cjs keeps the two equal.
const room = {
  frame: [240, 180],
  states: { type: { frames: 8, ms: 125 }, coffee: { frames: 10, ms: 250 }, sleep: { frames: 4, ms: 600 }, turn: { frames: 8, ms: 180 },
    operate: { frames: 8, ms: 200 }, debug: { frames: 12, ms: 200 }, write: { frames: 12, ms: 180 }, broken: { frames: 8, ms: 160 } },
  standing: ['operate', 'broken'], // away from the desk, where coffee, sleep and turn are drawn, so nothing else follows
  coffeeAfter: 40_000, // typing without a break
  sleepAfter: 90_000, // nobody has touched the page, and it is night

  // What comes after the frame on show. `lasted` is the time in this state, `idle` the time since the last visitor input,
  // `rest` what the person does on this page when nothing happens: data-rest on the button, any state listed above.
  next(state, frame, { night, idle, lasted, rest = 'type' }) {
    const last = frame + 1 >= room.states[state].frames, on = [state, last ? 0 : frame + 1];
    if (room.standing.includes(rest)) return on;
    if (state === 'turn' || (state === 'coffee' && rest !== 'coffee')) return last ? [rest, 0] : on;
    if (state === 'sleep') return rest === 'sleep' || (night && idle >= room.sleepAfter) ? on : [rest, 0];
    if (night && idle >= room.sleepAfter) return ['sleep', 0];
    return last && lasted >= room.coffeeAfter ? ['coffee', 0] : on;
  },

  // The largest size at which every pixel of the drawing covers a whole number of screen pixels.
  scale: (width, ratio) => Math.max(1, Math.floor((width * ratio) / room.frame[0])) / ratio,
};

if (typeof document === 'object') (() => {
  const el = page.$('#room'), box = el.parentElement;
  const night = () => document.body.classList.contains('dark');
  const rest = el.dataset.rest ?? 'type', folder = new URL('lab/', document.currentScript.src).href;
  const sheets = {}; // drawings that are ready to show
  const load = (name) => {
    if (sheets[name]) return sheets[name];
    const img = new Image();
    img.src = `${folder}${name}.png`;
    return (sheets[name] = img.decode().then(() => true, () => { delete sheets[name]; return false; }));
  };

  let state = rest, frame = 0, since = performance.now(), touched = since, timer, seen = !('IntersectionObserver' in window), asked = 0;
  // The old drawing stays until the new one is ready, so a change never shows an empty room.
  async function set(to, at = 0) {
    const ask = ++asked, name = `${to}-${night() ? 'night' : 'day'}`;
    if (!(await load(name)) || ask !== asked) return;
    if (to !== state) since = performance.now();
    [state, frame] = [to, at];
    el.dataset.state = state;
    el.style.backgroundImage = `url(${folder}${name}.png)`;
    el.style.backgroundPositionX = `calc(var(--room) * ${-frame})`;
  }
  async function tick() {
    const now = performance.now();
    await set(...room.next(state, frame, { night: night(), idle: now - touched, lasted: now - since, rest }));
    run();
  }
  function run() {
    clearTimeout(timer);
    if (!page.still && seen && !document.hidden) timer = setTimeout(tick, room.states[state].ms);
  }

  const fit = () => el.style.setProperty('--room', `${room.frame[0] * room.scale(box.clientWidth, devicePixelRatio || 1)}px`);
  fit();
  addEventListener('resize', fit);
  page.$('#theme').addEventListener('click', async () => { clearTimeout(timer); await set(state, frame); run(); });
  if (page.still || room.standing.includes(rest)) el.disabled = true;
  if (page.still) { set(rest); return; }

  for (const type of ['pointermove', 'pointerdown', 'keydown', 'scroll']) addEventListener(type, () => { touched = performance.now(); }, { passive: true });
  el.addEventListener('click', async () => { clearTimeout(timer); if (state !== 'turn') await set('turn'); run(); });
  el.addEventListener('pointerenter', () => load(`turn-${night() ? 'night' : 'day'}`));
  document.addEventListener('visibilitychange', run);
  set(rest).then(run);
  if (!seen) new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(el);
})();

if (typeof module === 'object') module.exports = { room };
