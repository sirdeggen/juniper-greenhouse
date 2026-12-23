// node docs/design-check/gen.mjs : splices generated sections into docs/DESIGN.md between <!-- GEN:x --> markers
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import * as L from './lines.mjs';
import { PUZZLES, PLANTS } from './puzzles.mjs';
const sol = JSON.parse(readFileSync(new URL('./solutions.json', import.meta.url)));
const NAME = ['N', 'E', 'S', 'W'];
const glyph = (p) => ({ mirror: p.o, blind: 'B', muslin: 'm', pane: 'p', straight: p.o === 'H' ? '-' : '|', elbow: { NE: '└', ES: '┌', SW: '┐', WN: '┘' }[p.o], tee: { N: '┬', E: '┤', S: '┴', W: '├' }[p.o], cross: '┼' }[p.kind]);
const beamS = (b) => (b.c === 0 && b.dir === 1 ? `L(${b.r})` : b.r === 0 && b.dir === 2 ? `T(${b.c})` : `Ev(${b.r})`);
function lines() {
  const out = [];
  const add = (h, v) => { out.push(`**${h}**`); out.push(''); for (const x of v) out.push(`- ${x}`); out.push(''); };
  add('Opening (tap to advance, Skip always visible)', L.OPENING); add('Letter card (diary)', L.LETTER);
  add('Prologue p00 (first bean, guided, cannot fail)', Object.entries(L.TUTORIAL).map(([k, v]) => `${k}: ${v}`));
  add('Interface labels (icon + word)', Object.entries(L.UI).map(([k, v]) => `${k}: ${v}`));
  add('Generic hints and nudges', Object.entries(L.GENERIC).map(([k, v]) => `${k}: ${v}`));
  add('Plant body captions', Object.entries(L.BODY).map(([k, v]) => `${k}: ${v}`));
  for (const c of L.CHAPTERS) add(`Chapter ${c.id}: ${c.name} (${c.place})`, [...c.intro.map((x) => `card: ${x}`), ...c.rest.map((x) => `rest: ${x}`)]);
  for (const [k, c] of Object.entries(L.CHOICES)) add(`Choice: ${k}`, [...c.ask.map((x) => `ask: ${x}`), `button A: ${c.optA}`, `button B: ${c.optB}`, ...c.a.map((x) => `A: ${x}`), ...(c.aMend ? [`A mended: ${c.aMend}`] : []), ...c.b.map((x) => `B: ${x}`), ...(c.mend ? [`mend: ${c.mend}`] : []), ...(c.mendNote ? [`note: ${c.mendNote}`] : [])]);
  for (const [id, p] of Object.entries(L.PUZZLE_LINES)) add(`Puzzle ${id}`, [`prompt: ${p.prompt}`, ...(p.h1 ? [`hint 1: ${p.h1}`] : []), ...Object.entries(p.place || {}).map(([k, v]) => `on ${k}: ${v}`), `solved: ${p.solved}`, `diary page: ${p.diary}`]);
  add('Plant facts (tap a plant)', Object.entries(L.FACTS).map(([k, v]) => `${k}: ${v}`));
  add('Ending (who: line)', L.ENDING.map((x) => `${x.who}: ${x.text}`)); add('End card', L.END_CARD);
  add('Grown-ups note', Object.entries(L.GROWNUPS).map(([k, v]) => `${k}: ${v}`));
  add('Pattern Table (free play)', [L.PATTERN.prompt, L.PATTERN.saved, L.PATTERN.full, L.PATTERN.lift, L.PATTERN.hello, ...Object.entries(L.PATTERN.tools).map(([k, v]) => `tool ${k}: ${v}`)]);
  return out.join('\n');
}
function puzzles() {
  const out = [];
  for (const p of PUZZLES) {
    out.push(`#### ${p.id}  (chapter ${p.ch}, difficulty ${p.diff}, kind \`${p.kind}\`)`, '', `New idea: ${p.idea}.`, '');
    const s = sol[p.id];
    if (p.kind === 'bed' || p.kind === 'bloom') {
      const placed = p.kind === 'bloom' ? s.placed : s; const rows = p.grid.map((row, r) => [...row].map((ch, c) => { const q = placed[`${c},${r}`]; return q ? glyph(q) : ch; }).join(' '));
      out.push('Layout / stored solution (fewest pieces):', '', '```', ...p.grid.map((r, i) => `${[...r].join(' ')}      ${rows[i]}`), '```', '');
      out.push(`Tray: ${Object.entries(p.tray).map(([k, v]) => `${k} x${v}`).join(', ')}.`);
      if (p.hours) out.push(`Sun: ${p.hours.map((h) => (Array.isArray(h) ? h : [h]).map(beamS).join('+')).join(' | ')}${p.hours.length > 1 && !Array.isArray(p.hours[0]) ? ' (three hours: morning, noon, evening)' : ''}.`);
      if (p.barrels) out.push(`Barrels: ${p.barrels.map((b) => `pours ${b.units} sips east into (${b.c + 1},${b.r})`).join('; ')}.`);
      if (p.pots) out.push(`Pots: ${Object.entries(p.pots).map(([k, v]) => `${k} = ${PLANTS[v.plant]?.name || v.plant} needs ${Object.entries(v.need).map(([n, [a, b]]) => `${n} ${a === b ? a : a + '-' + b}`).join(', ')}`).join('; ')}.`);
      if (p.flowers) out.push(`Flowers: ${Object.entries(p.flowers).map(([k, v]) => `${k} = ${v.species}${v.seed ? ' (wants seed)' : ''}`).join('; ')}. Visitors offered: ${p.offered.join(', ')}. Flowers let light pass through.`);
      if (p.kind === 'bloom') out.push(`Stored route: ${s.route.map((r) => `${r.visitor}: ${r.route.join(' > ')}`).join('; ')}.`);
    } else if (p.kind === 'inset') out.push(`Slots (top to bottom of the plant): ${p.slots.join(', ')}. Tray order: ${p.pieces.join(', ')}. Solution: each part in its own shape.`);
    else if (p.kind === 'order') out.push(`Stages in order: ${p.stages.join(' > ')}. Tray order: ${p.pieces.join(', ')}.`);
    else if (p.kind === 'match') out.push(`Places: ${Object.entries(p.spots).map(([k, v]) => `${k} (bright ${v.bright}, dim ${v.dim}, ${v.drops} sips)`).join('; ')}. Plants: ${p.plants.join(', ')}. Stored: ${Object.entries(s).map(([k, v]) => `${k}=${v}`).join(', ')}.`);
    else if (p.kind === 'tongues') out.push(`Visitors (tongue mm): hoverfly 3, bee 9, butterfly 15, moth 30. Flowers (tube mm): daisy 3, lavender 9, phlox 15, honeysuckle 30. A tongue must be at least as long as the tube. Stored: ${Object.entries(s).map(([k, v]) => `${k}=${v}`).join(', ')}.`);
    else if (p.kind === 'meadow') { out.push('Layout (d daisy, D daisy wanting seed, f lavender, b phlox):', '', '```', ...p.grid.map((r) => [...r].join(' ')), '```', ''); out.push(`Visitor: bee (tongue 9, range 2 cells in any direction, at most 6 landings). Rule: pollen goes only to a flower of the same kind as the one just visited; a flower the tongue cannot reach (phlox) cannot be visited. Stored route: ${s.map((x) => x.route.join(' > ')).join('; ')}.`); }
    else if (p.kind === 'seeds') { out.push('Garden (`>` stream flowing east, `T` bare patch, `#` post):', '', '```', ...p.garden.map((r) => [...r].join(' ')), '```', ''); out.push(`Parents (col,row): ${Object.entries(p.parents).map(([k, v]) => `${k} ${v.kind} at (${v.at})${v.gate ? ' gate to ' + v.gate.map((g) => `(${g})`).join(' or ') : ''}`).join('; ')}. Wind carries 3 cells until a post; a seed that lands in the stream rides it to the beach (end cell); a pod throws exactly 2 cells; a water seed drops in the stream beside it. A seed that cannot land goes home. Stored: ${Object.entries(s).map(([k, v]) => `${k}=${v}`).join(', ')}.`); }
    else if (p.kind === 'fairtest') out.push(`Factors: light shade/sun, water a little/a lot, soil poor/rich. Sick bean: shade, a lot, poor (4 cm after a week). Height after one week = 4 + (sun and rich soil: 12; sun only: 5; rich only: 3; else 0) cm. Water changes nothing. It thrives at 15 cm or more. Four trial pots. A factor may be pinned ("matters" or "does not matter") only after a fair test of it exists: a trial pot that differs from the sick pot in that factor alone. Solved when the bed's bean thrives and all three pins are right. Stored: trials ${JSON.stringify(s.trials)}; pins ${JSON.stringify(s.pins)}; bed ${JSON.stringify(s.bed)}.`);
    else if (p.kind === 'plan') { out.push('Bed (`.` free, `#` path, `w` rain barrel):', '', '```', ...p.bed.map((r) => [...r].join(' ')), '```', ''); out.push(`Plants (each once): ${p.plants.join(', ')}. Rules: sun comes from the south (bottom of the screen). A tall plant (sunflower, hollyhock) shades the cell directly north of it. Sun plants may not be shaded; shade plants (foxglove, fern) must be shaded. Wet plants (tomato, bean, fern) must touch the barrel (up, down, left, right); dry plants (cactus, lavender) must not. Fruit plants (tomato, bean) must touch a bee flower (foxglove, lavender). Stored solution (col,row): ${Object.entries(s).map(([k, v]) => `${v} (${k})`).join(', ')}. ${sol[`${p.id}-count`]} solutions exist.`); }
    out.push('');
  }
  return out.join('\n');
}
function verify() { return execFileSync('node', [new URL('./verify.mjs', import.meta.url).pathname], { encoding: 'utf8' }); }
const doc = new URL('../DESIGN.md', import.meta.url); let t = readFileSync(doc, 'utf8');
const put = (name, body) => { const re = new RegExp(`<!-- GEN:${name} -->[\\s\\S]*?<!-- /GEN:${name} -->`); t = t.replace(re, () => `<!-- GEN:${name} -->\n${body}\n<!-- /GEN:${name} -->`); };
put('lines', lines()); put('puzzles', puzzles()); put('verify', verify().trim());
writeFileSync(doc, t); console.log('DESIGN.md updated');
