// The resting place at the end of a chapter, and the place she can visit at any time: the Conservatory with
// every bay she has woken, Audrey and Sorrel in front, and three equal picture buttons. It never moves on
// by itself. Tap a plant to hear its name and one true fact; tap Sorrel; tap the little ones.
import { CHAPTERS, CHOICES, FACTS, GENERIC, UI } from '../lines.js';
import { layout } from '../layout.js';
import { bayArt, bayState, BAY_NAMES } from '../scenes/conservatory.js';
import { P, OFF, f, skyBands, defs, rng } from '../art/paint.js';
import { acanthus, flower8, repeatDef } from '../art/motifs.js';
import { PEOPLE, sorrel } from '../art/characters.js';
import { plaque, onPress, ribbon, place, html } from '../ui.js';
import { icon } from '../art/pieces.js';
import { plant } from '../art/plants.js';
import { PUZZLE_IDS } from '../judge.js';
import { morrisGround } from '../art/ground.js';
import { hushPointers } from '../../../press.js';

const SKY = { 1: 'dawn', 2: 'noon', 3: 'storm', 4: 'dusk', 5: 'night' };

export function mount(ctx, { chapter = 1, visit = false }) {
  const S = ctx.session; const ch = Math.max(1, Math.min(5, chapter)); const C = CHAPTERS[ch - 1];
  const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = `screen rest ch${ch}`; ctx.stage.appendChild(el);
  if (!visit && !S.rested[ch]) { S.rested[ch] = true; ctx.sitting.chapters += 1; }
  S.phase = visit ? S.phase : 'rest'; if (!visit) S.chapter = ch; ctx.save();
  let focus = ch; let timers = []; const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const landscape = w > h;
  const skyName = SKY[focus] || 'noon';
  const stage = html('<div class="rest-art"></div>'); el.appendChild(stage);
  const plantsLayer = html('<div class="rest-hits"></div>'); el.appendChild(plantsLayer);

  const bayRects = () => {
    if (landscape) {
      const top = lay.ribbon.y + lay.ribbon.h + 18; const bh = Math.round(h * 0.47); const gap = 6; const x0 = lay.safe.x0; const total = lay.safe.x1 - x0 - gap * 4;
      const wt = [1, 1, 1, 1, 1.15].map((v, i) => (i + 1 === focus ? v * 1.5 : v)); const sum = wt.reduce((a, b) => a + b, 0);
      let x = x0; return wt.map((v) => { const ww = Math.round((total * v) / sum); const r = { x, y: top, w: ww, h: bh }; x += ww + gap; return r; });
    }
    const top = lay.ribbon.y + lay.ribbon.h + 12; const mini = Math.round((lay.safe.x1 - lay.safe.x0 - 4 * 8) / 5); const mh = Math.round(h * 0.1);
    const rects = [];
    for (let i = 0; i < 5; i++) rects.push(i + 1 === focus ? null : { x: lay.safe.x0 + i * (mini + 8), y: top, w: mini, h: mh });
    rects[focus - 1] = { x: lay.safe.x0, y: top + mh + 14, w: lay.safe.x1 - lay.safe.x0, h: Math.round(h * 0.4) };
    return rects;
  };
  function draw() {
    const rects = bayRects(); const baseY = Math.max(...rects.map((r) => r.y + r.h));
    let svg = `<svg class="room" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${defs()}<defs>${repeatDef('restwall', 'glow', 200, 250)}</defs>`;
    svg += `${skyBands(skyName, 0, 0, w, baseY)}`;
    if (skyName === 'night' || skyName === 'dusk') svg += `<circle cx="${f(w * 0.12)}" cy="${f(h * 0.16)}" r="${f(Math.min(w, h) * 0.05)}" fill="${P.cream}"/>`;
    svg += `<path d="M 0 ${f(baseY - 30)} C ${f(w * 0.2)} ${f(baseY - 70)} ${f(w * 0.45)} ${f(baseY - 20)} ${f(w * 0.7)} ${f(baseY - 56)} S ${w} ${f(baseY - 30)} ${w} ${f(baseY - 40)} V ${f(baseY)} H 0 Z" fill="${P.ink}" opacity=".2"/>`;
    const hits = []; let bays = '';
    rects.forEach((r, i) => {
      const n = i + 1; const st = bayState(S.done, n);
      const art = bayArt(n, st, r, { sky: n === 4 && focus === 4 ? 'dusk' : null, id: `rb${n}`, marks: { lettuce: S.choices.lettuce, tonic: S.choices.tonic, staked: S.choices.staked } });
      bays += `<g filter="url(#wob2)">${art.svg}</g>`;
      hits.push({ n, r, plants: art.plants, st });
    });
    svg += `${bays}`;
    svg += morrisGround(w, h, baseY, { print: S.hung >= 0 ? S.prints[S.hung] : null, path: { cx: w / 2, topW: w * 0.1, botW: w * (landscape ? 0.34 : 0.5) }, seed: 11 + ch });
    // the Great Bed in front of the house, once she has planted it
    if (S.done.p15 && S.sols.p15) {
      const cells = Object.entries(S.sols.p15); const bx = w * 0.3; const bw = w * 0.4; const by = baseY + 20;
      svg += `<rect x="${f(bx)}" y="${f(by)}" width="${f(bw)}" height="${f(Math.min(70, h - by - 130))}" fill="${P.soil}" stroke="${P.ink}" stroke-width="2.4"/>`;
      cells.forEach(([k, name], i) => { svg += `<g transform="translate(${f(bx + 28 + i * (bw - 56) / 7)} ${f(by + Math.min(70, h - by - 130) - 6)}) scale(.34)">${plant(name, { stage: 4 })}</g>`; });
    }
    svg += '</svg>';
    stage.innerHTML = svg;
    plantsLayer.replaceChildren();
    for (const { n, r: rr, plants, st } of hits) {
      const bay = document.createElement('div'); bay.className = 'bayhit'; bay.dataset.bay = n; place(bay, rr);
      let downHere = false; bay.addEventListener('pointerdown', () => { downHere = true; });
      bay.addEventListener('pointerup', () => { if (!downHere || overlay) { downHere = false; return; } downHere = false; if (landscape || n === focus) { if (n !== focus && !landscape) return; openDiary(n); } else { focus = n; draw(); } });
      if (!landscape && n !== focus) { bay.dataset.r = `bay-${n}`; }
      plantsLayer.appendChild(bay);
      if (n !== focus && !landscape) continue;
      for (const pl of plants) {
        const t = document.createElement('div'); t.className = 'planthit'; t.dataset.r = `plant-${pl.species}`; t.setAttribute('role', 'button'); t.setAttribute('aria-label', `${pl.species}`);
        place(t, { x: pl.x, y: pl.y, w: Math.max(66, pl.w), h: Math.max(66, pl.h) });
        let tDown = false; t.addEventListener('pointerdown', () => { tDown = true; });
        t.addEventListener('pointerup', (e) => { e.stopPropagation(); if (!tDown || overlay) { tDown = false; return; } tDown = false; tapPlant(pl.species); });
        plantsLayer.appendChild(t);
      }
      void st;
    }
  }
  function openDiary(n) { ctx.go('diary', { page: PUZZLE_IDS[Math.min(PUZZLE_IDS.length - 1, (n - 1) * 3 + 1)], back: { screen: 'rest', params: { chapter: ch, visit } } }); }
  function tapPlant(sp) {
    ctx.cue('note'); setSorrel('glad'); later(() => setSorrel('idle'), 1400);
    if (sp === 'lettuce') { openChoice('lettuce'); return; }
    if (sp === 'bean' && ch >= 3) { ctx.go('choice', { which: 'tonic', back: { screen: 'rest', params: { chapter: ch, visit } } }); return; }
    ctx.line(FACTS[sp] || '');
  }

  // Audrey and Sorrel
  const ah = Math.round(h * (landscape ? 0.38 : 0.26)); const s = ah / 320;
  const aud = html('<div class="actor audrey"></div>'); const ax = lay.safe.x0 + 6; const feet = lay.safe.y1 - (landscape ? 0 : 108);
  place(aud, { x: ax - 30 * s, y: feet - ah - 10 * s, w: 260 * s, h: 330 * s });
  const setAud = (st) => { aud.innerHTML = `<svg viewBox="-30 -10 260 330" aria-hidden="true">${PEOPLE.audrey(st, 1)}</svg>`; };
  setAud('glad');
  const ss = ah * 0.5 / 190; const sor = html('<div class="actor sorrel"></div>');
  place(sor, { x: landscape ? lay.safe.x1 - ah * 0.9 - 110 * ss : ax + ah * 0.45, y: feet - 124 * ss, w: 260 * ss, h: 140 * ss });
  const setSorrel = (st) => { sor.innerHTML = `<svg viewBox="-110 -60 260 140" aria-hidden="true">${sorrel(st)}</svg>`; };
  setSorrel('idle');
  sor.style.pointerEvents = 'auto'; sor.addEventListener('pointerup', () => { ctx.cue('hum'); setSorrel('glad'); later(() => setSorrel('idle'), 1500); });
  el.append(aud, sor);
  later(() => setAud('idle'), 2400);

  const rib = ribbon(lay.ribbon); el.appendChild(rib.el); rib.el.classList.add('tappable'); rib.el.addEventListener('pointerdown', () => ctx.repeat());
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home';
  const voice = plaque({ id: 'voice', label: 'Voice', aria: S.settings.voice ? UI.voiceOn : UI.voiceOff, ic: S.settings.voice ? 'voiceOn' : 'voiceOff', rect: lay.voice }); voice.dataset.r = 'voice';
  const sound = plaque({ id: 'sound', label: 'Sound', aria: S.settings.sound ? UI.soundOn : UI.soundOff, ic: S.settings.sound ? 'soundOn' : 'soundOff', rect: lay.sound }); sound.dataset.r = 'sound';
  const diary = plaque({ id: 'diary', label: UI.diary, ic: 'diary', rect: lay.diary }); diary.dataset.r = 'diary';
  el.append(home, voice, sound, diary);
  onPress(home, () => ctx.home());
  onPress(voice, () => { const on = ctx.toggleVoice(); voice.querySelector('.ic').outerHTML = icon(on ? 'voiceOn' : 'voiceOff'); if (on) ctx.repeat(); });
  onPress(sound, () => { const on = ctx.toggleSound(); sound.querySelector('.ic').outerHTML = icon(on ? 'soundOn' : 'soundOff'); });
  onPress(diary, () => ctx.go('diary', { page: null, back: { screen: 'rest', params: { chapter: ch, visit } } }));

  // three equal plaques
  const gap = w < 600 ? 10 : 24; const bw = Math.min(120, Math.floor((lay.safe.x1 - lay.safe.x0 - 2 * gap) / 3)); const bh = 96; const btns = [];
  const defs3 = visit
    ? [['title', UI.toTitle, 'door', () => ctx.go('title', {})], ['play', UI.play, 'ink', () => ctx.go('pattern', { back: { screen: 'rest', params: { chapter: ch, visit } } })]]
    : [['stay', UI.stay, 'eye', () => stay()], ['next', UI.next, 'door', () => nextChapter()], ['play', UI.play, 'ink', () => ctx.go('pattern', { back: { screen: 'rest', params: { chapter: ch, visit } } })]];
  const total = defs3.length * bw + (defs3.length - 1) * gap; const by = lay.safe.y1 - bh;
  const bx0 = landscape ? Math.round((w - total) / 2) : w < 600 ? Math.round((w - total) / 2) : Math.round(lay.safe.x1 - total);
  defs3.forEach(([id, label, ic, fn], i) => {
    const b = plaque({ id, label: label.replace(' chapter', '\nchapter').replace('Stay and look', 'Stay and\nlook'), aria: label, ic, rect: { x: bx0 + i * (bw + gap), y: by, w: bw, h: bh }, cls: 'big wide' }); b.dataset.r = id; el.appendChild(b); onPress(b, fn); btns.push(b);
  });
  function stay() { ctx.cue('wren'); setSorrel('glad'); ctx.line(UI.quiet); later(() => setSorrel('idle'), 1600); }
  function nextChapter() {
    ctx.hush();
    if (ch >= 5) { S.phase = 'ending'; ctx.save(); ctx.go('ending', {}); return; }
    S.phase = 'play'; S.chapter = ch + 1; ctx.save(); ctx.go('chapter', { chapter: ch + 1 });
  }

  // the choices
  let overlay = null;
  function closeOverlay() { overlay?.remove(); overlay = null; hushPointers(450); }
  function openChoice(which) {
    closeOverlay(); const Cc = CHOICES[which]; const cur = S.choices[which];
    overlay = html('<div class="choice"></div>'); el.appendChild(overlay);
    const nb = cur ? 3 : 2; const gp = 14; const ph = 126; const pw = Math.min(180, Math.floor((w - 24 - (nb - 1) * gp) / nb));
    ctx.line(Cc.ask[0]); later(() => ctx.line(Cc.ask[1]), 2400);
    const mk = (id, label, ic, fn, x) => { const b = plaque({ id, label, ic, rect: { x, y: Math.round(h * (landscape ? 0.5 : 0.56)), w: pw, h: ph }, cls: 'big wide' }); b.dataset.r = id; b.style.zIndex = '60'; overlay.appendChild(b); onPress(b, fn); };
    const x0 = Math.round((w - nb * pw - (nb - 1) * gp) / 2); const at = (k) => x0 + k * (pw + gp);
    if (cur) mk('chooseKeep', 'Leave it', 'gate', () => closeOverlay(), at(0));
    mk('chooseA', Cc.optA, 'leaf', () => pick(which, 'share'), at(cur ? 1 : 0));
    if (!cur) mk('chooseB', Cc.optB, 'packet', () => pick(which, 'seed'), at(1));
    else mk('chooseB', Cc.mend, 'packet', () => pick(which, cur === 'share' ? 'seed' : 'share'), at(2));
  }
  function pick(which, v) {
    S.choices[which] = v; ctx.save(); closeOverlay();
    const Cc = CHOICES[which]; const lines = v === 'share' ? Cc.a : Cc.b;
    ctx.line(lines[0]); later(() => ctx.line(lines[1]), 2600); setSorrel('glad'); ctx.cue('bell'); later(() => setSorrel('idle'), 3000);
    draw();
  }
  // the pause, once, after about three chapters in one sitting
  function pause() {
    ctx.sitting.pauseShown = true; setSorrel('asleep');
    overlay = html('<div class="choice pause"></div>'); el.appendChild(overlay);
    ctx.line(GENERIC.pause);
    const mk = (id, label, ic, fn, x) => { const b = plaque({ id, label, ic, rect: { x, y: Math.round(h * 0.5), w: 170, h: 120 }, cls: 'big wide' }); b.dataset.r = id; b.style.zIndex = '60'; overlay.appendChild(b); onPress(b, fn); };
    mk('pauseRest', GENERIC.pauseBtnRest, 'door', () => { ctx.line(GENERIC.bye); S.phase = 'rest'; ctx.save(); ctx.go('title', {}); }, Math.round(w / 2 - 182));
    mk('pauseOn', GENERIC.pauseBtnOn, 'play', () => { closeOverlay(); setSorrel('idle'); ctx.line(C.rest[1]); }, Math.round(w / 2 + 12));
  }
  draw();
  if (!visit) hushPointers(900); // a second tap on the mended page's button must not skip the quiet scene
  ctx.bed(visit ? ch : ch);
  ctx.prepare([...C.rest, FACTS[Object.keys(FACTS)[ch]], CHOICES.lettuce.ask[0], CHOICES.lettuce.ask[1], GENERIC.pause]);
  if (visit) ctx.line(UI.quiet, { speak: false });
  else {
    ctx.cue('bloom'); ctx.line(C.rest[0]); later(() => ctx.line(C.rest[1]), 2600);
    if (ch === 1 && !S.choices.lettuce) later(() => openChoice('lettuce'), 5200);
    else if (ctx.sitting.chapters >= 3 && !ctx.sitting.pauseShown) later(pause, 5400);
  }
  return {
    el, ribbon: rib, info: () => ({ puzzleId: null }),
    next: () => { if (overlay) { const b = overlay.querySelector('[data-r=chooseA],[data-r=pauseOn]'); if (b) { const r = b.getBoundingClientRect(); return { type: 'tap', label: 'choice', from: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } }; } } const b = el.querySelector('[data-r=next]'); if (!b) return null; const r = b.getBoundingClientRect(); return { type: 'tap', label: 'next', from: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } }; },
    unmount() { timers.forEach(clearTimeout); },
  };
  void [acanthus, flower8, OFF, BAY_NAMES];
}
