// p03: four places in the bay, four plants. Each place has a light (sun or shade) and a water (a drip or
// none). A plant stands up in the place it likes and shows its trouble in the others: leaning and pale in
// the dark, brown-tipped in the sun, drooping when dry, wet-footed when over-watered.
import { plant, pot } from '../art/plants.js';
import { P, OFF, f } from '../art/paint.js';
import { PLANTS } from '../puzzles.js';
import { ailments } from '../rules/bed.js';
import { place } from '../ui.js';
import { innerSvg, live, glowAt, ghostAt, clearMarks, pageCentre, trayCentre, shake } from './common.js';

const SPOTS = [['sill', 0, 0], ['bench', 1, 0], ['shelf', 0, 1], ['tap', 1, 1]];
const POSTURE = ['pale', 'scorched', 'droop', 'soggy'];
export const postureOf = (name, tally) => { const a = ailments(PLANTS[name].need, tally); return POSTURE.find((x) => a.includes(x)) || 'happy'; };
const pottedArt = (sp, stage = 3, posture = 'happy') => `<g transform="translate(50 56) scale(.78)">${plant(sp, { stage, posture })}<g transform="translate(0 0)">${pot(54)}</g></g>`;

export function match(kc) {
  const { p, lay, L } = kc;
  const bw = lay.board.w; const bh = lay.board.h; const F = lay.frame;
  const gw = bw - 2 * F - 16; const gh = bh - 2 * F - 16; const cw = gw / 2 - 6; const ch = gh / 2 - 6;
  const cellRect = (col, row) => ({ x: F + 8 + col * (cw + 12), y: F + 8 + row * (ch + 12), w: cw, h: ch });
  const rectOf = (id) => { const s = SPOTS.find((x) => x[0] === id); return cellRect(s[1], s[2]); };
  let dayDone = false;
  function board() {
    let s = '';
    for (const [id, col, row] of SPOTS) {
      const r = cellRect(col, row); const u = Math.min(1, r.w / 230); const need = p.spots[id]; const sunny = need.bright > 0; const wet = need.drops > 0;
      s += `<rect x="${f(r.x)}" y="${f(r.y)}" width="${f(r.w)}" height="${f(r.h)}" fill="${sunny ? '#9DB3CF' : '#3D5D8A'}"/>`;
      // light: a sun with flat rays, or a leaf shadow with cool bands
      if (sunny) {
        s += `<g transform="translate(${f(r.x + r.w - 62 * u)} ${f(r.y + 62 * u)}) scale(${f(u)})">${[...Array(12)].map((_, k) => `<path d="M 0 -38 L 7 -58 L -7 -58 Z" fill="${P.gold}" stroke="${P.ink}" stroke-width="1.6" stroke-linejoin="round" transform="rotate(${k * 30})"/>`).join('')}<circle r="30" fill="${P.goldPale}" stroke="${P.ink}" stroke-width="2.8"/></g>`;
        s += `<path d="M ${f(r.x)} ${f(r.y)} h ${f(r.w * 0.5)} l ${f(-r.w * 0.2)} ${f(r.h)} h ${f(-r.w * 0.3)} Z" fill="${P.goldPale}" opacity=".18"/>`;
      } else {
        s += `<g transform="translate(${f(r.x + r.w - 96 * u)} ${f(r.y + 14)}) scale(${f(1.6 * u)})"><path d="M 0 26 C 6 -2 40 -2 48 20 C 36 40 10 40 0 26 Z" fill="${P.oliveDk}"/><path d="M 4 26 C 16 18 32 16 46 20" stroke="${P.olive}" stroke-width="2" fill="none"/><path d="M 0 26 C 6 -2 40 -2 48 20 C 36 40 10 40 0 26 Z" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2"/></g>`;
      }
      // water: big drops falling, or a big drop crossed out and a dry row of dots
      const drop = (x, y, k, fill) => `<path d="M ${f(x)} ${f(y)} c ${f(10 * k)} ${f(18 * k)} ${f(14 * k)} ${f(26 * k)} 0 ${f(34 * k)} c ${f(-14 * k)} ${f(-8 * k)} ${f(-10 * k)} ${f(-16 * k)} 0 ${f(-34 * k)} Z" fill="${fill}" stroke="${P.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
      if (wet) {
        for (let i = 0; i < 3; i++) s += drop(r.x + 20 + i * 40 * u + 14 * u, r.y + 14 + (i % 2) * 22 * u, 1.2 * u, P.indigoPale);
        s += `<path d="M ${f(r.x + 10)} ${f(r.y + r.h - 12)} q ${f(r.w * 0.2)} -10 ${f(r.w * 0.4)} 0 t ${f(r.w * 0.4)} 0" fill="none" stroke="${P.indigoPale}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
      } else {
        for (let i = 0; i < 5; i++) s += `<circle cx="${f(r.x + 24 + i * 18)}" cy="${f(r.y + r.h - 14)}" r="4.4" fill="${P.rust}"/>`;
        s += `<g>${drop(r.x + 20 + 32 * u, r.y + 14, 1.4 * u, P.cream)}<path d="M ${f(r.x + 14)} ${f(r.y + 14 + 60 * u)} L ${f(r.x + 14 + 60 * u)} ${f(r.y + 14)}" stroke="${P.madder}" stroke-width="6" stroke-linecap="round"/></g>`;
      }
      s += `<text x="${f(r.x + 12)}" y="${f(r.y + r.h - 34)}" font-family="Andika" font-weight="700" font-size="19" fill="${P.cream}" stroke="${P.ink}" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${sunny ? 'Sunny' : 'Shady'}, ${wet ? 'wet' : 'dry'}</text>`;
      s += `<rect x="${f(r.x)}" y="${f(r.y)}" width="${f(r.w)}" height="${f(r.h)}" fill="none" stroke="${P.cream}" stroke-width="2" opacity=".55"/><rect x="${f(r.x)}" y="${f(r.y)}" width="${f(r.w)}" height="${f(r.h)}" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2.4"/>`;
      s += `<rect x="${f(r.x + r.w / 2 - 50)}" y="${f(r.y + r.h - 22)}" width="100" height="14" fill="${P.rust}"/><rect x="${f(r.x + r.w / 2 - 50)}" y="${f(r.y + r.h - 22)}" width="100" height="14" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2"/>`;
    }
    return s;
  }
  function render() {
    innerSvg(kc); live(kc).innerHTML = board();
    const layer = kc.stagePieces; layer.replaceChildren();
    for (const [id] of SPOTS) {
      const r = rectOf(id);
      const t = document.createElement('div'); t.className = 'target'; t.dataset.target = id; place(t, r); layer.appendChild(t);
      const pl = kc.placed[id];
      if (pl) {
        const size = Math.min(r.h * 0.86, r.w * 0.7);
        const pc = document.createElement('div'); pc.className = 'piece placed'; pc.dataset.piece = pl; pc.dataset.from = id; pc.dataset.r = `slot-${id}`;
        place(pc, { x: r.x + r.w / 2 - size / 2, y: r.y + r.h - size - 12, w: size, h: size });
        const ok = postureOf(pl, p.spots[id]);
        pc.setAttribute('role', 'img'); pc.setAttribute('aria-label', `${pl} on the ${id}: ${ok}`);
        pc.innerHTML = `<svg viewBox="0 0 100 100">${pottedArt(pl, dayDone && ok === 'happy' ? 4 : 3, ok)}</svg>`;
        layer.appendChild(pc);
      }
    }
    kc.renderTray(p.plants.map((n) => ({ id: n, label: n, count: Object.values(kc.placed).includes(n) ? 0 : 1, art: pottedArt(n, 3, 'happy') })));
  }
  const bodyLine = (pl, id) => { const k = postureOf(pl, p.spots[id]); return k === 'happy' ? L.place[pl] : null; };
  return {
    render,
    accept: (pid, tid, from) => (tid === 'tray' ? from !== 'tray' : tid !== from),
    drop(pid, from, tid) {
      const n = { ...kc.placed };
      if (tid === 'tray') { delete n[from]; kc.commit(n, { cue: 'tuck' }); return true; }
      const there = n[tid];
      if (from !== 'tray') delete n[from];
      n[tid] = pid;
      if (there && from !== 'tray') n[from] = there;
      kc.commit(n, { cue: 'drop', line: bodyLine(pid, tid) || L.place[pid] });
      kc.mood('reach', 900);
      return true;
    },
    tapTarget() {},
    hint(level, step) { clearMarks(kc); const r = rectOf(step.id); if (level === 1) glowAt(kc, r, { round: false }); else ghostAt(kc, { x: r.x + r.w / 2 - 40, y: r.y + r.h - 92, w: 80, h: 80 }, pottedArt(step.value)); },
    clearHints: () => clearMarks(kc),
    locate(step) { const e = kc.stagePieces.querySelector(`[data-piece="${step.value}"]`); const from = e ? (() => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })() : trayCentre(kc, step.value); return { type: 'drag', label: step.value, from, to: pageCentre(kc, rectOf(step.id)) }; },
    async turnDay() { dayDone = true; kc.cue('grow'); render(); await new Promise((r) => kc.later(r, 1500)); },
    unmount() {},
  };
  void [glowAt, shake];
}
