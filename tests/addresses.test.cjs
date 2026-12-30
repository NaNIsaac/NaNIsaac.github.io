// Run: node tests/addresses.test.cjs [folder of the built site]
// Every address the site has given out keeps working. Without a folder the sources are checked; with one, the site
// Jekyll built, where the notes and feeds exist too and every link inside the site is followed.
// Add an address here when a page is published. Do not take one out: whoever saved it still has it.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ADDRESSES = {
  '/': ['research', 'tratt', 'phase', 'measure', 'work', 'talks', 'notes', 'code', 'contact'],
  '/lab/': ['waves', 'fourier', 'xrr'],
  '/lab/ewald/': [],
  '/lab/diffraction-3d/': [],
  '/tools/': ['energy-wavelength', 'quick-tools', 'peak-shift', 'shannon-sampling', 'geometry', 'momentum-transfer', 'bragg-angle',
    'bravais-lattice', 'sample-beam', 'beam-footprint', 'transmission', 'crystallite-size'],
  '/notes/': [],
  '/notes/2026/10/how-the-hero-wave-works/': [],
  '/notes/2026/10/a-catastrophic-backtracking-regex-in-a-terminal-hook/': [],
  '/notes/2026/10/pre-registration-for-computational-experiments/': [],
  '/notes/2026/10/testing-a-cuda-port-against-its-cpu-twin/': [],
  '/notes/2026/10/the-same-oxide-two-conventions/': [],
  '/notes/2026/10/what-one-reflectivity-curve-can-tell-you/': [],
  '/reports/': [],
  '/404.html': [],
  '/research/': ['experiments'],
  '/research/tratt/': ['question', 'picture', 'figure', 'approach', 'results', 'open', 'resources'],
  '/research/phase/': ['question', 'picture', 'figure', 'approach', 'results', 'open', 'resources'],
  '/research/xrr/': ['question', 'picture', 'figure', 'approach', 'results', 'open', 'resources'],
  '/software/': ['science', 'developer', 'upstream'],
  '/playground/': ['simulations', 'calculators', 'misc'],
  '/about/': ['talks', 'contact'],
  '/notes/feed.json': [],
  '/robots.txt': [],
  '/llms.txt': [],
  '/google7cc93ec66256fd8b.html': [],
  '/og-image.jpg': [],
  '/favicon.svg': [],
};
const UNLISTED = /^\/(research|software|playground|about)\//; // open by address, not yet for search engines
const GENERATED = ['/notes/feed.xml', '/sitemap.xml']; // written by Jekyll plugins
const OTHER_REPOSITORIES = /^\/(docs|stats)\//; // served under the same host, not from here

const site = 'https://nanisaac.github.io';
const built = process.argv[2];
const root = path.resolve(built ?? path.join(__dirname, '..'));
const fileOf = (address) => {
  const note = !built && address.match(/^\/notes\/(\d{4})\/(\d{2})\/([^/]+)\/$/);
  if (note) {
    const post = fs.readdirSync(path.join(root, '_posts')).find((f) => f.startsWith(`${note[1]}-${note[2]}-`) && f.slice(11) === `${note[3]}.md`);
    return path.join(root, '_posts', post ?? `missing ${note[3]}`);
  }
  return path.join(root, address.endsWith('/') ? `${address}index.html` : address);
};
const exists = (file) => fs.existsSync(file) && fs.statSync(file).isFile();
const pages = new Map();
const idsIn = (file) => {
  if (!pages.has(file)) pages.set(file, new Set([...fs.readFileSync(file, 'utf8').matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  return pages.get(file);
};

const problems = [];
for (const [address, anchors] of Object.entries(ADDRESSES)) {
  const file = fileOf(address);
  if (!exists(file)) { problems.push(`${address} is gone`); continue; }
  for (const id of anchors) if (!idsIn(file).has(id)) problems.push(`${address}#${id} is gone`);
}

let links = 0;
if (built) {
  for (const address of GENERATED) if (!exists(fileOf(address))) problems.push(`${address} was not generated`);
  const html = fs.readdirSync(root, { recursive: true }).filter((f) => f.endsWith('.html'));
  for (const name of html) {
    const text = fs.readFileSync(path.join(root, name), 'utf8').replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g, (s) => s.slice(0, s.indexOf('>') + 1));
    const base = new URL(name.replaceAll('\\', '/').replace(/(^|\/)index\.html$/, '$1'), `${site}/`);
    for (const m of text.matchAll(/<[a-z][^>]*?\s(?:href|src|poster)="([^"]+)"/g)) {
      const url = new URL(m[1].replaceAll('&amp;', '&'), base);
      if (url.origin !== site || OTHER_REPOSITORIES.test(url.pathname)) continue;
      links++;
      const file = fileOf(decodeURIComponent(url.pathname));
      if (!exists(file)) problems.push(`${base.pathname} links to ${url.pathname}, which does not exist`);
      else if (url.hash && file.endsWith('.html') && !idsIn(file).has(decodeURIComponent(url.hash.slice(1)))) problems.push(`${base.pathname} links to ${url.pathname}${url.hash}, which has no such place`);
    }
  }
  const sitemap = [...fs.readFileSync(fileOf('/sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  for (const address of Object.keys(ADDRESSES).filter((a) => a.endsWith('/'))) {
    const listed = sitemap.includes(address);
    if (UNLISTED.test(address) ? listed : !listed) problems.push(`${address} is ${listed ? '' : 'not '}in the sitemap`);
  }
}

assert.deepEqual([...new Set(problems)], []);
console.log(`addresses: ok (${Object.keys(ADDRESSES).length} addresses${built ? `, ${links} links in the built site` : ''})`);
