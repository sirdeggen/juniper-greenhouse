// p04 to p09: the Bed. A glass-covered grid with iron pillars and fixed pots. Mirrors, muslin and blinds
// steer the sun (beams draw themselves cell by cell); gutters, elbows and tees steer the water. The plants
// show at once, in their own bodies, what the light and the water give them: pale, scorched, drooping,
// wet-footed or happy. Nothing is scored; the key only turns the day.
import { parseGrid, evaluate, ORIENT, key as ck } from '../rules/bed.js';
import { beamSegments, waterFlows } from '../rules/paths.js';
import { fitGrid } from '../layout.js';
import { bedPiece } from '../art/pieces.js';
import { plant, pot } from '../art/plants.js';
import { postureOf } from './match.js';
import { P, OFF, f } from '../art/paint.js';
import { place } from '../ui.js';
import { innerSvg, live, glowAt, ghostAt, clearMarks, pageCentre, trayCentre, turnBadge } from './common.js';
import { centre } from '../screens/puzzle.js';
import { icon } from '../art/pieces.js';
import { PLANTS } from '../puzzles.js';

const LIGHT = ['mirror', 'blind', 'muslin']; const WATER = ['straight', 'elbow', 'tee'];
const sunGlyph = (cx, cy, r, level = 2) => `<g transform="translate(${f(cx)} ${f(cy)})">${[...Array(10)].map((_, k) => `<path d="M 0 ${-r * 1.05} L ${r * 0.2} ${-r * 1.6} L ${-r * 0.2} ${-r * 1.6} Z" fill="${P.gold}" transform="rotate(${k * 36})"/>`).join('')}<circle r="${f(r)}" fill="${level === 2 ? P.goldPale : P.cream}" stroke="${P.ink}" stroke-width="2.4"/></g>`;

export function bed(kc) {
  const { p, lay, L } = kc;
  const g = p.g || (p.g = parseGrid(p.grid));
  const hours = p.hours || []; const barrels = p.barrels || [];
  const beams = hours.flat();
  const hasL = beams.some((b) => b.dir === 1); const hasT = beams.some((b) => b.dir === 2); const hasE = beams.some((b) => b.dir === 3);
  // a phone on its side: thin margins, and the tools stand in a column beside the grid, not in a row above it
  const cmp = lay.compact;
  let extraL = (hasL || barrels.length) ? (cmp ? 0.5 : 1.1) : (cmp ? 0.15 : 0.25); let extraR = hasE ? (cmp ? 0.5 : 0.9) : (cmp ? 0.15 : 0.25); let extraT = hasT ? (cmp ? 0.12 : 0.8) : (cmp ? 0.05 : 0.1);
  const slim = cmp || lay.narrow; // a short or narrow window: thin margins, the grid before the beam margins
  const hasTools = hours.length > 1 || p.joint; const tool = hasTools && !cmp ? 64 + 8 : 0; const toolW = hasTools && cmp ? 58 : 0; const PAD = slim ? 2 : 6;
  const F = lay.frame; const B = lay.board;
  const aw = B.w - 2 * F - 2 * PAD - toolW; const ah = B.h - 2 * F - 2 * PAD - tool;
  // the beam margins give way when the grid needs the room for cells of 60 px (56 on a phone on its side)
  const tmin = cmp ? 56 : 60; const kx = Math.max(0.1, Math.min(1, (aw / tmin - g.cols) / (extraL + extraR))); extraL *= kx; extraR *= kx;
  const kt = Math.max(0.1, Math.min(1, (ah / tmin - g.rows) / extraT)); extraT *= kt;
  const cell = Math.floor(Math.min(aw / (g.cols + extraL + extraR), ah / (g.rows + extraT), 112));
  const gx = Math.round(F + PAD + toolW + (aw - cell * (g.cols + extraL + extraR)) / 2 + cell * extraL);
  const gy = Math.round(F + PAD + tool + (ah - cell * (g.rows + extraT)) / 2 + cell * extraT);
  const cellRect = (c, r) => ({ x: gx + c * cell, y: gy + r * cell, w: cell, h: cell });
  const cx = (c) => gx + (c + 0.5) * cell; const cy = (r) => gy + (r + 0.5) * cell;
  let focus = 'all'; let layerOnly = null; let dayDone = false;
  const counts = () => { const n = {}; for (const v of Object.values(kc.placed)) n[v.kind] = (n[v.kind] || 0) + 1; return n; };
  const kinds = Object.keys(p.tray);

  function beamLayer(ev) {
    void ev;
    const use = focus === 'all' ? hours : [hours[focus]];
    let s = '';
    use.forEach((hr, hi) => {
      const { segs, ends } = beamSegments(g, kc.placed, Array.isArray(hr) ? hr : [hr]);
      const dim = layerOnly === 'water' ? 0.25 : 1; const fade = focus === 'all' && hours.length > 1 ? 0.8 : 1;
      for (const sg of segs) {
        const wdt = cell * (sg.level === 2 ? 0.52 : 0.26);
        const x0 = cx(sg.x0); const y0 = cy(sg.y0); const x1 = cx(sg.x1); const y1 = cy(sg.y1);
        const horiz = Math.abs(y1 - y0) < 1e-6;
        const rx = Math.min(x0, x1) - (horiz ? 0 : wdt / 2); const ry = Math.min(y0, y1) - (horiz ? wdt / 2 : 0);
        const rw = horiz ? Math.abs(x1 - x0) : wdt; const rh = horiz ? wdt : Math.abs(y1 - y0);
        s += `<g class="beam" opacity="${dim * fade}"><rect x="${f(rx)}" y="${f(ry)}" width="${f(rw)}" height="${f(rh)}" fill="${P.goldPale}" opacity="${sg.level === 2 ? 0.5 : 0.34}"/><path d="M ${f(x0)} ${f(y0)} L ${f(x1)} ${f(y1)}" stroke="${P.gold}" stroke-width="${f(cell * 0.05)}" stroke-dasharray="${f(cell * 0.05)} ${f(cell * 0.14)}" stroke-linecap="round" opacity=".9"/></g>`;
      }
      for (const e of ends) {
        if (e.kind === 'shadow') s += `<rect x="${f(cx(e.c) - cell * 0.4)}" y="${f(cy(e.r) - cell * 0.4)}" width="${f(cell * 0.8)}" height="${f(cell * 0.8)}" fill="${P.ink}" opacity=".3"/>`;
        if (e.kind === 'blind') s += `<rect x="${f(cx(e.c) - cell * 0.4)}" y="${f(cy(e.r) + cell * 0.05)}" width="${f(cell * 0.8)}" height="${f(cell * 0.4)}" fill="${P.ink}" opacity=".32"/>`;
      }
      void hi;
    });
    return s;
  }
  function waterLayer() {
    if (!barrels.length) return '';
    const { flows, spills, clashes } = waterFlows(g, kc.placed, barrels);
    const dim = layerOnly === 'light' ? 0.25 : 1;
    let s = `<g opacity="${dim}">`;
    const mid = { 0: [0, -0.5], 1: [0.5, 0], 2: [0, 0.5], 3: [-0.5, 0] };
    for (const fl of flows) {
      const w = Math.max(2.5, cell * 0.075 * Math.sqrt(fl.amt));
      for (const d of [fl.from, ...fl.outs]) {
        const [mx, my] = mid[d]; s += `<path class="flow" d="M ${f(cx(fl.c))} ${f(cy(fl.r))} L ${f(cx(fl.c) + mx * cell)} ${f(cy(fl.r) + my * cell)}" stroke="${P.indigoPale}" stroke-width="${f(w)}" stroke-dasharray="${f(cell * 0.12)} ${f(cell * 0.12)}" stroke-linecap="butt" fill="none"/>`;
      }
      if (fl.outs.length > 1) s += `<circle cx="${f(cx(fl.c))}" cy="${f(cy(fl.r))}" r="${f(cell * 0.12)}" fill="none" stroke="${P.cream}" stroke-width="2.4" class="ripple"/>`;
    }
    // the barrel pours in from the west
    for (const b of barrels) s += `<path class="flow" d="M ${f(cx(b.c))} ${f(cy(b.r))} L ${f(cx(b.c + 1) - cell * 0.5)} ${f(cy(b.r))}" stroke="${P.indigoPale}" stroke-width="${f(Math.max(3, cell * 0.075 * Math.sqrt(b.units)))}" stroke-dasharray="${f(cell * 0.12)} ${f(cell * 0.12)}" fill="none"/>`;
    for (const sp of spills) {
      const dx = [0, 1, 0, -1][sp.dir]; const dy = [-1, 0, 1, 0][sp.dir];
      const px = cx(sp.c) + dx * cell * 0.62; const py = cy(sp.r) + dy * cell * 0.62;
      s += `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(cell * 0.3)}" ry="${f(cell * 0.14)}" fill="${P.indigoPale}" opacity=".85" stroke="${P.indigo2}" stroke-width="2"/><ellipse class="ripple" cx="${f(px)}" cy="${f(py)}" rx="${f(cell * 0.14)}" ry="${f(cell * 0.06)}" fill="none" stroke="${P.cream}" stroke-width="2"/>`;
    }
    for (const c of clashes) s += `<g transform="translate(${f(cx(c.c))} ${f(cy(c.r))})"><path d="M 0 -${cell * 0.28} A ${cell * 0.28} ${cell * 0.28} 0 1 1 -${cell * 0.2} ${cell * 0.2}" fill="none" stroke="${P.cream}" stroke-width="3.4" stroke-linecap="round"/></g>`;
    return `${s}</g>`;
  }
  function boardSvg(ev) {
    let s = '';
    // the glass-covered bed: dark cells with a pale line, under a sheen
    s += `<rect x="${gx - 8}" y="${gy - 8}" width="${cell * g.cols + 16}" height="${cell * g.rows + 16}" fill="${P.ink}" opacity=".85"/><rect x="${gx - 5}" y="${gy - 5}" width="${cell * g.cols + 10}" height="${cell * g.rows + 10}" fill="none" stroke="${P.gold}" stroke-width="2" stroke-dasharray="1.5 7" stroke-linecap="round"/>`;
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const ch = g.cells[ck(c, r)]; const R = cellRect(c, r);
      s += `<rect x="${R.x + 1}" y="${R.y + 1}" width="${R.w - 2}" height="${R.h - 2}" fill="${ch === '#' ? P.iron : (c + r) % 2 ? '#4A6FA3' : '#3F6397'}"/>`;
      if (ch !== '#') s += `<path d="M ${f(R.x + R.w / 2)} ${f(R.y + R.h * 0.12)} L ${f(R.x + R.w * 0.88)} ${f(R.y + R.h / 2)} L ${f(R.x + R.w / 2)} ${f(R.y + R.h * 0.88)} L ${f(R.x + R.w * 0.12)} ${f(R.y + R.h / 2)} Z" fill="none" stroke="${P.cream}" stroke-width="1.6" opacity=".16"/><rect x="${R.x + 1}" y="${R.y + 1}" width="${R.w - 2}" height="${R.h - 2}" fill="none" stroke="${P.gold}" stroke-width="2" opacity=".6"/>`;
      if (ch === '#') s += `<circle cx="${f(R.x + R.w / 2)}" cy="${f(R.y + R.h / 2)}" r="${f(cell * 0.32)}" fill="${P.indigo2}" stroke="${P.ink}" stroke-width="3"/><circle cx="${f(R.x + R.w / 2)}" cy="${f(R.y + R.h / 2)}" r="${f(cell * 0.12)}" fill="${P.gold}" stroke="${P.ink}" stroke-width="2"/><path d="M ${R.x + 4} ${R.y + R.h - 4} L ${R.x + R.w - 4} ${R.y + 4}" stroke="${P.cream}" stroke-width="1.6" opacity=".25"/>`;
    }
    s += `<rect x="${gx}" y="${gy}" width="${cell * g.cols}" height="${cell * g.rows}" fill="none" stroke="${P.indigoPale}" stroke-width="2" opacity=".6"/>`;
    // where the sun comes from, and the barrels
    for (const b of beams) {
      const [x, y] = b.dir === 1 ? [gx - cell * 0.5, cy(b.r)] : b.dir === 2 ? [cx(b.c), gy - cell * 0.45] : [gx + cell * g.cols + cell * 0.5, cy(b.r)];
      s += `<g opacity="${layerOnly === 'water' ? 0.25 : 1}">${sunGlyph(x, y, cell * 0.2, b.level)}</g>`;
    }
    for (const b of barrels) {
      const bx = cx(b.c) - cell * 0.12; const by = cy(b.r);
      s += `<g transform="translate(${f(bx)} ${f(by)}) scale(${f(cell / 100)})"><path d="M -28 -40 C -40 -14 -40 14 -28 40 H 28 C 40 14 40 -14 28 -40 Z" fill="${P.rust}"/><path d="M -36 -18 H 36 M -36 18 H 36" stroke="${P.gold}" stroke-width="7"/><path d="M -16 -40 V 40 M 0 -40 V 40 M 16 -40 V 40" stroke="${P.madderDk}" stroke-width="2" opacity=".6"/><ellipse cx="0" cy="-40" rx="28" ry="8" fill="${P.madderDk}"/><ellipse cx="0" cy="-40" rx="24" ry="5" fill="${P.indigoPale}"/><path d="M -28 -40 C -40 -14 -40 14 -28 40 H 28 C 40 14 40 -14 28 -40" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2.6"/>${[...Array(b.units)].map((_, k) => `<circle cx="${-18 + k * 12}" cy="-4" r="4" fill="${P.indigoPale}" stroke="${P.ink}" stroke-width="1.2"/>`).join('')}</g>`;
    }
    s += `<g class="beams">${beamLayer(ev)}</g>`;
    s += waterLayer();
    s += `<g class="sheen"><path d="M ${gx} ${gy + cell * g.rows * 0.7} L ${gx + cell * g.cols * 0.35} ${gy} h ${cell * 0.5} L ${gx + cell * 0.5} ${gy + cell * g.rows * 0.7} Z" fill="#fff" opacity=".06"/></g>`;
    return s;
  }
  function potArt(R, ch, ev, k) {
    const potDef = p.pots?.[ch];
    if (!potDef) return '';
    const t = ev.plants[k]; const post = t ? postureOf2(potDef, t) : 'happy';
    const stage = dayDone && t?.ok ? 4 : 3;
    const sc = cell / 112 * 1.28;
    return `<g class="potted ${post}" transform="translate(${f(R.x + R.w * 0.6)} ${f(R.y + R.h - 37 * sc)}) scale(${f(sc)})">${plant(potDef.plant, { stage, posture: post })}${pot(54)}</g>`;
  }
  const postureOf2 = (potDef, t) => { void PLANTS; const ail = t.ailments; return ['pale', 'scorched', 'droop', 'soggy'].find((x) => ail.includes(x)) || 'happy'; };
  const need = (potDef, t) => {
    const n = potDef.need; const parts = [];
    const rng = (a) => (a[0] === a[1] ? `${a[0]}` : `${a[0]}-${a[1]}`);
    if (n.bright) parts.push(['sun', rng(n.bright), t.tally.bright]);
    if (n.dim && n.dim[1] > 0) parts.push(['dim', rng(n.dim), t.tally.dim]);
    if (n.drops && n.drops[1] > 0) parts.push(['drop', rng(n.drops), t.tally.drops]);
    if (n.bright && n.bright[1] === 0 && !(n.dim && n.dim[1] > 0)) parts.push(['dark', '0', 0]);
    if (n.drops && n.drops[1] === 0) parts.push(['dry', '0', 0]);
    return parts;
  };
  function render() {
    const ev = evaluate(p, kc.placed);
    innerSvg(kc); live(kc).innerHTML = boardSvg(ev);
    const layer = kc.stagePieces; layer.replaceChildren();
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const ch = g.cells[ck(c, r)]; const R = cellRect(c, r); const k = ck(c, r);
      if (ch === '.') {
        const t = document.createElement('div'); t.className = 'target'; t.dataset.target = k; place(t, R); layer.appendChild(t);
        const pc = kc.placed[k];
        if (pc) {
          const e = document.createElement('div'); e.className = 'piece placed'; e.dataset.piece = k; e.dataset.from = k; e.dataset.r = `cell-${k}`;
          place(e, slim ? { x: R.x, y: R.y, w: R.w, h: R.h } : { x: R.x + 3, y: R.y + 3, w: R.w - 6, h: R.h - 6 }); e.setAttribute('role', 'img'); e.setAttribute('aria-label', `${pc.kind} ${pc.o || ''}`);
          e.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${bedPiece(pc.kind, pc.o)}</svg>`; layer.appendChild(e);
        }
      }
    }
    // pots: plants in their bodies, with the little card of what they want
    let potSvg = '';
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const ch = g.cells[ck(c, r)]; if (ch === '.' || ch === '#') continue;
      const R = cellRect(c, r); potSvg += potArt(R, ch, ev, ck(c, r));
      const t = ev.plants[ck(c, r)]; const pd = p.pots[ch];
      if (t && pd) {
        const parts = need(pd, t);
        const rowH = Math.max(18, Math.min(cell * 0.27, (cell - 4) / Math.max(1, parts.length) - 2)); const cw = Math.max(50, cell * 0.5);
        parts.forEach(([kind, txt], i) => {
          const bx = R.x + 2; const by = R.y + 2 + i * (rowH + 2);
          const col = kind === 'sun' ? P.goldPale : kind === 'drop' ? P.indigoPale : kind === 'dim' ? P.cream : kind === 'dark' ? P.ink : P.rust;
          const ic = rowH * 0.3; const label = kind === 'dark' ? '0' : kind === 'dry' ? '0' : txt;
          let glyph = `<circle cx="${f(rowH * 0.5)}" cy="${f(rowH * 0.5)}" r="${f(ic)}" fill="${col}" stroke="${kind === 'dark' ? P.cream : P.ink}" stroke-width="1.8"/>`;
          if (kind === 'sun') glyph += [...Array(8)].map((_, k) => `<path d="M ${f(rowH * 0.5)} ${f(rowH * 0.5 - ic - 1)} v -3.6" stroke="${P.gold}" stroke-width="2.2" stroke-linecap="round" transform="rotate(${k * 45} ${f(rowH * 0.5)} ${f(rowH * 0.5)})"/>`).join('');
          if (kind === 'drop') glyph = `<path d="M ${f(rowH * 0.5)} ${f(rowH * 0.12)} C ${f(rowH * 0.78)} ${f(rowH * 0.45)} ${f(rowH * 0.8)} ${f(rowH * 0.62)} ${f(rowH * 0.5)} ${f(rowH * 0.84)} C ${f(rowH * 0.2)} ${f(rowH * 0.62)} ${f(rowH * 0.22)} ${f(rowH * 0.45)} ${f(rowH * 0.5)} ${f(rowH * 0.12)} Z" fill="${P.indigoPale}" stroke="${P.ink}" stroke-width="1.8"/>`;
          if (kind === 'dim') glyph += `<path d="M ${f(rowH * 0.5 - ic * 0.7)} ${f(rowH * 0.5)} h ${f(ic * 1.4)}" stroke="${P.ink}" stroke-width="2"/>`;
          if (kind === 'dry') glyph = `<path d="M ${f(rowH * 0.5)} ${f(rowH * 0.12)} C ${f(rowH * 0.78)} ${f(rowH * 0.45)} ${f(rowH * 0.8)} ${f(rowH * 0.62)} ${f(rowH * 0.5)} ${f(rowH * 0.84)} C ${f(rowH * 0.2)} ${f(rowH * 0.62)} ${f(rowH * 0.22)} ${f(rowH * 0.45)} ${f(rowH * 0.5)} ${f(rowH * 0.12)} Z" fill="${P.cream}" opacity=".5" stroke="${P.ink}" stroke-width="1.8"/><path d="M ${f(rowH * 0.14)} ${f(rowH * 0.86)} L ${f(rowH * 0.86)} ${f(rowH * 0.14)}" stroke="${P.rust}" stroke-width="3.4" stroke-linecap="round"/>`;
          potSvg += `<g transform="translate(${f(bx)} ${f(by)})"><rect width="${f(cw)}" height="${f(rowH)}" rx="3" fill="${P.ink}" opacity=".86"/><rect width="${f(cw)}" height="${f(rowH)}" rx="3" fill="none" stroke="${P.gold}" stroke-width="1.4" opacity=".8"/>${glyph}<text x="${f(rowH * 1.02)}" y="${f(rowH * 0.5 + rowH * 0.3)}" font-family="Andika" font-weight="700" font-size="${f(Math.max(18, rowH * 0.74))}" fill="${P.cream}">${label}</text></g>`;
        });
        // what the day has given so far
        const given = [...Array(Math.min(4, Math.round(t.tally.bright)))].map((_, i) => `<circle cx="${f(R.x + cell * (0.56 + i * 0.13))}" cy="${f(R.y + 9)}" r="${f(Math.max(5, cell * 0.055))}" fill="${P.gold}" stroke="${P.ink}" stroke-width="1.2"/>`).join('')
          + [...Array(Math.min(4, Math.round(t.tally.dim)))].map((_, i) => `<circle cx="${f(R.x + cell * (0.56 + (i + Math.round(t.tally.bright)) * 0.13))}" cy="${f(R.y + 9)}" r="${f(Math.max(5, cell * 0.055))}" fill="${P.cream}" stroke="${P.ink}" stroke-width="1.2"/>`).join('')
          + [...Array(Math.min(4, Math.round(t.tally.drops)))].map((_, i) => `<path d="M ${f(R.x + cell * (0.56 + i * 0.13))} ${f(R.y + 20)} q 7 10 0 15 q -7 -5 0 -15" fill="${P.indigoPale}" stroke="${P.ink}" stroke-width="1.4"/>`).join('');
        potSvg += given;
      }
    }
    live(kc).insertAdjacentHTML('beforeend', potSvg);
    // the bar of tools (hours, layers)
    toolbar();
    const used = counts();
    kc.renderTray(kinds.map((k) => ({ id: k, label: k, count: p.tray[k] - (used[k] || 0), art: bedPiece(k, ORIENT[k][0]), cls: 'tray-kind' })));
    if (!kc.busy && !kc.solved) tallyLine(ev);
  }
  const tools = document.createElement('div'); tools.className = 'bed-tools'; kc.host.appendChild(tools);
  function toolbar() {
    tools.replaceChildren();
    const mk = (id, ic, label, on, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = `rtool${on ? ' on' : ''}`; b.dataset.r = id; b.setAttribute('aria-label', label); b.innerHTML = `${icon(ic)}`; if (cmp) { b.style.width = '56px'; b.style.height = '56px'; b.style.left = `${F + 4}px`; b.style.top = `${F + 4 + tools.children.length * 64}px`; } else { b.style.left = `${tools.children.length * 72 + F + 6}px`; b.style.top = `${F + 4}px`; } b.addEventListener('pointerdown', (e) => { e.stopPropagation(); fn(); }); tools.appendChild(b); };
    if (hours.length > 1) {
      ['morning', 'noon', 'evening'].forEach((n, i) => mk(`hour-${i}`, ['hourA', 'hourB', 'hourC'][i], n, focus === i, () => { focus = focus === i ? 'all' : i; kc.say(L.place.hour, undefined); render(); kc.cue('mirrorBeam'); }));
      mk('hour-all', 'sunAll', 'all three hours', focus === 'all', () => { focus = 'all'; render(); });
    }
    if (p.joint) {
      mk('layer-light', 'sunIc', 'show the light', layerOnly === 'light', () => { layerOnly = layerOnly === 'light' ? null : 'light'; render(); });
      mk('layer-water', 'dropIc', 'show the water', layerOnly === 'water', () => { layerOnly = layerOnly === 'water' ? null : 'water'; render(); });
    }
  }
  function tallyLine() { /* the plants already show it; the ribbon keeps the prompt */ }
  function smartOrient(kind, k) {
    if (kind === 'mirror') {
      // the turn that gives the pots the most light, else the one that sends the beam furthest
      let bestO = ORIENT.mirror[0]; let bestScore = -1;
      for (const o of ORIENT.mirror) {
        const probe = { ...kc.placed, [k]: { kind, o } };
        const ev = evaluate(p, probe);
        let sc = Object.values(ev.plants).reduce((a, t) => a + t.tally.bright + t.tally.dim * 0.5, 0);
        for (const hr of hours) { const { segs } = beamSegments(g, probe, Array.isArray(hr) ? hr : [hr]); sc += segs.reduce((a, q) => a + Math.abs(q.x1 - q.x0) + Math.abs(q.y1 - q.y0), 0) * 0.01; }
        if (sc > bestScore + 1e-9) { bestScore = sc; bestO = o; }
      }
      return bestO;
    }
    if (!WATER.includes(kind)) return ORIENT[kind][0];
    let best = ORIENT[kind][0];
    for (const o of ORIENT[kind]) {
      const probe = { ...kc.placed, [k]: { kind, o } };
      const fl = waterFlows(g, probe, barrels);
      if (fl.flows.some((x) => ck(x.c, x.r) === k) && !fl.spills.some((s) => ck(s.c, s.r) === k && false)) {
        const sp0 = waterFlows(g, { ...kc.placed, [k]: { kind, o: best } }, barrels).flows.some((x) => ck(x.c, x.r) === k);
        if (!sp0) { best = o; break; }
      }
    }
    return best;
  }
  const lineFor = (kind) => L.place?.[kind] || null;
  return {
    render,
    accept: (pid, tid, from) => {
      if (tid === 'tray') return from !== 'tray';
      if (g.cells[tid] !== '.') return false;
      return !kc.placed[tid] || tid === from;
    },
    drop(pid, from, tid) {
      const n = { ...kc.placed };
      if (tid === 'tray') { delete n[from]; kc.commit(n, { cue: 'tuck' }); return true; }
      if (from === 'tray') { n[tid] = { kind: pid, o: smartOrient(pid, tid) }; }
      else { n[tid] = n[from]; delete n[from]; }
      const kind = n[tid].kind;
      kc.commit(n, { cue: LIGHT.includes(kind) ? (kind === 'mirror' ? 'mirrorBeam' : kind) : kind === 'tee' ? 'tee' : 'drop', line: lineFor(kind) });
      kc.mood('reach', 900);
      if (ORIENT[kind].length > 1 && tid !== 'tray') turnBadge(kc, cellRect(...tid.split(',').map(Number)));
      return true;
    },
    tap(pid, from) {
      const pc = kc.placed[from]; if (!pc) return false;
      const list = ORIENT[pc.kind]; if (list.length < 2) return true;
      const n = { ...kc.placed, [from]: { kind: pc.kind, o: list[(list.indexOf(pc.o) + 1) % list.length] } };
      kc.commit(n, { cue: 'rotate' }); return true;
    },
    lift(pid, from, long) { if (long && from !== 'tray' && kc.placed[from]) { const n = { ...kc.placed }; delete n[from]; kc.commit(n, { cue: 'tuck' }); } },
    tapTarget() {},
    hint(level, step) {
      clearMarks(kc); const [c, r] = step.id.split(',').map(Number); const R = cellRect(c, r);
      if (level === 1) glowAt(kc, R, { round: false });
      else { const [kind, o] = step.value.split('|'); ghostAt(kc, { x: R.x + 3, y: R.y + 3, w: R.w - 6, h: R.h - 6 }, bedPiece(kind, o)); }
    },
    clearHints: () => clearMarks(kc),
    locate(step) {
      const [c, r] = step.id.split(',').map(Number); const [kind, o] = step.value.split('|');
      const cur = kc.placed[step.id];
      const to = pageCentre(kc, cellRect(c, r));
      if (cur && cur.kind === kind && cur.o !== o) return { type: 'tap', label: `rotate ${kind}`, from: to };
      if (cur) { const e = kc.stagePieces.querySelector(`[data-piece="${step.id}"]`); const q = e ? centre(e) : to; const tr = trayCentre(kc, cur.kind) || centre(kc.trayEl); return { type: 'drag', label: 'lift', from: q, to: tr }; }
      const from = trayCentre(kc, kind);
      return from ? { type: 'drag', label: kind, from, to } : null;
    },
    async turnDay() { dayDone = true; kc.host.classList.add('growing'); kc.cue('grow'); render(); await new Promise((r) => kc.later(r, 1600)); kc.host.classList.remove('growing'); },
    unmount() { tools.remove(); },
  };
}
