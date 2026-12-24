// The last morning: dawn through every pane, Juniper and Grandmother Rue at the door, the mended diary, and
// then the neighbours at the gate. Audrey gives every packet of seed away, in any order; each neighbour answers
// with their own words. Tap to go on. Nothing is scored.
import { ENDING, END_CARD, UI, GATE_ASK, GATE_ANY } from '../lines.js';
import { morrisGround } from '../art/ground.js';
import { layout } from '../layout.js';
import { roomScene } from '../scenes/room.js';
import { person } from '../art/characters.js';
import { plant } from '../art/plants.js';
import { P, OFF, f, skyBands, defs } from '../art/paint.js';
import { packetArt } from '../art/pieces.js';
import { bayArt } from '../scenes/conservatory.js';
import { plaque, onPress, ribbon, place, html, pieceEl } from '../ui.js';
import { createDnd } from '../board.js';

const GUESTS = ['mia', 'hugh', 'olivia', 'luke', 'bella', 'tristan', 'mommy', 'daddy'];
const GIVE = { mia: 'foxglove', hugh: 'sunflower', olivia: 'fern', luke: 'dandelion', bella: 'bean', tristan: 'lavender', mommy: 'hollyhock', daddy: 'daisy' };
const GUEST_POSE = ['wave', 'idle', 'reach', 'glad', 'idle', 'hold', 'wave', 'idle'];
const SAY = Object.fromEntries(ENDING.filter((l) => l.who !== 'narrator').map((l) => [l.who, l.text]));

export function mount(ctx) {
  const S = ctx.session; const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = 'screen ending'; ctx.stage.appendChild(el);
  S.phase = 'ending'; ctx.save();
  let step = 0; let given = new Set(); const timers = []; const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const landscape = w > h;
  const rib = ribbon({ x: lay.safe.x0 + 6, y: lay.safe.y0 + (landscape ? 0 : 84), w: lay.safe.x1 - lay.safe.x0 - 12 - (landscape ? 0 : 0), h: landscape ? 72 : 100 });
  const stage = html('<div class="end-stage"></div>'); el.append(stage, rib.el);
  rib.el.style.left = `${lay.safe.x0 + (landscape ? 92 : 6)}px`; rib.el.style.width = `${lay.safe.x1 - lay.safe.x0 - (landscape ? 100 : 12)}px`;
  const ground = h * 0.78;
  function scene(kind) {
    const sky = kind === 'dawn' ? 'dawn' : 'gold';
    stage.innerHTML = `<svg class="room" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${defs()}${skyBands(sky, 0, 0, w, ground)}<circle cx="${f(w * 0.78)}" cy="${f(ground * 0.4)}" r="${f(Math.min(w, h) * 0.09)}" fill="${P.goldPale}"/>
${[0, 1, 2, 3, 4].map((i) => bayArt(i + 1, 3, { x: w * 0.04 + i * (w * 0.92 / 5), y: ground * 0.3, w: w * 0.92 / 5 - 6, h: ground * 0.7 }, { id: `eb${i}`, sky, marks: { lettuce: ctx.session.choices.lettuce, tonic: ctx.session.choices.tonic, staked: ctx.session.choices.staked } }).svg).join('')}
${morrisGround(w, h, ground, { print: S.hung >= 0 ? S.prints[S.hung] : null, path: { cx: w / 2, topW: w * 0.1, botW: w * (landscape ? 0.34 : 0.5) }, pots: kind === 'dawn', seed: 23 })}</svg>`;
  }
  const actors = html('<div class="end-actors"></div>'); el.appendChild(actors);
  const fig = (id, st, x, hh, look = -1, prop = undefined) => { const s = hh / 320; const d = html('<div class="actor"></div>'); place(d, { x: x - 30 * s - 100 * s, y: lay.safe.y1 - hh - 10 * s - (landscape ? 0 : 130), w: 260 * s, h: 330 * s }); d.innerHTML = `<svg viewBox="-30 -10 260 330" aria-hidden="true">${person(id, st, look, prop)}</svg>`; d.dataset.who = id; actors.appendChild(d); return d; };
  const adv = () => { if (step >= 5 || given.size) return; };
  function narrate(i) { ctx.line(ENDING[i].text); }
  function phaseA() {
    scene('dawn'); actors.replaceChildren(); const hh = Math.round(h * 0.34);
    fig('juniper', 'point', w * 0.5, hh * 1.04, -1); fig('rue', 'idle', w * 0.64, hh * 0.9, -1, 'stick'); fig('audrey', 'wave', w * 0.34, hh, 1);
    ctx.cue('bloom'); narrate(0);
    el.onclick = null;
  }
  const taps = () => { if (step < 4) { step += 1; narrate(step); ctx.cue('note'); if (step === 1) phaseA2(); if (step === 3) phaseA3(); } else if (step === 4) { step = 5; phaseB(); } };
  function phaseA2() { /* Juniper and her grandmother come up the path */ }
  function phaseA3() {
    // Rue hands the mended diary to Audrey and Juniper
    const hh = Math.round(h * 0.34); actors.replaceChildren();
    fig('juniper', 'reach', w * 0.5, hh * 1.04, -1); fig('rue', 'carry', w * 0.64, hh * 0.9, -1, 'book'); fig('audrey', 'reach', w * 0.34, hh, 1);
    ctx.cue('page');
  }
  const gate = html('<div class="end-gate"></div>'); el.appendChild(gate);
  let dnd = null;
  function phaseB() {
    scene('gold'); actors.replaceChildren(); ctx.line(ENDING[5].text); ctx.cue('bell'); ctx.prepare(Object.values(GATE_ASK));
    const n = GUESTS.length; const hh = Math.round(h * (landscape ? 0.26 : 0.17)); const span = lay.safe.x1 - lay.safe.x0;
    const cols = landscape ? 9 : 5;
    fig('audrey', 'glad', lay.safe.x0 + (span / cols) * 0.5, hh * 1.05, 1).style.top = `${lay.safe.y1 - hh * 1.05 - 10 * (hh / 320) - (landscape ? 140 : 40)}px`;
    GUESTS.forEach((g, i) => {
      const j = i + 1; const col = j % cols; const row = Math.floor(j / cols);
      const x = lay.safe.x0 + (span / cols) * (col + 0.5); const hgt = hh * (g === 'mommy' || g === 'daddy' ? 1.12 : 1);
      const d = fig(g, GUEST_POSE[i % GUEST_POSE.length], x, hgt, 0); d.style.top = `${lay.safe.y1 - hgt - 10 * (hgt / 320) - (landscape ? 140 : 40) - row * hh * 0.7}px`;
      const t = html(`<div class="target guest" data-target="${g}" data-r="guest-${g}"></div>`); place(t, { x: Math.max(lay.safe.x0, Math.min(lay.safe.x1 - hgt * 0.68, x - hgt * 0.34)), y: parseFloat(d.style.top) + hgt * 0.04, w: hgt * 0.68, h: hgt }); // the hit stays whole in the window gate.appendChild(t);
    });
    const slot = 84; const per = Math.min(8, Math.floor((lay.safe.x1 - lay.safe.x0 - 120) / (slot + 8)));
    GUESTS.forEach((g, i) => {
      const r = { x: lay.safe.x0 + 6 + (i % per) * (slot + 8), y: lay.safe.y1 - slot - Math.floor(i / per) * (slot + 8), w: slot, h: slot };
      const pc = pieceEl({ id: `pk-${GIVE[g]}`, art: packetArt(GIVE[g], (sp) => plant(sp, { stage: 4 })), rect: r, label: `seed packet, ${GIVE[g]}`, cls: 'packet' }); pc.dataset.r = `packet-${i}`; gate.appendChild(pc);
    });
    dnd = createDnd(el, {
      accept: (pid, tid, from) => from === 'tray' && GUESTS.includes(tid) && !given.has(tid),
      onTapTarget: (tid) => { if (tid && GUESTS.includes(tid) && !given.has(tid)) { ctx.line(GATE_ASK[tid], { who: tid }); ctx.cue('note'); } },
      onDrop: (pid, from, tid) => {
        given.add(tid); gate.querySelector(`[data-piece="${pid}"]`)?.remove(); ctx.cue('bell');
        const a = actors.querySelector(`[data-who="${tid}"] svg`); if (a) a.innerHTML = person(tid, 'glad', 0);
        // they say thank you; the one who asked for exactly this packet also says what they will do with it
        ctx.line(pid === `pk-${GIVE[tid]}` ? SAY[tid] : GATE_ANY, { who: tid });
        if (given.size === GUESTS.length) later(() => { ctx.line(ENDING[14].text); later(() => ctx.line(ENDING[15].text), 3200); later(card, 6800); }, 2800);
        return true;
      },
    });
  }
  function card() {
    S.phase = 'done'; ctx.save(); ctx.cue('chapter');
    const c = html(`<div class="end-card"><div class="end-in"><p class="c1">${END_CARD[0]}</p><p class="c2">${END_CARD[1]}</p></div></div>`); el.appendChild(c);
    const b = plaque({ id: 'title', label: UI.toTitle, ic: 'door', rect: { x: Math.round(w / 2 - 70), y: Math.round(h * 0.7), w: 140, h: 96 }, cls: 'big wide' }); b.dataset.r = 'title'; b.style.zIndex = '90'; el.appendChild(b); onPress(b, () => ctx.go('title', {}));
  }
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home'; el.appendChild(home); onPress(home, () => ctx.home());
  el.addEventListener('pointerup', (e) => { if (!e.target.closest('.plaque') && !e.target.closest('.piece') && step < 5) taps(); });
  ctx.prepare(ENDING.slice(0, 6).map((l) => ({ text: l.text, who: l.who })).slice(0, 6));
  ctx.bed(5); phaseA();
  void [adv, roomScene, OFF];
  return {
    el, ribbon: rib, info: () => ({}),
    next: () => {
      const c = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; };
      if (el.querySelector('[data-r=title]')) return { type: 'tap', label: 'title', from: c(el.querySelector('[data-r=title]')) };
      if (step < 5) return { type: 'tap', label: 'card', from: { x: Math.round(w / 2), y: Math.round(h * 0.4) } };
      const pk = el.querySelector('.packet'); const gt = [...el.querySelectorAll('.guest')].find((g) => !given.has(g.dataset.target));
      return pk && gt ? { type: 'drag', label: 'give', from: c(pk), to: c(gt) } : null;
    },
    unmount() { timers.forEach(clearTimeout); dnd?.destroy(); },
  };
}
