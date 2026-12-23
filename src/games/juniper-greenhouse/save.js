// The one save. Everything she has done lives under a single key; a broken or old payload is
// cleaned field by field and never throws; a storage which throws just means the game is played
// from memory.
import { PUZZLES } from './puzzles.js';
import { byId, clean, chapterOf } from './judge.js';
import { cleanPrint, MAX_PRINTS } from './pattern.js';
import { CHAPTERS } from './lines.js';

export const SAVE_KEY = 'sparkle-juniper-greenhouse';
export const VERSION = 2;
export const PHASES = ['opening', 'play', 'rest', 'ending', 'done'];
export const LEGACY_PLANTS = ['sunflower', 'tomato', 'fern', 'cactus'];
const IDS = PUZZLES.map((p) => p.id);
const UNDO_MAX = 100;

const plain = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : null);
const whole = (v, lo, hi, d = lo) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : d);

export function freshSession() {
  return {
    v: VERSION,
    started: false,
    phase: 'opening',
    chapter: 1,
    puzzle: null,
    done: {},
    sols: {},
    cur: null,
    choices: { lettuce: null, tonic: null, staked: false },
    rested: { 1: false, 2: false, 3: false, 4: false, 5: false },
    prints: [],
    hung: -1,
    draft: null,
    settings: { voice: true, sound: true },
    legacy: { sold: { sunflower: 0, tomato: 0, fern: 0, cactus: 0 } },
  };
}

function cleanSold(raw) {
  const sold = {};
  const data = plain(raw) || {};
  for (const k of LEGACY_PLANTS) sold[k] = whole(data[k], 0, 999, 0);
  return sold;
}

function cleanCur(raw, puzzleId) {
  const c = plain(raw);
  if (!c || !puzzleId || c.id !== puzzleId) return null;
  const p = byId(puzzleId);
  if (!p) return null;
  const placed = clean(p, c.placed);
  if (!placed) return null;
  const undo = (Array.isArray(c.undo) ? c.undo : []).map((u) => clean(p, u)).filter(Boolean).slice(-UNDO_MAX);
  return { id: puzzleId, placed, undo, day: c.day === 1 ? 1 : 0, hint: whole(c.hint, 0, 3, 0) };
}

/** The first puzzle she has not mended yet. */
export function firstOpen(done) {
  return IDS.find((id) => !done[id]) || null;
}

/** Turns anything read from storage into a clean session. */
export function parseSave(text) {
  const out = freshSession();
  let raw = text;
  if (typeof text === 'string') {
    try { raw = JSON.parse(text); } catch { return out; }
  }
  const data = plain(raw);
  if (!data) return out;
  if (data.v === 1 || data.v === undefined) {
    // The old plant shop: nothing but the counts of what she sold is kept.
    const sold = plain(data.progress)?.sold ?? data.sold;
    out.legacy.sold = cleanSold(sold);
    return out;
  }
  if (data.v !== VERSION) return out;

  out.draft = cleanPrint(data.draft);
  const st = plain(data.settings) || {};
  out.settings = { voice: st.voice !== false, sound: st.sound !== false };
  out.legacy = { sold: cleanSold(plain(data.legacy)?.sold) };
  out.started = data.started === true;
  const done = plain(data.done) || {};
  let order = 0;
  for (const id of IDS) {
    const d = plain(done[id]);
    if (d) { order += 1; out.done[id] = { at: whole(d.at, 1, 99, order) }; }
  }
  const sols = plain(data.sols) || {};
  for (const id of IDS) {
    if (!out.done[id]) continue;
    const s = clean(byId(id), sols[id]);
    if (s) out.sols[id] = s;
  }
  out.puzzle = IDS.includes(data.puzzle) ? data.puzzle : null;
  out.phase = PHASES.includes(data.phase) ? data.phase : 'play';
  // the chapter of the puzzle wins; in a rest scene it is the chapter just finished
  out.chapter = out.puzzle ? chapterOf(out.puzzle) - (out.phase === 'rest' && chapterOf(out.puzzle) > 1 && byId(out.puzzle) && IDS.indexOf(out.puzzle) > 0 && PUZZLES[IDS.indexOf(out.puzzle) - 1].ch !== chapterOf(out.puzzle) ? 1 : 0) : whole(data.chapter, 1, 5, 1);
  out.cur = cleanCur(data.cur, out.puzzle);
  // Free play belongs to her from the first minute: kept patterns survive before and after Begin.
  out.prints = (Array.isArray(data.prints) ? data.prints : []).map(cleanPrint).filter(Boolean).slice(0, MAX_PRINTS);
  out.hung = whole(data.hung, -1, MAX_PRINTS - 1, -1);
  if (out.hung >= out.prints.length) out.hung = -1;
  if (!out.started) {
    // No story progress counts until she pressed Begin.
    return { ...freshSession(), legacy: out.legacy, settings: out.settings, draft: out.draft, prints: out.prints, hung: out.hung };
  }
  const ch = plain(data.choices) || {};
  out.choices = {
    lettuce: ['share', 'seed'].includes(ch.lettuce) ? ch.lettuce : null,
    tonic: ['use', 'wait'].includes(ch.tonic) ? ch.tonic : null,
    staked: ch.staked === true,
  };
  const rested = plain(data.rested) || {};
  for (let i = 1; i <= 5; i++) out.rested[i] = rested[i] === true;
  return out;
}

/** What the Continue button says: where she was. */
export function whereLine(s) {
  if (s.phase === 'rest' || s.phase === 'ending' || s.phase === 'done' || !s.puzzle) return `${CHAPTERS[(s.chapter || 1) - 1].name.replace(/^The /, '')}, resting`;
  const n = IDS.indexOf(s.puzzle);
  const name = CHAPTERS[chapterOf(s.puzzle) - 1].name.replace(/^The /, '');
  return n > 0 ? `${name}, page ${n}` : `${name}, the first bean`;
}

export function loadSession(storage = globalThis.localStorage) {
  try {
    const text = storage?.getItem(SAVE_KEY);
    return text ? parseSave(text) : freshSession();
  } catch {
    return freshSession();
  }
}

export function saveSession(state, storage = globalThis.localStorage) {
  try {
    storage?.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearSession(storage = globalThis.localStorage) {
  try { storage?.removeItem(SAVE_KEY); } catch { /* storage may be blocked */ }
}
