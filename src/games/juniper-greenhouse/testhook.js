// window.__sparkleTest: a small look-only door for the play script and for tests. It never changes
// the game: state() and rects() only read, next() only says what a person would do next.
import { SAVE_KEY } from './save.js';
import { storedOf, byId } from './judge.js';

export function installTestHook(ctx) {
  if (typeof window === 'undefined') return;
  const rect = (el) => { const r = el.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const hook = {
    state() {
      const s = ctx.screen; const info = s?.info?.() || {};
      let saved = null;
      try { const t = localStorage.getItem(SAVE_KEY); saved = t ? JSON.parse(t) : null; } catch { saved = null; }
      const { w, h } = ctx.size();
      return {
        screen: s?.name || null,
        layout: w > h ? 'landscape' : 'portrait',
        chapter: ctx.chapter(),
        puzzleId: info.puzzleId ?? null,
        kind: info.kind ?? null,
        placed: info.placed ?? 0,
        day: info.day ?? 0,
        solved: Object.keys(ctx.session.done),
        hintLevel: info.hintLevel ?? 0,
        line: s?.ribbon?.text ?? '',
        started: ctx.session.started,
        voice: ctx.session.settings.voice,
        sound: ctx.session.settings.sound,
        busy: !!ctx.wiping || !!info.busy,
        saved,
      };
    },
    next() { try { return ctx.screen?.next?.() ?? null; } catch { return null; } },
    solution() { const id = ctx.screen?.info?.().puzzleId; const p = id && byId(id); return p ? storedOf(p) : null; },
    rects() {
      const out = {};
      for (const el of ctx.stage.querySelectorAll('[data-r]')) {
        const r = rect(el);
        if (!r.w || getComputedStyle(el).visibility === 'hidden') continue;
        out[el.dataset.r] = r;
      }
      return out;
    },
  };
  window.__sparkleTest = hook;
}
