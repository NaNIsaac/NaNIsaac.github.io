// Run: node tests/design.test.cjs
// The design shared by the atlas pages: the layout, the numbers behind the plates, the pixel laboratory, the
// readability of the colours, and whether the fonts hold every character the pages use.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createFourier } = require('../fourier.js');
const { atlas } = require('../atlas/physics.js');
const { room } = require('../atlas/room.js');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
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

// Phase retrieval: the estimate ends as the particle, up to the whole-pixel shift the intensity cannot fix.
const N = 64, { record, object } = atlas.retrieve(createFourier(N));
assert.equal(record.length, 121);
assert.ok(record[0].R > 0.3, `a random start does not fit: ${record[0].R}`);
assert.ok(record.at(-1).R < 0.02, `the last estimate fits: ${record.at(-1).R}`);
const worstPixel = (dx, dy) => {
  let worst = 0;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) worst = Math.max(worst, Math.abs(object[y * N + x] - record.at(-1).image[((y + dy + N) % N) * N + ((x + dx + N) % N)]));
  return worst;
};
const shifts = [-2, -1, 0, 1, 2];
assert.ok(Math.min(...shifts.flatMap((dx) => shifts.map((dy) => worstPixel(dx, dy)))) < 0.15, 'and it is the particle');

// The pixel laboratory: the numbers of lab.json, sheets of the right size, and the rules of what follows what.
const lab = JSON.parse(read('atlas/lab/lab.json'));
assert.deepEqual(room.frame, [lab.frame.width, lab.frame.height]);
assert.deepEqual(room.states, Object.fromEntries(Object.entries(lab.states).map(([k, { frames, ms }]) => [k, { frames, ms }])));
for (const { frames, day, night } of Object.values(lab.states)) for (const file of [day, night]) {
  const png = fs.readFileSync(path.join(root, 'atlas/lab', file));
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

// Nothing the design loads comes from another site, and what the styles name exists.
const design = fs.readdirSync(path.join(root, 'atlas')).filter((f) => /\.(css|js)$/.test(f));
for (const file of design) assert.doesNotMatch(read(`atlas/${file}`), /url\(["']?https?:|fetch\(|import\(/, `${file}: an outside file`);
for (const m of design.filter((f) => f.endsWith('.css')).map((f) => read(`atlas/${f}`)).join('').matchAll(/url\(([^)]+)\)/g)) assert.ok(fs.existsSync(path.join(root, 'atlas', m[1])), `missing ${m[1]}`);

// Text is readable on the paper and on the plates, by day and by night.
const style = read('atlas/atlas.css');
const luminance = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
for (const block of [style.match(/:root \{([\s\S]*?)\n\}/)[1], style.match(/\n\.dark \{([\s\S]*?)\n\}/)[1]]) {
  const c = Object.fromEntries([...block.matchAll(/--(\w+): (#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));
  for (const name of ['ink', 'soft', 'accent', 'link']) for (const under of ['paper', 'plate']) assert.ok(contrast(c[name], c[under]) >= 4.5, `${name} on ${under}: ${contrast(c[name], c[under]).toFixed(2)}`);
}

// Every page that uses the layout, with the scripts beside it: the fonts hold its characters.
const layout = read('_layouts/atlas.html');
const pages = fs.readdirSync(root, { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => f.endsWith('.html') && !/^(node_modules|_site|study)\//.test(f)).filter((f) => /^---\r?\n(?:.*\r?\n)*?layout: atlas\r?\n/.test(read(f)));
const beside = pages.filter((f) => f.includes('/')).flatMap((f) => fs.readdirSync(path.join(root, path.dirname(f))).filter((s) => s.endsWith('.js')).map((s) => `${path.dirname(f)}/${s}`));
const coverage = JSON.parse(read('atlas/fonts/coverage.json'));
const held = Object.fromEntries(Object.entries(coverage).map(([k, v]) => [k, new Set(v)]));
const isHangul = (ch) => /[\u1100-\u11ff\u3000-\u318f\uac00-\ud7a3]/.test(ch);
for (const file of ['_layouts/atlas.html', ...design.filter((f) => f.endsWith('.js')).map((f) => `atlas/${f}`), ...pages, ...beside]) {
  const lost = [...new Set(read(file))].filter((ch) => ch >= ' ' && (isHangul(ch) ? ['display-ko', 'text-ko', 'meta-ko'] : ['text']).some((face) => !held[face].has(ch)));
  assert.deepEqual(lost, [], `${file}: not in the fonts, run scripts/build-fonts.py`);
}

// The layout: both languages, one menu with the page's own section marked, no outside file.
for (const [href, en, ko] of [['/research/', 'Research', '연구'], ['/software/', 'Software', '소프트웨어'], ['/playground/', 'Playground', '체험'], ['/notes/', 'Notes', '노트'], ['/about/', 'About', '소개']]) {
  assert.ok(layout.includes(`<a href="${href}"{% if page.section == "${href.slice(1, -1)}" %} aria-current="page"{% endif %} data-ko="${ko}">${en}</a>`), `menu: ${en}`);
}
assert.ok(layout.includes('<link rel="canonical" href="{{ page.url | absolute_url }}">'), 'canonical');
assert.doesNotMatch(layout, /<(?:script|link|img|source)\b[^>]*(?:src|href)="https?:/, 'an outside file in the layout');

console.log(`design: ok (${pages.length} pages use the layout, ${held.text.size} Latin and ${held['text-ko'].size} Korean characters)`);
