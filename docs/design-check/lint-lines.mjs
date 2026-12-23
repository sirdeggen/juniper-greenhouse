import * as L from './lines.mjs';
const bad = []; let n = 0;
const banned = /\b(wrong|incorrect|bad|failed?|lose|lost|score|streak|points?|well done|good job|great job|clever girl|so smart|you are (so )?(smart|clever|amazing)|amazing|genius|buzzer)\b/i;
function walk(v, path) {
  if (typeof v === 'string') {
    if (/^[A-Z]?[a-z]+(-[a-z]+)?$/.test(path.split('.').pop()) && path.includes('.id')) return;
    n++; const w = v.trim().split(/\s+/).length; const sentences = v.split(/(?<=[.?!:])\s+/);
    for (const s of sentences) if (s.trim().split(/\s+/).length > 12) bad.push(`${path}: >12 words: ${s}`);
    if (banned.test(v)) bad.push(`${path}: banned word: ${v}`);
    if (!/[A-Za-z]/.test(v)) bad.push(`${path}: empty`);
  } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k === 'id' || k === 'who' || k === 'place' && typeof x === 'string' && false) continue; walk(x, `${path}.${k}`); }
}
for (const [k, v] of Object.entries(L)) { if (k === 'GROWNUPS') continue; walk(v, k); } // the grown-ups note is for adults
console.log(`${n} lines checked`); if (bad.length) { console.log(bad.join('\n')); process.exit(1); } console.log('LINES OK');
