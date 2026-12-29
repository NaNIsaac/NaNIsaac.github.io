// Run: node tests/atlas.test.cjs
// The study page's plates: numbers against what the site and the projects state, and the page's own rules.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { atlas } = require('../study/atlas/physics.js');
const { createFourier } = require('../fourier.js');
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} is not ${b}`);

near(atlas.bessel(0, 0), 1, 1e-12, 'J0(0)');
near(atlas.bessel(1, 3), 0.3390589585, 1e-9, 'J1(3)');
near(atlas.bessel(2, 3), 0.4860912606, 1e-9, 'J2(3)');
// The home page's caption: satellites 2, 1 and 3 first peak at 0.34, 0.49 and 0.54 of the transit time.
near(atlas.firstMaximum(2), 0.34, 0.005, 'satellite 2');
near(atlas.firstMaximum(1), 0.49, 0.005, 'satellite 1');
near(atlas.firstMaximum(3), 0.54, 0.005, 'satellite 3');
near(atlas.satellite(1, atlas.firstMaximum(1)), 1, 1e-12, 'first maximum');

assert.deepEqual(atlas.pumpResponse(-1), { factor: 1, shift: 0 });
near(atlas.pumpResponse(10).factor, 0.7503, 1e-3, 'pump factor at 10 ps');
near(atlas.pumpResponse(10).shift, 1.4465, 1e-3, 'pump shift at 10 ps');
const centre = (f, s = 40) => { let m = 0, x = 0; f.forEach((v, i) => { m += v; x += v * (i % s); }); return x / m - (s - 1) / 2; };
near(centre(atlas.frame(10)) - centre(atlas.frame(-1)), 1.4465, 0.1, 'shift read back from the frames');

const { record, object } = atlas.retrieve(createFourier(64));
assert.equal(record.length, 121);
assert.ok(record[0].R > 0.3, `a random start does not fit: ${record[0].R}`);
assert.ok(record.at(-1).R < 0.02, `the last estimate fits: ${record.at(-1).R}`);
// Intensity does not fix where the particle sits, so compare at the best whole-pixel shift the support allows.
const N = 64;
let best = { worst: Infinity };
for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
  let worst = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) worst = Math.max(worst, Math.abs(object[y * N + x] - record.at(-1).image[((y + dy + N) % N) * N + ((x + dx + N) % N)]));
  if (worst < best.worst) best = { worst, dx, dy };
}
assert.ok(best.worst < 0.15, `and it is the particle: ${JSON.stringify(best)}`);
console.log(`atlas physics: ok (R ${record[0].R.toFixed(2)} to ${record.at(-1).R.toFixed(4)}, worst pixel ${best.worst.toFixed(3)} at shift ${best.dx}, ${best.dy})`);

// Every page: the languages point to the same places, nothing is fetched from elsewhere, the plan's colours are readable.
const root = path.join(__dirname, '..', 'study', 'atlas');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const hrefs = (s) => [...s.replaceAll('&quot;', '"').matchAll(/href="([^"]+)"/g)].map((m) => m[1]).sort();
let pairs = 0;
const files = fs.readdirSync(root, { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.html')).sort();
assert.deepEqual(files, ['404.html', 'about/index.html', 'index.html', 'notes/index.html', 'playground/index.html', 'research/index.html', 'research/phase/index.html', 'research/tratt/index.html', 'research/xrr/index.html', 'software/index.html']);
const shell = (page, tag, up) => page.match(new RegExp(`  <${tag}[ >][\\s\\S]*?</${tag}>`))[0].replaceAll(`"${up}`, '"').replace(' aria-current="page"', '').replace('href="#top"', 'href=""');
for (const file of files) {
  const page = read(file), here = path.dirname(path.join(root, file)), up = '../'.repeat(file.split('/').length - 1);
  assert.equal(shell(page, 'header', up), shell(read('index.html'), 'header', ''), `${file}: another masthead`);
  assert.equal(shell(page, 'footer', up), shell(read('index.html'), 'footer', ''), `${file}: another footer`);
  if (file.includes('/')) assert.equal((page.match(/aria-current="page"/g) ?? []).length, 1, `${file}: no current page in the menu`);
  for (const m of page.matchAll(/<(img|video)\b[^>]*>/g)) assert.match(m[0], m[1] === 'img' ? / alt="[^"]+" data-ko-alt="[^"]+"/ : / aria-label="[^"]+" data-ko-label="[^"]+"/, `${file}: a picture without its text`);
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${file}: duplicate id`);
  for (const m of page.matchAll(/<(\w+)\b[^>]*?\sdata-ko="([^"]*)"[^>]*>([\s\S]*?)<\/\1>/g)) {
    assert.ok(m[2].trim(), `${file}: empty Korean text`);
    if (m[2].includes('href=')) assert.deepEqual(hrefs(m[2]), hrefs(m[3]), `${file}: links differ: ${m[2].slice(0, 40)}`);
    pairs++;
  }
  for (const m of page.matchAll(/<canvas\b[^>]*>/g)) assert.match(m[0], /aria-label="[^"]+" data-ko-label="[^"]+"/, `${file}: a figure without its text`);
  assert.doesNotMatch(page, /<(?:script|link|img|source)\b[^>]*(?:src|href)="https?:/, `${file}: an outside file`);
  for (const m of page.matchAll(/(?:src|href)="((?!https?:|mailto:|#)[^"#]+)(?:#([\w-]+))?"/g)) {
    if (/notes\/(2026|feed\.xml)/.test(m[1])) continue; // made by Jekyll
    const target = path.join(here, m[1]);
    assert.ok(fs.existsSync(target), `${file}: missing ${m[1]}`);
    if (m[2]) assert.ok(fs.readFileSync(path.join(target, 'index.html'), 'utf8').includes(`id="${m[2]}"`), `${file}: no #${m[2]} in ${m[1]}`);
  }
}
assert.ok(pairs > 330, `only ${pairs} bilingual strings`);
const style = read('atlas.css');
assert.doesNotMatch(style + ['chapter.css', 'pages.css', 'page.js', 'atlas.js', 'room.js', 'thumbs.js', ...['tratt', 'phase', 'xrr'].map((c) => `research/${c}/chapter.js`)].map(read).join(''), /url\(["']?https?:|fetch\(|import\(/, 'an outside file in a style or script');

// The notes page lists every note, newest first; each chapter has its seven parts and the table of its sources.
const posts = fs.readdirSync(path.join(__dirname, '..', '_posts')).sort().reverse();
assert.deepEqual([...read('notes/index.html').matchAll(/<h3><a href="[^"]*notes\/(\d+)\/(\d+)\/([^"/]+)\/">/g)].map((m) => `${m[1]}-${m[2]}-${m[3]}`), posts.map((f) => `${f.slice(0, 7)}-${f.slice(11, -3)}`));
for (const chapter of ['tratt', 'phase', 'xrr']) {
  assert.deepEqual([...read(`research/${chapter}/index.html`).matchAll(/<h2 id="([^"]+)"><i>(\d)<\/i>/g)].map((m) => m[2] + m[1]), ['1question', '2picture', '3figure', '4approach', '5results', '6open', '7resources'], chapter);
  assert.ok(read(`research/${chapter}/sources.md`).includes('| 6 |'), `${chapter}: sources`);
}

// The pixel laboratory: the same numbers as tratt's lab.json, and the rules of what follows what.
const { room } = require('../study/atlas/room.js');
const lab = JSON.parse(read('lab/lab.json'));
assert.deepEqual(room.frame, [lab.frame.width, lab.frame.height]);
assert.deepEqual(room.states, Object.fromEntries(Object.entries(lab.states).map(([k, { frames, ms }]) => [k, { frames, ms }])));
for (const { frames, day, night } of Object.values(lab.states)) for (const file of [day, night]) {
  const png = fs.readFileSync(path.join(root, 'lab', file));
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [240 * frames, 180], file);
}
// Plays the room for `seconds` and lists the states it passes through.
const play = (seconds, { night, idleFrom = 0, rest = 'type', state = rest }) => {
  const seen = [state];
  for (let t = 0, frame = 0, since = 0; t < seconds * 1000;) {
    t += room.states[state].ms;
    const [to, at] = room.next(state, frame, { night, idle: t - idleFrom, lasted: t - since, rest });
    if (to !== state) { seen.push(to); since = t; }
    [state, frame] = [to, at];
  }
  return seen.join(' ');
};
assert.equal(play(50, { night: false }), 'type coffee type');
assert.equal(play(600, { night: false }).includes('sleep'), false, 'nobody sleeps by day');
assert.equal(play(200, { night: true }), 'type coffee type coffee type sleep');
assert.equal(play(30, { night: true, idleFrom: 1e9, state: 'sleep' }), 'sleep type', 'a visitor wakes the room');
assert.equal(play(5, { night: true, state: 'turn' }), 'turn type');
assert.equal(play(60, { night: false, rest: 'sleep' }), 'sleep', 'a page can say what the person does');
assert.equal(play(5, { night: false, rest: 'sleep', state: 'turn' }), 'turn sleep');
for (const rest of room.standing) assert.equal(play(600, { night: true, rest }), rest, `${rest}: nobody jumps to the chair`);
for (const rest of ['debug', 'write']) assert.equal(play(200, { night: true, rest }), `${rest} coffee ${rest} coffee ${rest} sleep`);
for (const [width, ratio, pixels] of [[488, 1, 2], [342, 2, 2], [354, 3, 4], [488, 1.25, 2], [200, 1, 1]]) assert.equal(room.scale(width, ratio) * ratio, pixels);

const luminance = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
for (const block of [style.match(/:root \{([\s\S]*?)\n\}/)[1], style.match(/\n\.dark \{([\s\S]*?)\n\}/)[1]]) {
  const c = Object.fromEntries([...block.matchAll(/--(\w+): (#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
  for (const name of ['ink', 'soft', 'accent', 'link']) for (const under of ['paper', 'plate']) assert.ok(contrast(c[name], c[under]) >= 4.5, `${name} on ${under}: ${contrast(c[name], c[under]).toFixed(2)}`);
}
console.log(`atlas pages: ok (${pairs} bilingual strings)`);
