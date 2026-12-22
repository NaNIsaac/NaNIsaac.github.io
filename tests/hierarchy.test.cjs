// Run: node tests/hierarchy.test.cjs
// Guard the home page's order and all calculator IDs used by tools.js.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const home = read('index.html');
const tools = read('tools/index.html');
const style = read('style.css');

function uniqueIds(html, label) {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, label + ': duplicate id');
  return new Set(ids);
}

const homeIds = uniqueIds(home, 'home');
const toolIds = uniqueIds(tools, 'tools');

// The home page introduces a person: name and first-person sentences first, then the sections in this order.
const order = ['id="name"', 'id="research"', 'id="tratt"', 'id="phase"', 'id="measure"', 'id="work"', 'id="talks"', 'id="notes"', 'id="code"', 'id="contact"'];
const at = order.map((s) => home.indexOf(s));
at.forEach((i, n) => assert.ok(i > 0, 'missing ' + order[n]));
assert.deepEqual([...at].sort((a, b) => a - b), at, 'home sections out of order');
const intro = home.slice(home.indexOf('<section class="intro"'), home.indexOf('id="research"'));
assert.match(intro, /<h1 id="name" data-ko="용이삭">Isaac Yong<\/h1>/, 'the first heading is the name');
assert.match(intro, />I'm a /, 'the introduction is in the first person');
for (const target of ['notes/', 'lab/', 'tools/']) assert.ok(intro.includes('href="' + target + '"'), 'intro links to ' + target);

// The wave simulation stays on the home page as a figure with its controls, not as a hero.
assert.ok(intro.includes('id="wave"') && intro.includes('id="pause"') && intro.includes('id="hint"'), 'live wave and controls preserved');
assert.ok(intro.indexOf('class="intro-text"') < intro.indexOf('class="intro-figure"'), 'text precedes the wave');
assert.ok(intro.includes('href="notes/2026/10/how-the-hero-wave-works/"'), 'wave caption links to its note');

// Product-page devices are gone.
for (const gone of ['home-directory', 'case-takeaway', 'case-kicker', 'research-kicker', 'class="button"', 'hero-stage']) {
  assert.ok(!home.includes(gone), 'removed from home: ' + gone);
}
assert.ok(!style.includes('.home-directory') && !style.includes('.case-takeaway') && !style.includes('.hero-stage'), 'their styles are gone too');

// Each research project keeps its honest status line and a figure from a real run of the code.
for (const id of ['tratt', 'phase', 'measure']) {
  const start = home.indexOf('id="' + id + '"');
  const section = home.slice(start, home.indexOf('</article>', start));
  assert.ok(section.includes('class="fineprint"'), 'status line missing in ' + id);
  assert.ok(section.includes('<video class="fit-video"'), 'figure missing in ' + id);
}
for (const id of ['research', 'work', 'talks', 'notes', 'notes-list', 'gh-list', 'contact']) assert.ok(homeIds.has(id), 'destination exists: ' + id);
for (const line of ['not journal papers', 'does not mean they were merged']) assert.ok(home.includes(line), 'fine print kept: ' + line);

for (const id of ['quick-tools', 'geometry', 'sample-beam']) {
  assert.ok(toolIds.has(id), 'workbench category exists: ' + id);
}
assert.ok(tools.indexOf('id="peak-shift"') < tools.indexOf('id="shannon-sampling"'));
assert.ok(tools.indexOf('id="shannon-sampling"') < tools.indexOf('id="momentum-transfer"'));
const original = [
  'e-kev', 'e-ang', 'ps-old-e', 'ps-target-e', 'ps-old-tth', 'ps-out',
  'sh-sdd', 'sh-size', 'sh-pixel', 'sh-out', 'b-tth', 'b-q', 'b-d', 'b-out',
  'f-h', 'f-a', 'f-s', 'f-out', 'f-fig', 'a-t', 'a-l', 'a-out',
  's-tth', 's-w', 's-k', 's-out', 'l-a', 'l-b', 'l-c', 'l-h', 'l-k',
  'l-l', 'l-out', 'l-systems', 'l-centrings', 'l-peaks', 'share',
];
for (const id of original) assert.ok(toolIds.has(id), 'calculator hook missing: ' + id);
assert.equal((tools.match(/<section class="tool(?: tool-wide)?"/g) || []).length, 7);
assert.ok(style.includes('.workbench-featured'));
assert.ok(style.includes('.tools #quick-tools .tool-grid { grid-template-columns: 1fr;'), 'phone calculators use readable single column');
assert.ok(style.includes('.tools .beam { position: relative;'), 'mobile beam panel does not cover results');

console.log('hierarchy: ok');
