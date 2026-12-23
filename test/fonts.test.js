import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
const root = new URL('../', import.meta.url).pathname;

test('every path the service worker must cache exists', () => {
  const sw = readFileSync(`${root}public/sw.js`, 'utf8');
  const block = sw.match(/const REQUIRED = \[([\s\S]*?)\];/)[1];
  const paths = [...block.matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((p) => p !== '/' && p !== '/index.html');
  assert.ok(paths.length >= 4);
  for (const p of paths) assert.ok(existsSync(`${root}public${p}`), p);
  if (existsSync(`${root}dist/sw.js`)) for (const p of paths) assert.ok(existsSync(`${root}dist${p}`), `dist ${p}`);
});
test('both font licences are present and Fredoka is gone', () => {
  assert.ok(existsSync(`${root}public/fonts/OFL-IM-Fell-English.txt`) && existsSync(`${root}public/fonts/OFL-Andika.txt`));
  const walk = (d) => readdirSync(d).flatMap((n) => { const q = `${d}/${n}`; return n === 'node_modules' || n === 'voice' ? [] : statSync(q).isDirectory() ? walk(q) : /\.(js|css|html|json|webmanifest)$/.test(n) ? [q] : []; });
  for (const f of [...walk(`${root}src`), ...walk(`${root}public`).filter((x) => !x.includes('/voice/')), `${root}index.html`]) assert.ok(!/fredoka/i.test(readFileSync(f, 'utf8')), f);
});
