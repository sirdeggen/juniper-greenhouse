// The tonic: a bottle on the shelf says Quick-Grow. Use it and the bean shoots up and flops (and she ties
// it to a stake); wait and the bean is short and strong. Either way the bean is well, and she may change her mind.
import { CHOICES, UI } from '../lines.js';
import { layout } from '../layout.js';
import { roomScene } from '../scenes/room.js';
import { plant, pot } from '../art/plants.js';
import { PEOPLE, sorrel } from '../art/characters.js';
import { P, OFF } from '../art/paint.js';
import { plaque, onPress, ribbon, place, html } from '../ui.js';
import { createDnd } from '../board.js';

export function mount(ctx, { which = 'tonic', back = null }) {
  const S = ctx.session; const C = CHOICES[which]; const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = 'screen choicescreen'; ctx.stage.appendChild(el);
  el.insertAdjacentHTML('beforeend', roomScene(1, w, h));
  const rib = ribbon(lay.ribbon); el.appendChild(rib.el);
  const cmp = lay.compact; const bh = cmp ? 72 : 120;
  // a phone on its side: the bean is drawn as large as the room between the ribbon and the plaques allows
  const topY = lay.ribbon.y + lay.ribbon.h + 6; const kc = ((lay.safe.y1 - bh - 14) - topY) / 280;
  const cx = w / 2; const k = cmp ? kc : Math.min(w, h) / 768 * 2.2; const base = cmp ? topY + 260 * kc : h * 0.6;
  const art = html('<div class="choice-art"></div>'); el.appendChild(art);
  const bottle = `<g transform="translate(${cx + 150 * k} ${base - 90 * k})"><rect x="-26" y="-8" width="120" height="14" fill="${P.rust}" stroke="${P.ink}" stroke-width="2.4"/><path d="M 0 -8 V -60 h 14 V -78 h 20 V -60 h 14 V -8 Z" fill="${P.sage}" stroke="${P.ink}" stroke-width="3"/><rect x="2" y="-44" width="56" height="30" fill="${P.cream}"/><path d="M 8 -34 h 44 M 8 -26 h 28" stroke="${P.madder}" stroke-width="3"/></g>`;
  const draw = () => {
    const v = S.choices.tonic; const staked = S.choices.staked;
    const post = v === 'use' && !staked ? 'droop' : 'happy';
    art.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><g transform="translate(${cx - 60 * k} ${base + 20}) scale(${k * (v === 'use' ? 1.1 : v === 'wait' ? 0.9 : 1)})">${plant('bean', { stage: v === 'wait' ? 3 : 4, posture: post })}${pot(54)}</g>${v === 'use' && staked ? `<path d="M ${cx - 20 * k} ${base + 10} v ${-190 * k}" stroke="${P.rust}" stroke-width="7" stroke-linecap="round"/>` : ''}${bottle}</svg>`;
  };
  draw();
  const ah = Math.round(h * (w > h ? 0.36 : 0.24)); const s = ah / 320;
  const aud = html('<div class="actor audrey"></div>'); place(aud, { x: lay.safe.x0 + 4 - 30 * s, y: lay.safe.y1 - ah - 10 * s, w: 260 * s, h: 330 * s }); aud.innerHTML = `<svg viewBox="-30 -10 260 330">${PEOPLE.audrey('thinking', 1)}</svg>`;
  const ss = ah * 0.44 / 190; const sor = html('<div class="actor sorrel"></div>'); place(sor, { x: lay.safe.x0 + ah * 0.5, y: lay.safe.y1 - 124 * ss, w: 260 * ss, h: 140 * ss }); sor.innerHTML = `<svg viewBox="-110 -60 260 140">${sorrel('thinking')}</svg>`;
  el.append(aud, sor);
  const bar = html('<div class="choice-bar"></div>'); el.appendChild(bar);
  const bw = Math.min(190, Math.floor((w - 40) / 2)); const lx = Math.round(w / 2 - bw - 8); const rx_ = Math.round(w / 2 + 8); const cx0 = Math.round(w / 2 - bw / 2);
  const mk = (id, label, ic, fn, x, y = lay.safe.y1 - bh - 6) => { const b = plaque({ id, label, ic, rect: { x, y, w: bw, h: bh }, cls: 'big wide' }); b.dataset.r = id; bar.appendChild(b); onPress(b, fn); };
  const timers = []; const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const proceed = () => { if (back) { ctx.go(back.screen, back.params); return; } S.phase = 'play'; ctx.save(); ctx.go('puzzle', { id: S.puzzle || 'p07' }); };
  function ask() {
    bar.replaceChildren(); ctx.line(C.ask[0]); later(() => ctx.line(C.ask[1]), 2600);
    mk('chooseA', C.optA, 'hint', () => pick('use'), lx); mk('chooseB', C.optB, 'leaf', () => pick('wait'), rx_);
  }
  function pick(v) {
    S.choices.tonic = v; S.choices.staked = false; ctx.save(); draw(); bar.replaceChildren();
    const lines = v === 'use' ? C.a : C.b; ctx.line(lines[0]); ctx.cue('grow'); later(() => ctx.line(lines[1]), 2600);
    if (v === "use") later(stakeStep, 1400); else { later(() => ctx.line(C.mendNote), 2600); later(() => mk("go", UI.go, "play", proceed, cx0), 1400); }
  }
  let dnd = null;
  function stakeStep() {
    bar.replaceChildren();
    const st = html('<div class="piece" data-piece="stake" data-from="tray" data-r="stake"><svg viewBox="0 0 100 100"><path d="M 50 6 V 94" stroke="#B5683A" stroke-width="12" stroke-linecap="round"/><path d="M 50 6 V 94" stroke="#0E1A30" stroke-width="3" transform="translate(1.4 .9)"/></svg></div>');
    const aw = ah * 0.625; const sx = w / 2 - 250 >= lay.safe.x0 + aw + 24 ? Math.round(w / 2 - 250) : lay.safe.x1 - 96 - 8; // clear of Audrey, whole in the window
    place(st, cmp ? { x: sx, y: lay.safe.y1 - 82, w: 64, h: 76 } : { x: sx, y: lay.safe.y1 - 120, w: 96, h: 110 }); bar.appendChild(st);
    const tg = html('<div class="target" data-target="bean" data-r="bean"></div>'); { const tx = Math.max(lay.safe.x0, cx - 120 * k); const ty = Math.max(topY, base - 260 * k); place(tg, { x: tx, y: ty, w: Math.min(lay.safe.x1, cx + 100 * k) - tx, h: Math.min(lay.safe.y1, base + 20 * k) - ty }); } // the target is the bean, kept whole in the window bar.appendChild(tg);
    ctx.line(C.a[1], { speak: false });
    dnd = createDnd(el, { accept: (pid, tid) => pid === 'stake' && tid === 'bean', onDrop: () => { S.choices.staked = true; ctx.save(); draw(); ctx.cue('drop'); ctx.line(C.aMend); bar.replaceChildren(); later(() => { ctx.line(C.mendNote); mk('go', UI.go, 'play', proceed, cx0); }, 2800); return true; }, onTapTarget: () => {} });
  }
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home'; el.appendChild(home); onPress(home, () => ctx.home());
  ctx.prepare([...C.ask, ...C.a, C.aMend, ...C.b, C.mendNote, CHOICES.lettuce.mend]); ctx.bed(3);
  // She may come back to this (from the bean in the Rain Court) or have left in the middle of it.
  const was = S.choices.tonic;
  if (was === 'use' && !S.choices.staked) { ctx.line(C.a[1]); stakeStep(); }
  else if (was) {
    ctx.line(was === 'use' ? C.aMend : C.b[1]); later(() => ctx.line(C.mendNote), 2600);
    mk('go', UI.go, 'play', proceed, lx); mk('chooseChange', CHOICES.lettuce.mend, 'hint', ask, rx_);
  } else ask();
  return {
    el, ribbon: rib, info: () => ({}),
    next: () => {
      const b = el.querySelector('[data-r=go]') || el.querySelector('[data-r=chooseB]'); const st = el.querySelector('[data-r=stake]'); const bean = el.querySelector('[data-r=bean]');
      const c = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; };
      if (st && bean) return { type: 'drag', label: 'stake', from: c(st), to: c(bean) };
      return b ? { type: 'tap', label: 'choice', from: c(b) } : null;
    },
    unmount() { timers.forEach(clearTimeout); dnd?.destroy(); },
  };
}
