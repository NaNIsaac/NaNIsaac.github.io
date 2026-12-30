// Run: node tests/pages.test.cjs
// The pages of the atlas layout: both languages point to the same places, every picture has its text in both,
// links lead somewhere, and each research chapter has its seven parts and the table of its sources.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const pages = ['about', 'playground', 'research', 'research/phase', 'research/tratt', 'research/xrr', 'software'];
const hrefs = (s) => [...s.replaceAll('&quot;', '"').matchAll(/href="([^"]+)"/g)].map((m) => m[1]).sort();
const front = (s, key) => s.match(new RegExp(`^${key}: (.*)$`, 'm'))?.[1];

let pairs = 0;
for (const name of pages) {
  const page = read(`${name}/index.html`);
  assert.equal(front(page, 'layout'), 'atlas', name);
  assert.equal(front(page, 'section'), name.split('/')[0], `${name}: section`);
  const description = front(page, 'description');
  assert.ok(description.length > 60 && description.length < 220, `${name}: description of ${description.length} characters`);
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${name}: duplicate id`);
  for (const m of page.matchAll(/<(\w+)\b[^>]*?\sdata-ko="([^"]*)"[^>]*>([\s\S]*?)<\/\1>/g)) {
    assert.ok(m[2].trim(), `${name}: empty Korean text`);
    if (m[2].includes('href=')) assert.deepEqual(hrefs(m[2]), hrefs(m[3]), `${name}: links differ: ${m[2].slice(0, 40)}`);
    pairs++;
  }
  for (const m of page.matchAll(/<(canvas|video|img)\b[^>]*>/g)) assert.match(m[0], m[1] === 'img' ? /\salt="[^"]+" data-ko-alt="[^"]+"/ : /\saria-label="[^"]+" data-ko-label="[^"]+"/, `${name}: a picture without its text`);
  assert.doesNotMatch(page, /<(?:script|link|img|source|video)\b[^>]*(?:src|href)="https?:/, `${name}: an outside file`);
  const local = [...page.matchAll(/\s(?:href|src|poster)="(\/[^"#]*)(?:#([\w-]+))?"/g)].map((m) => [m[1], m[2]]);
  const loaded = front(page, 'scripts').slice(1, -1).split(', ').map((s) => [s]);
  for (const [address, anchor] of [...local, ...loaded]) {
    if (/^\/notes\/(2026|feed\.xml)|^\/docs\//.test(address)) continue; // made by Jekyll, or another repository
    const file = path.join(root, address.endsWith('/') ? `${address}index.html` : address);
    assert.ok(fs.existsSync(file), `${name}: missing ${address}`);
    if (anchor) assert.ok(fs.readFileSync(file, 'utf8').includes(`id="${anchor}"`), `${name}: no #${anchor} in ${address}`);
  }
}
assert.ok(pairs > 240, `only ${pairs} bilingual strings`);

for (const chapter of ['tratt', 'phase', 'xrr']) {
  const page = read(`research/${chapter}/index.html`);
  assert.deepEqual([...page.matchAll(/<h2 id="([^"]+)"><i>(\d)<\/i>/g)].map((m) => m[2] + m[1]), ['1question', '2picture', '3figure', '4approach', '5results', '6open', '7resources'], chapter);
  assert.deepEqual([...page.matchAll(/<b>Fig\. (\d)<\/b>/g)].map((m) => +m[1]), Array.from({ length: page.match(/<b>Fig\. /g).length }, (_, i) => i + 1), `${chapter}: figures in order`);
  assert.ok(read(`docs/sources/${chapter}.md`).includes('| 6 |'), `${chapter}: sources`);
}
// KaTeX leaves a formula as source when an operator name is a bare subscript: q_\max has to be q_{\max}.
for (const file of fs.readdirSync(path.join(root, '_posts'))) assert.doesNotMatch(read(`_posts/${file}`), /[_^]\\[a-z]*(?:max|min|log|ln|exp|sup|inf)\b/, `${file}: a formula KaTeX cannot read`);

console.log(`pages: ok (${pages.length} pages, ${pairs} bilingual strings)`);
