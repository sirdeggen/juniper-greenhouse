// p14: the bean is small. Why? Four trial pots and the bed bean each have three pickers: light, water, soil.
// A week passes and the pots grow against a printed ruler. A finding may be pinned ("this matters", "this
// does not") only once a fair test of it exists: a pot that differs from the sick one in that factor alone.
import { HEIGHT, FACTORS, differsIn, fairTests, truth, THRIVES } from '../rules/fairtest.js';
import { TRIAL_SLOTS } from '../judge.js';
import { STORED } from '../stored.js';
import { plant, pot } from '../art/plants.js';
import { P, OFF, f } from '../art/paint.js';
import { place, plaque, onPress } from '../ui.js';
import { icon } from '../art/pieces.js';
import { innerSvg, live, plate, glowAt, clearMarks, pageCentre } from './common.js';
import { centre } from '../screens/puzzle.js';
import { UI, GENERIC } from '../lines.js';

const OPT = { light: ['shade', 'sun'], water: ['a little', 'a lot'], soil: ['poor', 'rich'] };
const FICON = { light: ['shadeIc', 'sunIc'], water: ['drop1', 'drop3'], soil: ['poorIc', 'richIc'] };
const SHOW = { 'a little': 'a drink', 'a lot': 'two drinks' };
const FNAME = { light: UI.light, water: UI.water, soil: UI.soil };

export function fairtest(kc) {
  const { p, lay, L } = kc;
  const B = lay.board; const F = lay.frame;
  const sick = p.sick; const sickCm = HEIGHT(sick);
  // On a phone the board is too narrow for pots, pickers and findings together: two pages with a tab bar and
  // the brass key for the week, each control 64 px or more. On an iPad everything stands on one board.
  const narrow = B.w < 520; let page = 'pots'; const TAB = 72;
  // a phone on its side (wide board): pots 96 px high, pickers and pins of 56 px, the week's plaque on one line
  // narrow and short (667x375): the tabs and the week's plaque stand in a column at the left, pots 66 px high, pins in one row each
  const cmp = lay.compact && !narrow; const cn = lay.compact && narrow; const PK = lay.compact ? 56 : 64; const LC = cn ? 72 : 0;
  const diaryW = narrow ? 0 : cmp ? Math.min(250, B.w * 0.38) : Math.min(236, B.w * 0.3); const wideCols = 5;
  const colW = narrow ? Math.floor((B.w - 2 * F - 12 - LC) / wideCols) : Math.floor((B.w - 2 * F - 28 - diaryW) / wideCols);
  const x0 = narrow ? F + 6 + LC : F + 14; const lead = narrow ? 0 : 22;
  const potTop = narrow ? (cn ? F + 2 : F + TAB + 10) : F + (cmp ? 6 : 14); const potH = narrow ? (cn ? 66 : 118) : cmp ? 96 : Math.min(210, B.h * 0.4); const pickTop = potTop + potH + (cmp ? 4 : cn ? 2 : 8); const pickH = PK;
  const rulerX = x0 + 4;
  const cmPx = (potH - 40) / 18;
  const col = (i) => ({ x: x0 + lead + i * colW, y: potTop, w: colW - 6, h: potH });
  const picker = (i, fi) => ({ x: x0 + lead + i * colW + Math.round((colW - 6 - PK) / 2), y: pickTop + fi * (pickH + 6), w: PK, h: pickH });
  const diaryX = narrow ? x0 : x0 + lead + wideCols * colW + 6; const rowH = narrow ? (cn ? 56 : 104) : cmp ? 56 : Math.max(76, Math.min(96, (B.h - 2 * F - 60 - 100) / 3));
  const pinTop = narrow ? (cn ? F + 26 : F + TAB + 24) : F + (cmp ? 48 : 84);
  const pinBtn = (fi, which) => ({ x: diaryX + (narrow ? (cn ? 76 : 96) : cmp ? 84 : 0) + which * (cn ? 156 : cmp ? 62 : 72), y: pinTop + fi * (rowH + 6) + (narrow ? (cn ? 0 : 8) : cmp ? 0 : 26), w: PK, h: PK });
  const weekRect = narrow ? (cn ? { x: F + 4, y: F + 4 + 2 * 68, w: 64, h: 64 } : { x: B.w - F - 6 - 150, y: F + 4, w: 150, h: 64 }) : { x: diaryX, y: B.h - F - (cmp ? 62 : 108), w: diaryW - 16, h: cmp ? 56 : 92 };
  const tabRect = (k) => (cn ? { x: F + 4, y: F + 4 + k * 68, w: 64, h: 64 } : { x: x0 + k * 72, y: F + 4, w: 64, h: 64 });
  const setOf = (i) => (i === 4 ? kc.placed.bed : kc.placed.trials[i].set);
  const cmOf = (i) => (i === 4 ? (dayDone ? HEIGHT(kc.placed.bed) : sickCm) : kc.placed.trials[i].cm);
  let dayDone = false;
  const fairness = (i) => { const s = kc.placed.trials[i]?.set; if (!s) return null; return differsIn(sick, s).length === 1 ? 'fair' : 'unfair'; };
  function board() {
    let s = plate(F * 0.4, F * 0.4, B.w - F * 0.8, B.h - F * 0.8);
    // the ruler, in centimetres
    if (!narrow) s += `<rect x="${rulerX - 2}" y="${potTop + 14}" width="18" height="${f(potH - 14)}" fill="${P.gold}" stroke="${P.ink}" stroke-width="2"/>`;
    if (!narrow) for (let c = 0; c <= 16; c += 2) { const y = potTop + potH - 14 - c * cmPx; s += `<path d="M ${rulerX - 2} ${f(y)} h ${c % 4 === 0 ? 14 : 8}" stroke="${P.ink}" stroke-width="1.6"/>${c % 4 === 0 ? `<text x="${rulerX + 20}" y="${f(y + 5)}" font-family="Andika" font-weight="700" font-size="14" fill="${P.indigo}">${c}</text>` : ''}`; }
    const potsPage = !narrow || page === 'pots';
    if (potsPage) s += `<path d="M ${rulerX + 20} ${f(potTop + potH - 14 - THRIVES * cmPx)} H ${x0 + lead + 5 * colW}" stroke="${P.olive}" stroke-width="3" stroke-dasharray="3 8" stroke-linecap="round"/>`;
    for (let i = 0; potsPage && i < wideCols; i++) {
      const c = col(i); const st = setOf(i); const cm = cmOf(i);
      const baseY = c.y + c.h - 14;
      s += `<rect x="${c.x + 6}" y="${c.y}" width="${c.w - 12}" height="${c.h}" fill="${i === 4 ? P.sage : P.cream}" opacity=".55"/><rect x="${c.x + 6}" y="${c.y}" width="${c.w - 12}" height="${c.h}" fill="none" stroke="${P.olive}" stroke-width="2" stroke-dasharray="3 6"/>`;
      const h = cm == null ? sickCm : cm;
      const stg = h >= THRIVES ? 4 : h >= 8 ? 3 : 2;
      s += `<g transform="translate(${f(c.x + c.w / 2)} ${f(baseY)})"><g transform="scale(.78)">${pot(54)}</g></g>`;
      const tall = Math.max(8, h * cmPx);
      s += `<g transform="translate(${f(c.x + c.w / 2)} ${f(baseY - 8)})"><path d="M 0 0 V ${-tall}" stroke="${P.olive}" stroke-width="${h >= THRIVES ? 7 : 5}" stroke-linecap="round"/><g transform="translate(0 ${-tall}) scale(.5)">${plant('bean', { stage: stg, posture: h >= THRIVES ? 'happy' : 'pale' })}</g></g>`;
      if (cm != null && i < 4) s += `<text x="${f(c.x + c.w / 2 + 8)}" y="${f(c.y + 20)}" text-anchor="middle" font-family="Andika" font-weight="700" font-size="16" fill="${P.indigo}">${cm} cm</text>`;
      if (i < 4) s += ` <text x="${f(c.x + 8)}" y="${f(c.y + 20)}" font-family="IM Fell English" font-size="20" fill="${P.madder}">${i + 1}</text>`;
      if (i === 4) s += `<text x="${f(c.x + c.w / 2)}" y="${f(c.y + 18)}" text-anchor="middle" font-family="IM Fell English" font-size="22" fill="${P.madder}">${cm != null && dayDone ? `${cm} cm` : '5'}</text>`;
      if (i < 4 && kc.placed.week > 0 && st) { const fr = fairness(i); s += `<g transform="translate(${f(c.x + c.w - 22)} ${f(c.y + c.h - 40)})"><circle r="13" fill="${fr === 'fair' ? P.olive : P.rust}" stroke="${P.ink}" stroke-width="2"/>${fr === 'fair' ? `<path d="M -6 0 l 4 5 l 8 -9" stroke="${P.cream}" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<path d="M -6 -3 h 12 M -6 3 h 12" stroke="${P.cream}" stroke-width="3" stroke-linecap="round"/>`}</g>`; }
    }
    // the sick bean for comparison: a ghost line at its height
    if (potsPage) s += `<path d="M ${x0 + lead} ${f(potTop + potH - 22 - sickCm * cmPx)} H ${x0 + lead + 5 * colW}" stroke="${P.madder}" stroke-width="2" stroke-dasharray="2 6" opacity=".8"/>`;
    // the diary: what did we find?
    if (!narrow || page === 'pins') s += `<rect x="${narrow ? F + 4 + LC : diaryX - 4}" y="${narrow ? (cn ? F + 4 : F + TAB + 8) : F + 8}" width="${narrow ? B.w - 2 * F - 8 - LC : diaryW + 8}" height="${narrow ? (cn ? B.h - 2 * F - 8 : B.h - 2 * F - TAB - 16) : B.h - 2 * F - 16}" fill="${P.sage}" opacity=".5"/><text x="${f(diaryX + (narrow ? 6 : 0))}" y="${narrow ? (cn ? F + 20 : F + TAB + 30) : F + (cmp ? 18 : 34)}" font-family="IM Fell English" font-size="${narrow ? (cn ? 20 : 22) : 19}" fill="${P.indigo}">${UI.pinAsk}</text>`;
    return s;
  }
  const layer = () => kc.stagePieces;
  function btn(rect, ic, label, on, fn, id, extra = '') {
    const b = document.createElement('button'); b.type = 'button'; b.className = `rtool pick${on ? ' on' : ''} ${extra}`; b.dataset.r = id; b.setAttribute('aria-label', label); place(b, rect); b.innerHTML = icon(ic);
    b.addEventListener('pointerdown', (e) => { e.stopPropagation(); if (!kc.busy && !kc.solved) fn(); }); layer().appendChild(b); return b;
  }
  const clone = () => structuredClone(kc.placed);
  function flip(i, fi) {
    const n = clone(); const fac = FACTORS[fi];
    const cur = i === 4 ? (n.bed || null) : n.trials[i].set;
    const base = cur || { ...sick };
    const next = { ...base, [fac]: OPT[fac][OPT[fac].indexOf(base[fac]) ? 0 : 1] };
    if (i === 4) n.bed = next; else { n.trials[i] = { set: next, cm: null }; }
    const unfair = i < 4 && differsIn(sick, next).length > 1;
    kc.commit(n, { cue: 'seed', line: i < 4 ? (unfair ? L.place.unfair : L.place.fair) : null });
  }
  function week() {
    if (kc.busy || kc.solved) return;
    const n = clone(); n.trials = n.trials.map((t) => (t.set ? { set: t.set, cm: HEIGHT(t.set) } : t)); n.week += 1;
    kc.commit(n, { cue: 'grow', line: L.place.week });
  }
  function pin(fi, val) {
    const fac = FACTORS[fi]; const n = clone();
    const tested = fac in fairTests(sick, n.trials.filter((t) => t.set && t.cm != null));
    if (!tested) { kc.say(L.place.notYet); kc.cue('tuck'); return; }
    n.pins[fac] = n.pins[fac] === val ? null : val;
    kc.commit(n, { cue: 'bell', line: null });
  }
  function render() {
    innerSvg(kc); live(kc).innerHTML = board();
    layer().replaceChildren();
    if (!narrow || page === 'pots') {
      if (!kc.placed.trials.some((t) => t.set) && !kc.placed.bed && !kc.solved) { const r0 = picker(0, 0); const ring = document.createElement('div'); ring.className = 'cue-ring sq'; place(ring, { x: r0.x - 5, y: r0.y - 5, w: r0.w + 10, h: r0.h + 10 }); layer().appendChild(ring); }
      for (let i = 0; i < wideCols; i++) FACTORS.forEach((fac, fi) => {
        const st = setOf(i); const v = st ? st[fac] : null; const idx = v ? OPT[fac].indexOf(v) : -1;
        btn(picker(i, fi), idx < 0 ? FICON[fac][0] : FICON[fac][idx], `${i === 4 ? 'the bean' : `pot ${i + 1}`}: ${FNAME[fac]}, ${SHOW[v] || v || 'not set'}`, idx >= 0, () => flip(i, fi), `pick-${i}-${fac}`, idx < 0 ? 'unset' : '');
      });
    }
    if (!narrow || page === 'pins') {
      FACTORS.forEach((fac, fi) => {
        const y = pinTop + fi * (rowH + 6) + (narrow ? 0 : 0);
        const lab = document.createElement('div'); lab.className = 'pinlab'; place(lab, narrow ? (cn ? { x: diaryX + 6, y: y + 14, w: 70, h: 28 } : { x: diaryX + 6, y: y + 24, w: 90, h: 28 }) : cmp ? { x: diaryX, y: y + 16, w: 80, h: 24 } : { x: diaryX, y, w: diaryW, h: 24 }); lab.textContent = FNAME[fac]; layer().appendChild(lab);
        [true, false].forEach((val, w) => {
          btn(pinBtn(fi, w), val ? 'yes' : 'noIc', `${FNAME[fac]}: ${val ? UI.pinMatters : UI.pinNot}`, kc.placed.pins[fac] === val, () => pin(fi, val), `pin-${fac}-${val ? 'yes' : 'no'}`);
          if (narrow) { const cap = document.createElement('div'); cap.className = 'pincap'; const r0 = pinBtn(fi, w); place(cap, cn ? { x: r0.x + PK + 4, y: r0.y + 18, w: 92, h: 20 } : { x: r0.x - 4, y: r0.y + 64, w: 72, h: 18 }); cap.textContent = val ? 'changed it' : 'no change'; layer().appendChild(cap); }
        });
      });
    }
    if (!narrow) { const lg = document.createElement('div'); lg.className = 'pincap'; place(lg, { x: diaryX, y: F + (cmp ? 22 : 38), w: diaryW, h: cmp ? 22 : 40 }); lg.innerHTML = cmp ? '\u2713 changed it \u00a0 = no change' : '\u2713 changed it<br>= no change'; lg.style.fontSize = '16px'; lg.style.lineHeight = '20px'; layer().appendChild(lg); }
    if (narrow) {
      [['pots', 'leaf', 'Pots'], ['pins', 'yes', 'Found']].forEach(([id, ic, label], k) => {
        const t = plaque({ id: `tab-${id}`, label, ic, rect: tabRect(k), cls: page === id ? 'hl-tab' : '' }); t.dataset.r = `tab-${id}`; t.style.zIndex = '40';
        if (page === id) t.classList.add('is-on');
        onPress(t, () => { if (page !== id) { page = id; clearMarks(kc); render(); } }); layer().appendChild(t);
      });
    }
    if (!narrow || true) {
      const wk = plaque({ id: 'week', label: cn ? 'A week' : narrow || cmp ? 'A week passes' : UI.week.replace('A week ', 'A week\n'), aria: UI.week, ic: 'play', rect: weekRect, cls: narrow || cmp ? 'wide' : 'big wide' }); wk.dataset.r = 'week'; wk.style.zIndex = '40';
      onPress(wk, week); layer().appendChild(wk);
    }
    kc.renderTray([]);
  }
  const tgtSet = (id) => { const [a, b, c] = id === 'bed' ? STORED.p14.bed : null; void a; void b; void c; return null; };
  void tgtSet;
  const setFromValue = (v) => { const [light, water, soil] = v.split('|'); return { light, water, soil }; };
  return {
    render,
    accept: () => false, drop() { return false; }, tapTarget() {},
    apply(step) {
      const n = clone();
      if (step.id.startsWith('t')) { const i = Number(step.id.slice(1)); n.trials[i] = { set: setFromValue(step.value), cm: null }; }
      else if (step.id === 'bed') n.bed = setFromValue(step.value);
      else { if (!n.week) { n.trials = n.trials.map((t) => (t.set ? { set: t.set, cm: HEIGHT(t.set) } : t)); n.week = 1; } n.pins[step.id.slice(4)] = step.value === 'true'; }
      return n;
    },
    hint(level, step) {
      clearMarks(kc);
      if (narrow) { const want = step.id.startsWith('pin:') ? 'pins' : 'pots'; if (page !== want) { glowAt(kc, tabRect(want === 'pins' ? 1 : 0), { round: false }); return; } }
      if (step.id.startsWith('pin:')) { const fi = FACTORS.indexOf(step.id.slice(4)); glowAt(kc, pinBtn(fi, step.value === 'true' ? 0 : 1), { round: false }); return; }
      const i = step.id === 'bed' ? 4 : Number(step.id.slice(1)); const want = setFromValue(step.value); const cur = setOf(i) || sick;
      const fi = FACTORS.findIndex((fa) => cur[fa] !== want[fa]); void level;
      glowAt(kc, picker(i, Math.max(0, fi)), { round: false });
    },
    clearHints: () => clearMarks(kc),
    locate(step) {
      const host = (r) => pageCentre(kc, r);
      if (narrow) { const want = step.id.startsWith('pin:') ? 'pins' : 'pots'; if (page !== want) return { type: 'tap', label: `tab ${want}`, from: host(tabRect(want === 'pins' ? 1 : 0)) }; }
      if (step.id.startsWith('pin:')) {
        if (!kc.placed.week) return { type: 'tap', label: 'week', from: centre(kc.stagePieces.querySelector('[data-r=week]')) };
        const fac = step.id.slice(4); return { type: 'tap', label: `pin ${fac}`, from: host(pinBtn(FACTORS.indexOf(fac), step.value === 'true' ? 0 : 1)) };
      }
      const i = step.id === 'bed' ? 4 : Number(step.id.slice(1)); const want = setFromValue(step.value); const cur = setOf(i) || sick;
      const fi = FACTORS.findIndex((fa) => cur[fa] !== want[fa]);
      if (fi < 0) return { type: 'tap', label: 'week', from: centre(kc.stagePieces.querySelector('[data-r=week]')) };
      return { type: 'tap', label: `pick ${i} ${FACTORS[fi]}`, from: host(picker(i, fi)) };
    },
    async turnDay() { dayDone = true; kc.cue('grow'); render(); await new Promise((r) => kc.later(r, 1600)); },
    unmount() {},
  };
  void [TRIAL_SLOTS, truth, GENERIC, ghostAt0];
}
const ghostAt0 = null;
